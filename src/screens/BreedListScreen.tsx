
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  StackActions,
  useFocusEffect,
} from '@react-navigation/native';

import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import {SafeAreaView} from 'react-native-safe-area-context';
import {FlashList} from '@shopify/flash-list';

import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Store and models
import {useStore} from '../store';
import {arr, obj, str, size, matches} from '../model';
import type {Breed} from '../model';

// Navigation
import type {Routes, Filters} from '../navigation/types';

// Theme and styles
import {useColors} from '../ui/theme';
import {s} from '../ui/styles';

// Utilities
import {imageUrl} from '../utils/formatters';
import {filterResults} from '../utils/filterResults';

// Components
import Photo from '../components/Photo';
import T from '../components/T';
import Chip from '../components/Chip';

// ==========================================
// TYPES
// ==========================================

type ScreenMode =
  | 'Breeds'
  | 'Favorites'
  | 'Offline'
  | 'Explore';

type Props = NativeStackScreenProps<Routes, ScreenMode>;

type GroupRow = {
  group: string;
  count: number;
};

type Row = Breed | GroupRow;

// ==========================================
// CONSTANTS
// ==========================================

const FAVORITES_STORAGE_KEY = 'tripare.favorites';

const SEARCH_DEBOUNCE_DELAY = 300;

const DEFAULT_THRESHOLD = 4;

const FILTER_OPTIONS = [
  '☷ Filters',
  'Group ⌄',
  'Size ⌄',
  'Coat ⌄',
];

const NAVIGATION_ITEMS: {
  name: ScreenMode;
  icon: string;
}[] = [
  {name: 'Breeds', icon: '🐾'},
  {name: 'Explore', icon: '⌕'},
  {name: 'Favorites', icon: '♡'},
  {name: 'Offline', icon: '↓'},
];

// ==========================================
// BREED LIST SCREEN
// ==========================================

