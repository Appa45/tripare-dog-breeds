
import React from 'react';

import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {Routes} from '../navigation/types';

import BreedListScreen from './BreedListScreen';

// ==========================================
// TYPES
// ==========================================

type Props = NativeStackScreenProps<Routes, 'Offline'>;

// ==========================================
// OFFLINE SCREEN
// ==========================================

export default function OfflineScreen(props: Props) {
  // Reuse the breed list to display cached breed records.
  return <BreedListScreen {...props} />;
}
