import { useState, useRef, useEffect } from 'react';
import useStore from '../store/useStore';

const SearchBar = () => {
  const { searchQuery, setSearchQuery } = useStore();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const debounceTimer = useRef(null);

  useEffect(() => {
    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer
    debounceTimer.current = setTimeout(() => {
      setSearchQuery(localQuery);
    }, 300);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [localQuery, setSearchQuery]);

  const handleChange = (e) => {
    setLocalQuery(e.target.value);
  };

  const handleClear = () => {
    setLocalQuery('');
    setSearchQuery('');
  };

  return (
    <div className="w-full">
      <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
        Search (e.g., "Brooklyn 2022 pedestrian crashes")
      </label>
      <div className="relative">
        <input
          id="search"
          type="text"
          value={localQuery}
          onChange={handleChange}
          placeholder="Search by borough, year, person type, injury type..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
        {localQuery && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-gray-500">
        Try: &quot;Manhattan 2020&quot;, &quot;pedestrian killed&quot;, &quot;Brooklyn cyclist&quot;
      </p>
    </div>
  );
};

export default SearchBar;

