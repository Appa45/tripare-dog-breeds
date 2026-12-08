
// ==========================================
// TYPES
// ==========================================

export type Obj = Record<string, unknown>;

export type Breed = {
  id: string;
  name: string;
  group: string;
  attributes: Obj;
};

// ==========================================
// DATA VALIDATION HELPERS
// ==========================================

// Safely convert an unknown value into an object.
export const obj = (value: unknown): Obj => {
  return value &&
    typeof value === 'object' &&
    !Array.isArray(value)
    ? (value as Obj)
    : {};
};

// Safely convert an unknown value into a string.
export const str = (value: unknown): string => {
  return typeof value === 'string' ? value : '';
};

// Safely convert an unknown value into an array.
export const arr = (value: unknown): unknown[] => {
  return Array.isArray(value) ? value : [];
};

// ==========================================
// BREED DATA NORMALIZATION
// ==========================================

// Convert the API response into the Breed model.
export function normalize(value: unknown): Breed {
  const record = obj(value);

  const attributes = obj(record.attributes);

  const relationships = obj(record.relationships);

  const groupRelationship = obj(relationships.group);

  const groupData = obj(groupRelationship.data);

  return {
    id: str(record.id),

    name: str(attributes.name),

    group:
      str(groupData.id) ||
      str(attributes.group) ||
      'Unknown',

    attributes,
  };
}

// ==========================================
// BREED TRAITS
// ==========================================

export const traits = [
  'energy',
  'barking',
  'drooling',
  'grooming',
  'shedding',
  'trainability',
  'good_with_dogs',
  'exercise_minutes',
  'apartment_friendly',
  'good_with_children',
  'good_with_strangers',
];

// ==========================================
// BREED SIZE CALCULATION
// ==========================================

// Derive the breed size from its maximum weight.
export function size(breed: Breed): string {
  const weight = obj(breed.attributes.weight);

  const maleWeight = obj(weight.male);

  const maxWeight = maleWeight.max ?? weight.max;

  if (typeof maxWeight !== 'number') {
    return 'Unknown';
  }

  if (maxWeight < 10) {
    return 'Small';
  }

  if (maxWeight < 25) {
    return 'Medium';
  }

  if (maxWeight < 45) {
    return 'Large';
  }

  return 'Giant';
}

// ==========================================
// BREED SEARCH
// ==========================================

// Search by breed name and alternative names.
export function matches(
  breed: Breed,
  query: string,
): boolean {
  const otherNames = arr(
    breed.attributes.other_names,
  ).map(str);

  const searchableText = [
    breed.name,
    ...otherNames,
  ]
    .join(' ')
    .toLowerCase();

  const searchQuery = query.trim().toLowerCase();

  return searchableText.includes(searchQuery);
}
