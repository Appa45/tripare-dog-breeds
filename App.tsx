import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';
import {useAppSync} from './src/hooks/useAppSync';
import {useColors} from './src/ui/theme';

export default function App() {
  const colors = useColors();

  useAppSync();

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StatusBar
          barStyle={
            colors.dark ? 'light-content' : 'dark-content'
          }
        />

        <AppNavigator />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}