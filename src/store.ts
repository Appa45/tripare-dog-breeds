
import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import {
  arr,
  obj,
  normalize,
  str,
  Breed,
} from './model';

// ========================================
// API CONFIGURATION
// ========================================

const BASE_URL = 'https://dogapi.dog/api/v2';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

const CACHE_KEY = 'tripare.snapshot.v1';

const MAX_RETRIES = 3;

// Safety limit, not the expected page count.
const MAX_PAGES = 100;

// ========================================
// TYPES
// ========================================

type Snapshot = {
  breeds: Record<string, Breed>;
  groups: Record<string, string>;
  synced: number;
};

type State = Snapshot & {
  busy: boolean;
  error: string;
  ready: boolean;

  fetchedCount: number;
  pagesFetched: number;

  hydrate: () => Promise<void>;
  sync: () => Promise<void>;
  detail: (id: string) => Promise<void>;
};

// ========================================
// HELPERS
// ========================================

const delay = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

// API request with exponential backoff.
async function get(path: string): Promise<unknown> {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await api.get<unknown>(path);

      return response.data;
    } catch (error) {
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;

      const retryable =
        status === undefined ||
        status === 408 ||
        status === 429 ||
        status >= 500;

      if (
        !retryable ||
        attempt >= MAX_RETRIES - 1
      ) {
        throw error;
      }

      const wait = 1000 * 2 ** attempt;

      console.log(
        `[API] Retrying ${path} in ${wait}ms`,
      );

      await delay(wait);
    }
  }
}

// Persist snapshot in local storage.
async function saveSnapshot(
  snapshot: Snapshot,
): Promise<void> {
  await AsyncStorage.setItem(
    CACHE_KEY,
    JSON.stringify(snapshot),
  );
}

// Support string and JSON:API link objects.
function getNextPage(response: unknown): string {
  const links = obj(obj(response).links);

  return (
    str(links.next) ||
    str(obj(links.next).href)
  );
}

// Keep previously enriched attributes when
// list responses contain fewer fields.
function mergeBreed(
  previous: Breed | undefined,
  incoming: Breed,
): Breed {
  if (!previous) {
    return incoming;
  }

  return {
    ...previous,
    ...incoming,

    group:
      incoming.group === 'Unknown'
        ? previous.group
        : incoming.group,

    attributes: {
      ...previous.attributes,
      ...incoming.attributes,
    },
  };
}

// ========================================
// ZUSTAND STORE
// ========================================

