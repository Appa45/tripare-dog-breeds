
import React from 'react';

import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';

import {createNativeStackNavigator} from '@react-navigation/native-stack';

// Theme
import {useColors} from '../ui/theme';

// Navigation types
import type {Routes} from './types';

// Screens
import WelcomeScreen from '../screens/WelcomeScreen';
import BreedListScreen from '../screens/BreedListScreen';
import BreedDetailScreen from '../screens/BreedDetailScreen';
import FilterScreen from '../screens/FilterScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import OfflineScreen from '../screens/OfflineScreen';
import ExploreScreen from '../screens/ExploreScreen';

// ==========================================
// STACK NAVIGATOR
// ==========================================

const Stack = createNativeStackNavigator<Routes>();

// ==========================================
// APPLICATION NAVIGATION
// ==========================================

export default function AppNavigator() {
  const colors = useColors();

  // Select the theme based on the device color scheme.
  const baseTheme = colors.dark
    ? DarkTheme
    : DefaultTheme;

  // Configure the navigation theme.
  const navigationTheme = {
    ...baseTheme,

    colors: {
      ...baseTheme.colors,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      primary: colors.primary,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>

      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,

          headerTitleStyle: {
            fontWeight: '800',
          },

          contentStyle: {
            backgroundColor: colors.bg,
          },
        }}>

        {/* Welcome Screen */}
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Breed List Screen */}
        <Stack.Screen
          name="Breeds"
          component={BreedListScreen}
          options={{
            title: '🐾 Tripare AI',
          }}
        />

        {/* Favorites Screen */}
        <Stack.Screen
          name="Favorites"
          component={FavoritesScreen}
          options={{
            title: 'Favorites',
          }}
        />

        {/* Offline Screen */}
        <Stack.Screen
          name="Offline"
          component={OfflineScreen}
          options={{
            title: 'Offline breeds',
          }}
        />

        {/* Explore Screen */}
        <Stack.Screen
          name="Explore"
          component={ExploreScreen}
          options={{
            title: 'Explore breeds',
          }}
        />

        {/* Filter Screen */}
        <Stack.Screen
          name="Filters"
          component={FilterScreen}
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />

        {/* Breed Details Screen */}
        <Stack.Screen
          name="Detail"
          component={BreedDetailScreen}
          options={{
            title: 'Breed details',
          }}
        />

      </Stack.Navigator>

    </NavigationContainer>
  );
}
