
import {StyleSheet} from 'react-native';

export const s = StyleSheet.create({
  // Horizontal layout
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // Flexible wrapping layout
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  // Filter chip
  chip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  // Primary button
  button: {
    backgroundColor: '#5423B5',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },

  // Hero banner
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
  },

  // Breed list card
  card: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 9,
    borderWidth: 1,
    borderRadius: 14,
  },
});
