
import React from 'react';

import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {Routes} from '../navigation/types';

import BreedListScreen from './BreedListScreen';

// ==========================================
// TYPES
// ==========================================

type Props = NativeStackScreenProps<Routes, 'Explore'>;

// ==========================================
// EXPLORE SCREEN
// ==========================================

export default function ExploreScreen(props: Props) {
  // Reuse the breed list for breed discovery.
  return <BreedListScreen {...props} />;
}
