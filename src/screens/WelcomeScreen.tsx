
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';

import {useStore} from '../store';
import {arr} from '../model';
import {useColors} from '../ui/theme';

import type {Routes} from '../navigation/types';

import {imageUrl} from '../utils/formatters';

import Photo from '../components/Photo';
import T from '../components/T';
import Button from '../components/Button';

// ==========================================
// TYPES
// ==========================================

type Props = NativeStackScreenProps<Routes, 'Welcome'>;

// ==========================================
// WELCOME SCREEN
// ==========================================

export default function WelcomeScreen({navigation}: Props) {
  const colors = useColors();

  const breeds = useStore(state => state.breeds);

  // Find the Golden Retriever for the welcome image.
  const heroBreed = Object.values(breeds).find(breed =>
    breed.name.toLowerCase().includes('golden retriever'),
  );

  const heroImage = imageUrl(
    arr(heroBreed?.attributes.images)[0],
    'medium',
  );

  // Navigate to the breed list screen.
  const handleGetStarted = () => {
    navigation.replace('Breeds');
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        {backgroundColor: colors.bg},
      ]}>

      {/* Application branding */}
      <View style={styles.header}>
        <Text
          style={[
            styles.appTitle,
            {color: colors.primary},
          ]}>
          🐾 Tripare AI
        </Text>

        <T small>Dog Breed Explorer</T>
      </View>

      {/* Welcome image */}
      <Photo
        uri={heroImage}
        height={290}
      />

      {/* Welcome content */}
      <View
        style={[
          styles.contentCard,
          {backgroundColor: colors.soft},
        ]}>

        <Text
          style={[
            styles.heading,
            {color: colors.text},
          ]}>
          Discover{'\n'}Dog Breeds
        </Text>

        <T>
          Explore 283 breeds, discover their traits and
          browse available cached data offline.
        </T>

        {/* Get started button */}
        <Button
          title="Get Started  →"
          onPress={handleGetStarted}
        />

      </View>
    </SafeAreaView>
  );
}

// ==========================================
// SCREEN STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },

  header: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 24,
  },

  appTitle: {
    fontSize: 28,
    fontWeight: '900',
  },

  contentCard: {
    borderRadius: 30,
    padding: 24,
    gap: 16,
  },

  heading: {
    fontSize: 38,
    fontWeight: '900',
    lineHeight: 42,
  },
});
