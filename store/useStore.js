import { create } from 'zustand';

// Helper function to parse search query and extract filters
const parseSearchQuery = (query) => {
  const filters = {
    borough: null,
    year: null,
    personType: null,
    injuryType: null,
  };

  if (!query) return filters;

  const lowerQuery = query.toLowerCase();

  // Extract borough
  const boroughs = ['manhattan', 'brooklyn', 'queens', 'bronx', 'staten island'];
  for (const borough of boroughs) {
    if (lowerQuery.includes(borough)) {
      filters.borough = borough;
      break;
    }
  }

  // Extract year (4 digits)
  const yearMatch = query.match(/\b(19|20)\d{2}\b/);
  if (yearMatch) {
    filters.year = parseInt(yearMatch[0]);
  }

  // Extract person type
  if (lowerQuery.includes('pedestrian') || lowerQuery.includes('ped')) {
    filters.personType = 'Pedestrian';
  } else if (lowerQuery.includes('cyclist') || lowerQuery.includes('bike')) {
    filters.personType = 'Cyclist';
  } else if (lowerQuery.includes('motorist') || lowerQuery.includes('driver') || lowerQuery.includes('occupant')) {
    filters.personType = 'Occupant';
  }

  // Extract injury type
  if (lowerQuery.includes('killed') || lowerQuery.includes('fatality') || lowerQuery.includes('fatal')) {
    filters.injuryType = 'Killed';
  } else if (lowerQuery.includes('injured') || lowerQuery.includes('injury')) {
    filters.injuryType = 'Injured';
  }

  return filters;
};

// Helper function to filter data based on current filters
const applyFiltersToData = (data, filters) => {
  if (!data || data.length === 0) return [];

  return data.filter((row) => {
    // Borough filter
    if (filters.borough && filters.borough !== 'all') {
      const boroughLower = (row.BOROUGH || '').toLowerCase();
      if (boroughLower !== filters.borough.toLowerCase() && boroughLower !== 'unknown') {
        return false;
      }
    }

    // Year filter
    if (filters.year && filters.year !== 'all') {
      const crashDate = row.CRASH_DATETIME_x || row.CRASH_DATETIME_y;
      if (crashDate) {
        const rowYear = new Date(crashDate).getFullYear();
        if (rowYear !== filters.year) {
          return false;
        }
      }
    }

    // Vehicle type filter
    if (filters.vehicleType && filters.vehicleType !== 'all') {
      const vehicleTypes = [
        row['VEHICLE TYPE CODE 1'],
        row['VEHICLE TYPE CODE 2'],
        row['VEHICLE TYPE CODE 3'],
        row['VEHICLE TYPE CODE 4'],
        row['VEHICLE TYPE CODE 5'],
      ].filter(Boolean);
      if (!vehicleTypes.some((vt) => vt && vt.toLowerCase().includes(filters.vehicleType.toLowerCase()))) {
        return false;
      }
    }

    // Contributing factor filter
    if (filters.contributingFactor && filters.contributingFactor !== 'all') {
      const factors = [
        row['CONTRIBUTING FACTOR VEHICLE 1'],
        row['CONTRIBUTING FACTOR VEHICLE 2'],
        row['CONTRIBUTING FACTOR VEHICLE 3'],
        row['CONTRIBUTING FACTOR VEHICLE 4'],
        row['CONTRIBUTING FACTOR VEHICLE 5'],
      ].filter(Boolean);
      if (!factors.some((f) => f && f.toLowerCase().includes(filters.contributingFactor.toLowerCase()))) {
        return false;
      }
    }

    // Person type filter
    if (filters.personType && filters.personType !== 'all') {
      const personType = (row.PERSON_TYPE || '').toLowerCase();
      if (!personType.includes(filters.personType.toLowerCase())) {
        return false;
      }
    }

    // Injury type filter
    if (filters.injuryType && filters.injuryType !== 'all') {
      if (filters.injuryType === 'Killed') {
        const killed =
          parseFloat(row['NUMBER OF PERSONS KILLED'] || 0) +
          parseFloat(row['NUMBER OF PEDESTRIANS KILLED'] || 0) +
          parseFloat(row['NUMBER OF CYCLIST KILLED'] || 0) +
          parseFloat(row['NUMBER OF MOTORIST KILLED'] || 0);
        if (killed === 0) return false;
      } else if (filters.injuryType === 'Injured') {
        const injured =
          parseFloat(row['NUMBER OF PERSONS INJURED'] || 0) +
          parseFloat(row['NUMBER OF PEDESTRIANS INJURED'] || 0) +
          parseFloat(row['NUMBER OF CYCLIST INJURED'] || 0) +
          parseFloat(row['NUMBER OF MOTORIST INJURED'] || 0);
        if (injured === 0) return false;
      }
    }

    return true;
  });
};

const useStore = create((set, get) => ({
  // Data
  rawData: [],
  filteredData: [],
  isLoading: false,
  error: null,

  // Filters
  filters: {
    borough: 'all',
    year: 'all',
    vehicleType: 'all',
    contributingFactor: 'all',
    personType: 'all',
    injuryType: 'all',
  },

  // Search
  searchQuery: '',

  // Actions
  setRawData: (data) => {
    set({ rawData: data });
    // Auto-apply filters when data is loaded
    const { filters } = get();
    const filtered = applyFiltersToData(data, filters);
    set({ filteredData: filtered });
  },

  setFilters: (newFilters) => {
    set((state) => {
      const updatedFilters = { ...state.filters, ...newFilters };
      const filtered = applyFiltersToData(state.rawData, updatedFilters);
      return { filters: updatedFilters, filteredData: filtered };
    });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
    // Parse query and update filters
    const parsedFilters = parseSearchQuery(query);
    const { filters: currentFilters } = get();
    // Only update filters that were found in search, merge with existing
    const updatedFilters = { ...currentFilters };
    if (parsedFilters.borough) updatedFilters.borough = parsedFilters.borough;
    if (parsedFilters.year) updatedFilters.year = parsedFilters.year;
    if (parsedFilters.personType) updatedFilters.personType = parsedFilters.personType;
    if (parsedFilters.injuryType) updatedFilters.injuryType = parsedFilters.injuryType;
    
    set((state) => {
      const filtered = applyFiltersToData(state.rawData, updatedFilters);
      return { filters: updatedFilters, filteredData: filtered };
    });
  },

  applyFilters: () => {
    const { rawData, filters } = get();
    const filtered = applyFiltersToData(rawData, filters);
    set({ filteredData: filtered });
  },

  resetFilters: () => {
    const resetFilters = {
      borough: 'all',
      year: 'all',
      vehicleType: 'all',
      contributingFactor: 'all',
      personType: 'all',
      injuryType: 'all',
    };
    set({ filters: resetFilters, searchQuery: '' });
    const { rawData } = get();
    set({ filteredData: rawData });
  },

  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));

export default useStore;

