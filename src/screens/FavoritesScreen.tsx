
import React from 'react';

import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {Routes} from '../navigation/types';

import BreedListScreen from './BreedListScreen';

// ==========================================
// TYPES
// ==========================================

type Props = NativeStackScreenProps<Routes, 'Favorites'>;

// ==========================================
// FAVORITES SCREEN
// ==========================================

export default function FavoritesScreen(props: Props) {
  // Reuse the breed list to display favorite breeds.
  return <BreedListScreen {...props} />;
}