export const useStore = create<State>(
  (set, getState) => ({
    breeds: {},
    groups: {},

    synced: 0,
    busy: false,
    error: '',
    ready: false,

    fetchedCount: 0,
    pagesFetched: 0,

    // ====================================
    // HYDRATE LOCAL CACHE
    // ====================================

    hydrate: async () => {
      try {
        const raw = await AsyncStorage.getItem(
          CACHE_KEY,
        );

        if (!raw) {
          return;
        }

        const cached = JSON.parse(raw) as Snapshot;

        if (cached.breeds && cached.groups) {
          set({
            breeds: cached.breeds,
            groups: cached.groups,
            synced: cached.synced || 0,

            fetchedCount: Object.keys(
              cached.breeds,
            ).length,
          });

          console.log(
            '[Cache] Loaded breeds:',
            Object.keys(cached.breeds).length,
          );
        }
      } catch (error) {
        console.error('[Cache] Read failed', error);

        set({
          error: 'Local cache could not be read.',
        });
      } finally {
        set({ready: true});
      }
    },

    // ====================================
    // FETCH ALL BREEDS AND GROUPS
    // ====================================

    sync: async () => {
      if (getState().busy) {
        return;
      }

      set({
        busy: true,
        error: '',
        fetchedCount: 0,
        pagesFetched: 0,
      });

      const previousBreeds = getState().breeds;

      const groups: Record<string, string> = {
        ...getState().groups,
      };

      const fetchedBreeds: Record<string, Breed> = {};

      const visitedPages = new Set<string>();

      let groupError = false;
      let pageCount = 0;

      try {
        // ================================
        // FETCH GROUPS
        // ================================

        try {
          const groupResponse = await get('/groups');

          const groupRows = arr(
            obj(groupResponse).data,
          );

          for (const item of groupRows) {
            const record = obj(item);

            const id = str(record.id);

            const name = str(
              obj(record.attributes).name,
            );

            if (id && name) {
              groups[id] = name;
            }
          }

          set({groups});

          console.log(
            '[API] Groups fetched:',
            Object.keys(groups).length,
          );
        } catch (error) {
          groupError = true;

          console.error(
            '[API] Group fetch failed',
            error,
          );
        }

        // ================================
        // DYNAMIC BREED PAGINATION
        // ================================

        let nextPage = '/breeds?page[number]=1';

        while (nextPage) {
          if (
            pageCount >= MAX_PAGES ||
            visitedPages.has(nextPage)
          ) {
            throw new Error(
              'Invalid or repeated pagination link.',
            );
          }

          visitedPages.add(nextPage);

          console.log(
            '[API] Fetching:',
            nextPage,
          );

          const response = await get(nextPage);

          const records = arr(obj(response).data);

          if (records.length === 0) {
            throw new Error(
              'Unexpected empty breed page.',
            );
          }

          pageCount += 1;

          // Normalize and deduplicate records.
          for (const item of records) {
            const breed = normalize(item);

            if (!breed.id || !breed.name) {
              continue;
            }

            fetchedBreeds[breed.id] = mergeBreed(
              getState().breeds[breed.id],
              breed,
            );
          }

          const fetchedCount = Object.keys(
            fetchedBreeds,
          ).length;

          console.log(
            `[API] Page ${pageCount}: ` +
              `${records.length} records`,
          );

          console.log(
            '[API] Total unique breeds:',
            fetchedCount,
          );

          // Update the UI after every page.
          // Retain previously cached records.
          set(state => ({
            breeds: {
              ...state.breeds,
              ...fetchedBreeds,
            },
            groups,
            fetchedCount,
            pagesFetched: pageCount,
          }));

          // Follow the API pagination link.
          nextPage = getNextPage(response);
        }

        // ================================
        // VALIDATE RESULTS
        // ================================

        const total = Object.keys(
          fetchedBreeds,
        ).length;

        if (total === 0) {
          throw new Error('No breeds fetched.');
        }

        // Preserve detail enrichment that may
        // have completed during synchronization.
        const latestBreeds = getState().breeds;

        for (const id of Object.keys(fetchedBreeds)) {
          fetchedBreeds[id] = mergeBreed(
            fetchedBreeds[id],
            latestBreeds[id] ?? fetchedBreeds[id],
          );
        }

        const snapshot: Snapshot = {
          breeds: fetchedBreeds,
          groups,

          synced: groupError
            ? getState().synced
            : Date.now(),
        };

        // Save complete data for offline access.
        await saveSnapshot(snapshot);

        set({
          ...snapshot,
          fetchedCount: total,
          pagesFetched: pageCount,

          error: groupError
            ? 'Breeds updated. Group refresh failed.'
            : '',
        });

        console.log(
          '[SYNC] Completed:',
          total,
          'breeds across',
          pageCount,
          'pages',
        );
      } catch (error) {
        console.error(
          '[SYNC] Failed:',
          error,
        );

        // ================================
        // PARTIAL FAILURE HANDLING
        // ================================

        const partialSnapshot: Snapshot = {
          breeds: {
            ...previousBreeds,
            ...getState().breeds,
          },
          groups,

          // Keep the last successful sync time.
          synced: getState().synced,
        };

        set({
          ...partialSnapshot,

          error:
            'Sync incomplete. Showing available data.',
        });

        // Save successfully downloaded pages
        // even when later requests fail.
        try {
          await saveSnapshot(partialSnapshot);
        } catch (cacheError) {
          console.error(
            '[Cache] Save failed',
            cacheError,
          );

          set({
            error:
              'Sync incomplete. Local cache save failed.',
          });
        }
      } finally {
        set({busy: false});
      }
    },

    // ====================================
    // FETCH INDIVIDUAL BREED DETAILS
    // ====================================

    detail: async (id: string) => {
      try {
        const response = await get(
          `/breeds/${encodeURIComponent(id)}`,
        );

        const breed = normalize(
          obj(response).data,
        );

        if (!breed.id) {
          return;
        }

        set(state => ({
          breeds: {
            ...state.breeds,

            [id]: mergeBreed(
              state.breeds[id],
              breed,
            ),
          },
        }));

        // Persist enriched breed details.
        const state = getState();

        await saveSnapshot({
          breeds: state.breeds,
          groups: state.groups,
          synced: state.synced,
        });

        console.log(
          '[DETAIL] Updated:',
          breed.name,
        );
      } catch (error) {
        // Existing cached breed remains available.
        console.log(
          '[DETAIL] Using cached data:',
          id,
        );
      }
    },
  }),
);
