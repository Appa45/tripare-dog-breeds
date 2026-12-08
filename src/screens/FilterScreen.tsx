
import React, {useState} from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';

import {useStore} from '../store';
import {useColors} from '../ui/theme';
import {s} from '../ui/styles';

import type {Routes, Filters} from '../navigation/types';

import {label} from '../utils/formatters';
import {filterResults} from '../utils/filterResults';

import T from '../components/T';
import Chip from '../components/Chip';
import Button from '../components/Button';

const DEFAULT_THRESHOLD = 4;

type Props = NativeStackScreenProps<Routes, 'Filters'>;

export default function FilterScreen({
  navigation,
  route,
}: Props) {
  const c = useColors();

  const groups = useStore(state => state.groups);

  const [draft, setDraft] = useState<Filters>(
    route.params.filters,
  );

  const [draftThreshold, setDraftThreshold] = useState(
    route.params.threshold,
  );

  // Filter sections
  const sections: [string, string, string[]][] = [
    [
      'group',
      'Breed group',
      Object.keys(groups),
    ],
    [
      'size',
      'Size',
      ['Small', 'Medium', 'Large', 'Giant'],
    ],
    [
      'coat',
      'Coat length',
      ['short', 'medium', 'long', 'wire'],
    ],
    [
      'hypo',
      'Hypoallergenic',
      ['true', 'false'],
    ],
    [
      'trait',
      'Trait threshold',
      [
        'good_with_children',
        'good_with_dogs',
        'good_with_strangers',
      ],
    ],
  ];

  // Select or deselect a filter.
  const toggleFilter = (
    key: string,
    value: string,
  ) => {
    setDraft(previous => {
      const selected = previous[key] || [];

      return {
        ...previous,

        [key]: selected.includes(value)
          ? selected.filter(item => item !== value)
          : [...selected, value],
      };
    });
  };

  // Reset selections without leaving the screen.
  const handleReset = () => {
    setDraft({});
    setDraftThreshold(DEFAULT_THRESHOLD);
  };

  // Apply selected filters.
  const handleApplyFilters = () => {
    filterResults.set(route.params.target, {
      filters: draft,
      threshold: draftThreshold,
    });

    navigation.goBack();
  };

  // Clear all applied filters and return to list.
  const handleClearAll = () => {
    setDraft({});
    setDraftThreshold(DEFAULT_THRESHOLD);

    filterResults.set(route.params.target, {
      filters: {},
      threshold: DEFAULT_THRESHOLD,
    });

    navigation.goBack();
  };

  // Display readable filter labels.
  const getFilterLabel = (
    key: string,
    value: string,
  ): string => {
    if (key === 'group') {
      return groups[value] || value;
    }

    if (value === 'true') {
      return 'Yes';
    }

    if (value === 'false') {
      return 'No';
    }

    return label(value);
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        {backgroundColor: c.bg},
      ]}>

      {/* Header */}
      <View style={[s.line, styles.header]}>
        <Chip
          title="×"
          onPress={() => navigation.goBack()}
        />

        <View style={{flex: 1}}>
          <Text
            style={[
              styles.title,
              {color: c.text},
            ]}>
            Filters
          </Text>
        </View>

        <Chip
          title="Reset"
          onPress={handleReset}
        />
      </View>

      {/* Filter sections */}
      <ScrollView
        style={{flex: 1}}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        {sections.map(([key, title, values]) => (
          <View
            key={key}
            style={styles.section}>

            <T bold>{title}</T>

            <View style={s.wrap}>
              {values.map(value => (
                <Chip
                  key={value}
                  title={getFilterLabel(key, value)}
                  active={
                    draft[key]?.includes(value) ?? false
                  }
                  onPress={() =>
                    toggleFilter(key, value)
                  }
                />
              ))}
            </View>

          </View>
        ))}

        {/* Minimum trait score */}
        <View style={styles.section}>
          <T bold>Minimum trait score</T>

          <T small>
            Applied to the selected traits.
          </T>

          <View style={s.wrap}>
            {[1, 2, 3, 4, 5].map(score => (
              <Chip
                key={score}
                title={String(score)}
                active={draftThreshold === score}
                onPress={() =>
                  setDraftThreshold(score)
                }
              />
            ))}
          </View>
        </View>

      </ScrollView>

      {/* Fixed bottom action buttons */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: c.bg,
            borderTopColor: c.border,
          },
        ]}>

        {/* Apply filters */}
        <Button
          title="Apply Filters"
          onPress={handleApplyFilters}
        />

        {/* Clear all filters */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear all filters"
          onPress={handleClearAll}
          style={({pressed}) => [
            styles.clearButton,
            {
              backgroundColor: c.card,
              borderColor: c.primary,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>

          <Text
            style={[
              styles.clearButtonText,
              {color: c.primary},
            ]}>
            Clear All Filters
          </Text>

        </Pressable>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  header: {
    paddingTop: 12,
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
  },

  scrollContent: {
    gap: 24,
    paddingBottom: 24,
  },

  section: {
    gap: 10,
  },

  footer: {
    borderTopWidth: 1,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },

  clearButton: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  clearButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