export default function BreedListScreen({
  navigation,
  route,
}: Props) {
  const colors = useColors();

  const {
    breeds,
    groups,
    busy,
    error,
    synced,
    sync,
  } = useStore();

  // ========================================
  // LOCAL STATE
  // ========================================

  const [online, setOnline] = useState(true);

  const [searchText, setSearchText] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  const [filters, setFilters] = useState<Filters>({});

  const [threshold, setThreshold] = useState(
    DEFAULT_THRESHOLD,
  );

  const [collapsedGroups, setCollapsedGroups] =
    useState<string[]>([]);

  const [favorites, setFavorites] =
    useState<string[]>([]);

  const mode = route.name;

  // ========================================
  // NETWORK CONNECTIVITY
  // ========================================

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(
      networkState => {
        const isOnline =
          networkState.isConnected !== false &&
          networkState.isInternetReachable !== false;

        setOnline(isOnline);
      },
    );

    return unsubscribe;
  }, []);

  // ========================================
  // DEBOUNCED SEARCH
  // ========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchText);
    }, SEARCH_DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [searchText]);

  // ========================================
  // LOAD FAVORITES AND FILTER RESULTS
  // ========================================

  useFocusEffect(
    useCallback(() => {
      // Load saved favorite breeds.
      void AsyncStorage.getItem(FAVORITES_STORAGE_KEY)
        .then(value => {
          if (value) {
            const parsedValue: unknown = JSON.parse(value);

            const savedFavorites = arr(parsedValue).filter(
              (item): item is string =>
                typeof item === 'string',
            );

            setFavorites(savedFavorites);
          }
        })
        .catch(() => {
          // Preserve existing favorites if loading fails.
        });

      // Receive filters from the FilterScreen.
      const result = filterResults.get(route.key);

      if (result) {
        setFilters(result.filters);
        setThreshold(result.threshold);

        filterResults.delete(route.key);
      }
    }, [route.key]),
  );

  // ========================================
  // FAVORITE MANAGEMENT
  // ========================================

  const handleToggleFavorite = (breedId: string) => {
    const updatedFavorites = favorites.includes(breedId)
      ? favorites.filter(id => id !== breedId)
      : [...favorites, breedId];

    setFavorites(updatedFavorites);

    void AsyncStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(updatedFavorites),
    ).catch(() => {
      // Keep the current in-memory favorites.
    });
  };

  // ========================================
  // GROUP EXPAND / COLLAPSE
  // ========================================

  const handleToggleGroup = (groupId: string) => {
    setCollapsedGroups(previousGroups =>
      previousGroups.includes(groupId)
        ? previousGroups.filter(id => id !== groupId)
        : [...previousGroups, groupId],
    );
  };

  // ========================================
  // FILTERED AND GROUPED BREED DATA
  // ========================================

  const rows = useMemo(() => {
    const groupedBreeds: Record<string, Breed[]> = {};

    for (const breed of Object.values(breeds)) {
      const attributes = breed.attributes;

      // Extract filterable breed attributes.
      const filterValues: Record<string, string> = {
        group: breed.group,

        size: size(breed),

        coat: (
          str(obj(attributes.coat).length) ||
          str(attributes.coat_length)
        ).toLowerCase(),

        hypo: String(attributes.hypoallergenic),
      };

      // Display only favorite breeds in Favorites mode.
      if (
        mode === 'Favorites' &&
        !favorites.includes(breed.id)
      ) {
        continue;
      }

      // Check whether the breed matches the search query.
      const matchesSearch = matches(
        breed,
        searchQuery,
      );

      // Check all selected filter categories.
      const failsFilters = Object.entries(filters).some(
        ([key, selectedValues]) => {
          if (selectedValues.length === 0) {
            return false;
          }

          // Validate numeric trait thresholds.
          if (key === 'trait') {
            return !selectedValues.every(trait => {
              const traitValue =
                obj(attributes.traits)[trait] ??
                attributes[trait];

              return (
                typeof traitValue === 'number' &&
                traitValue >= threshold
              );
            });
          }

          // Validate standard filter values.
          return !selectedValues.includes(
            filterValues[key],
          );
        },
      );

      if (!matchesSearch || failsFilters) {
        continue;
      }

      // Group breeds by their group ID.
      (groupedBreeds[breed.group] ??= []).push(breed);
    }

    // Sort groups alphabetically and generate list rows.
    return Object.entries(groupedBreeds)
      .sort(([firstGroup], [secondGroup]) => {
        const firstName =
          groups[firstGroup] || firstGroup;

        const secondName =
          groups[secondGroup] || secondGroup;

        return firstName.localeCompare(secondName);
      })
      .flatMap(([groupId, groupBreeds]): Row[] => {
        const groupHeader: GroupRow = {
          group: groupId,
          count: groupBreeds.length,
        };

        const isCollapsed =
          collapsedGroups.includes(groupId);

        const sortedBreeds = isCollapsed
          ? []
          : groupBreeds.sort((first, second) =>
              first.name.localeCompare(second.name),
            );

        return [
          groupHeader,
          ...sortedBreeds,
        ];
      });
  }, [
    breeds,
    groups,
    searchQuery,
    filters,
    threshold,
    collapsedGroups,
    mode,
    favorites,
  ]);

  // ========================================
  // DERIVED VALUES
  // ========================================

  const totalBreeds = Object.keys(breeds).length;

  const totalGroups = Object.keys(groups).length;

  const isSyncHealthy =
    online &&
    !error &&
    !!synced &&
    !busy;

  const hasActiveFilters = Object.values(filters).some(
    values => values.length > 0,
  );

  const heroBreed = Object.values(breeds).find(
    breed => breed.name === 'Beagle',
  );

  const heroImage = imageUrl(
    arr(heroBreed?.attributes.images)[0],
  );

  // ========================================
  // SYNC STATUS
  // ========================================

  const getSyncStatus = (): string => {
    if (!online) {
      return 'Offline · Cached data';
    }

    if (busy) {
      return 'Syncing breeds…';
    }

    if (error) {
      return 'Sync incomplete';
    }

    if (synced) {
      return (
        'Last synced ' +
        new Date(synced).toLocaleString()
      );
    }

    return 'Not synced yet';
  };

  // ========================================
  // NAVIGATION HANDLERS
  // ========================================

  const handleOpenFilters = () => {
    navigation.navigate('Filters', {
      filters,
      threshold,
      target: route.key,
    });
  };

  const handleOpenBreed = (breedId: string) => {
    navigation.navigate('Detail', {
      id: breedId,
    });
  };

  const handleNavigation = (screen: ScreenMode) => {
    if (screen !== mode) {
      navigation.dispatch(
        StackActions.replace(screen),
      );
    }
  };

  const handleRefresh = () => {
    void sync();
  };

  const handleClearSearch = () => {
    setSearchText('');
  };

  // ========================================
  // RENDER GROUP HEADER
  // ========================================

  const renderGroupHeader = (item: GroupRow) => {
    const isCollapsed =
      collapsedGroups.includes(item.group);

    return (
      <Pressable
        onPress={() => handleToggleGroup(item.group)}
        style={[
          s.line,
          styles.groupHeader,
        ]}>

        <View style={styles.flex}>
          <T bold>
            {groups[item.group] || item.group}
          </T>
        </View>

        <T>
          {isCollapsed ? '⌄' : '⌃'}
        </T>

      </Pressable>
    );
  };

  // ========================================
  // RENDER BREED CARD
  // ========================================

  const renderBreedCard = (item: Breed) => {
    const breedSize = size(item);

    const isFavorite = favorites.includes(item.id);

    const breedImage = imageUrl(
      arr(item.attributes.images)[0],
    );

    return (
      <View
        style={[
          s.card,
          s.line,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}>

        {/* Breed details */}
        <Pressable
          onPress={() => handleOpenBreed(item.id)}
          style={[
            s.line,
            styles.flex,
          ]}>

          <Photo
            uri={breedImage}
            width={62}
            height={62}
          />

          <View style={styles.breedInformation}>
            <T bold>
              {item.name}
            </T>

            <T small>
              {breedSize === 'Unknown'
                ? 'Size unavailable'
                : breedSize}
            </T>
          </View>

        </Pressable>

        {/* Favorite button */}
        <Pressable
          accessibilityLabel={'Favorite ' + item.name}
          onPress={() => handleToggleFavorite(item.id)}>

          <Text
            style={[
              styles.favoriteIcon,
              {color: colors.primary},
            ]}>
            {isFavorite ? '♥' : '♡'}
          </Text>

        </Pressable>

      </View>
    );
  };

  // ========================================
  // RENDER LIST ITEM
  // ========================================

  const renderItem = ({item}: {item: Row}) => {
    if ('count' in item) {
      return renderGroupHeader(item);
    }

    return renderBreedCard(item);
  };

  // ========================================
  // RENDER EMPTY STATE
  // ========================================

  const renderEmptyState = () => {
    return (
      <View style={styles.emptyContainer}>
        <T>
          {busy
            ? 'Loading breeds…'
            : 'No matching breeds available'}
        </T>
      </View>
    );
  };

  // ========================================
  // MAIN SCREEN UI
  // ========================================

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        styles.container,
        {backgroundColor: colors.bg},
      ]}>

      {/* =================================
          HEADER SECTION
      ================================= */}

      <View style={styles.headerContainer}>

        {/* Hero banner */}
        <View
          style={[
            s.hero,
            {backgroundColor: colors.soft},
          ]}>

          <View style={styles.heroContent}>

            <Text
              style={[
                styles.heroTitle,
                {color: colors.primary},
              ]}>
              🐾 {totalBreeds} Breeds
            </Text>

            <T>
              {totalGroups} Groups
            </T>

          </View>

          <Photo
            uri={heroImage}
            width={90}
            height={80}
          />

        </View>

        {/* =================================
            SYNC STATUS BANNER
        ================================= */}

        <View
          style={[
            s.line,
            styles.syncContainer,
            {
              backgroundColor: isSyncHealthy
                ? colors.greenBg
                : colors.warnBg,
            },
          ]}>

          <View style={styles.flex}>

            <Text
              style={[
                styles.syncText,
                {
                  color: isSyncHealthy
                    ? colors.green
                    : colors.warn,
                },
              ]}>
              {getSyncStatus()}
            </Text>

            {!!error && (
              <Text
                style={[
                  styles.syncError,
                  {color: colors.warn},
                ]}>
                {error}
              </Text>
            )}

          </View>

          {/* Refresh button */}
          <Pressable
            accessibilityLabel="Refresh breeds"
            disabled={busy || !online}
            onPress={handleRefresh}>

            {busy ? (
              <ActivityIndicator
                color={colors.primary}
              />
            ) : (
              <Text
                style={[
                  styles.refreshIcon,
                  {color: colors.primary},
                ]}>
                ↻
              </Text>
            )}

          </Pressable>

        </View>

        {/* =================================
            SEARCH INPUT
        ================================= */}

        <View
          style={[
            s.line,
            styles.searchContainer,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}>

          <Text
            style={[
              styles.searchIcon,
              {color: colors.muted},
            ]}>
            ⌕
          </Text>

          <TextInput
            accessibilityLabel="Search breeds"
            placeholder="Search breeds (e.g. Labrador)"
            placeholderTextColor={colors.muted}
            value={searchText}
            onChangeText={setSearchText}
            style={[
              styles.searchInput,
              {color: colors.text},
            ]}
          />

          <Pressable onPress={handleClearSearch}>
            <T>×</T>
          </Pressable>

        </View>

        {/* =================================
            FILTER OPTIONS
        ================================= */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={
            styles.filterContainer
          }>

          {FILTER_OPTIONS.map(option => (
            <Chip
              key={option}
              title={option}
              onPress={handleOpenFilters}
              active={
                option.includes('Filters') &&
                hasActiveFilters
              }
            />
          ))}

        </ScrollView>

      </View>

      {/* =================================
          VIRTUALIZED BREED LIST
      ================================= */}

      <FlashList
        data={rows}
        refreshing={busy}
        onRefresh={handleRefresh}

        keyExtractor={item =>
          'count' in item
            ? 'group-' + item.group
            : item.id
        }

        getItemType={item =>
          'count' in item
            ? 'header'
            : 'breed'
        }

        renderItem={renderItem}

        ListEmptyComponent={renderEmptyState}
      />

      {/* =================================
          BOTTOM NAVIGATION
      ================================= */}

      <View
        style={[
          s.line,
          styles.bottomNavigation,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}>

        {NAVIGATION_ITEMS.map(item => {
          const isActive = mode === item.name;

          return (
            <Pressable
              key={item.name}
              onPress={() =>
                handleNavigation(item.name)
              }
              style={[
                styles.navigationItem,
                {
                  backgroundColor: isActive
                    ? colors.soft
                    : colors.card,
                },
              ]}>

              <Text
                style={[
                  styles.navigationIcon,
                  {color: colors.primary},
                ]}>
                {item.icon}
              </Text>

              <T small>
                {item.name}
              </T>

            </Pressable>
          );
        })}

      </View>

      {/* =================================
          OFFLINE INFORMATION
      ================================= */}

      {mode === 'Offline' && (
        <View
          style={[
            styles.offlineContainer,
            {backgroundColor: colors.soft},
          ]}>

          <T small>
            {totalBreeds} locally available records ·
            image availability depends on cache
          </T>

        </View>
      )}

    </SafeAreaView>
  );
}

// ==========================================
// SCREEN STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  flex: {
    flex: 1,
  },

  // Header
  headerContainer: {
    padding: 16,
    gap: 12,
  },

  // Hero banner
  heroContent: {
    flex: 1,
    gap: 5,
  },

  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
  },

  // Sync status
  syncContainer: {
    borderRadius: 14,
    padding: 12,
  },

  syncText: {
    fontWeight: '700',
  },

  syncError: {
    fontSize: 11,
  },

  refreshIcon: {
    fontSize: 24,
  },

  // Search
  searchContainer: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
  },

  searchIcon: {
    fontSize: 22,
  },

  searchInput: {
    flex: 1,
    minHeight: 46,
  },

  // Filters
  filterContainer: {
    gap: 8,
  },

  // Group header
  groupHeader: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },

  // Breed card
  breedInformation: {
    flex: 1,
    gap: 5,
  },

  favoriteIcon: {
    fontSize: 26,
  },

  // Empty state
  emptyContainer: {
    padding: 30,
    alignItems: 'center',
  },

  // Bottom navigation
  bottomNavigation: {
    borderTopWidth: 1,
    justifyContent: 'space-around',
    padding: 8,
  },

  navigationItem: {
    padding: 8,
    borderRadius: 12,
    alignItems: 'center',
  },

  navigationIcon: {
    fontSize: 21,
  },

  // Offline information
  offlineContainer: {
    padding: 10,
  },
});
