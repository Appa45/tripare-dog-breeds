
import {useEffect} from 'react';

import NetInfo from '@react-native-community/netinfo';

import {useStore} from '../store';

// ==========================================
// APPLICATION SYNCHRONIZATION HOOK
// ==========================================

export function useAppSync(): void {
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    let isMounted = true;

    let wasOnline = false;

    // ======================================
    // HYDRATE LOCALLY CACHED DATA
    // ======================================

    void useStore
      .getState()
      .hydrate()
      .then(() => {
        // Avoid registering listeners after unmount.
        if (!isMounted) {
          return;
        }

        // ==================================
        // MONITOR NETWORK CONNECTIVITY
        // ==================================

        unsubscribe = NetInfo.addEventListener(
          networkState => {
            const isOnline =
              networkState.isConnected === true &&
              networkState.isInternetReachable !== false;

            // Synchronize when the device comes online.
            if (isOnline && !wasOnline) {
              void useStore.getState().sync();
            }

            // Store the previous network status.
            wasOnline = isOnline;
          },
        );
      });

    // ======================================
    // CLEANUP NETWORK LISTENER
    // ======================================

    return () => {
      isMounted = false;

      unsubscribe?.();
    };
  }, []);
}
