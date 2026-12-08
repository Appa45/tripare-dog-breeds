
// ==========================================
// FILTER TYPES
// ==========================================

export type Filters = Record<string, string[]>;

// ==========================================
// NAVIGATION ROUTE TYPES
// ==========================================

export type Routes = {
  // Welcome screen
  Welcome: undefined;

  // Breed list screen
  Breeds: undefined;

  // Breed details screen
  Detail: {
    id: string;
  };

  // Filter screen
  Filters: {
    filters: Filters;
    threshold: number;
    target: string;
  };

  // Favorites screen
  Favorites: undefined;

  // Offline screen
  Offline: undefined;

  // Explore screen
  Explore: undefined;
};
