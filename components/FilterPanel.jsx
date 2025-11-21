import useStore from '../store/useStore';
import { useMemo } from 'react';

const FilterPanel = () => {
  const { rawData, filters, setFilters, resetFilters } = useStore();

  // Extract unique values for filter options
  const filterOptions = useMemo(() => {
    if (!rawData || rawData.length === 0) {
      return {
        boroughs: [],
        years: [],
        vehicleTypes: [],
        contributingFactors: [],
      };
    }

    const boroughs = new Set();
    const years = new Set();
    const vehicleTypes = new Set();
    const contributingFactors = new Set();

    rawData.forEach((row) => {
      // Boroughs
      const borough = row.BOROUGH;
      if (borough && borough.toLowerCase() !== 'unknown') {
        boroughs.add(borough);
      }

      // Years
      const crashDate = row.CRASH_DATETIME_x || row.CRASH_DATETIME_y;
      if (crashDate) {
        const year = new Date(crashDate).getFullYear();
        if (!isNaN(year) && year >= 2010 && year <= 2025) {
          years.add(year);
        }
      }

      // Vehicle types
      for (let i = 1; i <= 5; i++) {
        const vt = row[`VEHICLE TYPE CODE ${i}`];
        if (vt && vt !== 'Unknown' && vt !== 'UNSPECIFIED') {
          vehicleTypes.add(vt);
        }
      }

      // Contributing factors
      for (let i = 1; i <= 5; i++) {
        const cf = row[`CONTRIBUTING FACTOR VEHICLE ${i}`];
        if (cf && cf !== 'Unknown' && cf !== 'UNSPECIFIED') {
          contributingFactors.add(cf);
        }
      }
    });

    return {
      boroughs: Array.from(boroughs).sort(),
      years: Array.from(years).sort((a, b) => b - a),
      vehicleTypes: Array.from(vehicleTypes).sort(),
      contributingFactors: Array.from(contributingFactors).sort(),
    };
  }, [rawData]);

  const handleFilterChange = (filterName, value) => {
    setFilters({ [filterName]: value });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Filters</h2>
        <button
          onClick={resetFilters}
          className="text-sm text-blue-600 hover:text-blue-800 underline"
        >
          Reset All
        </button>
      </div>

      {/* Borough Filter */}
      <div>
        <label htmlFor="borough" className="block text-sm font-medium text-gray-700 mb-2">
          Borough
        </label>
        <select
          id="borough"
          value={filters.borough}
          onChange={(e) => handleFilterChange('borough', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">All Boroughs</option>
          {filterOptions.boroughs.map((borough) => (
            <option key={borough} value={borough}>
              {borough.charAt(0).toUpperCase() + borough.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Year Filter */}
      <div>
        <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">
          Year
        </label>
        <select
          id="year"
          value={filters.year}
          onChange={(e) => handleFilterChange('year', e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">All Years</option>
          {filterOptions.years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      {/* Vehicle Type Filter */}
      <div>
        <label htmlFor="vehicleType" className="block text-sm font-medium text-gray-700 mb-2">
          Vehicle Type
        </label>
        <select
          id="vehicleType"
          value={filters.vehicleType}
          onChange={(e) => handleFilterChange('vehicleType', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">All Vehicle Types</option>
          {filterOptions.vehicleTypes.slice(0, 20).map((vt) => (
            <option key={vt} value={vt}>
              {vt}
            </option>
          ))}
        </select>
      </div>

      {/* Contributing Factor Filter */}
      <div>
        <label htmlFor="contributingFactor" className="block text-sm font-medium text-gray-700 mb-2">
          Contributing Factor
        </label>
        <select
          id="contributingFactor"
          value={filters.contributingFactor}
          onChange={(e) => handleFilterChange('contributingFactor', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">All Factors</option>
          {filterOptions.contributingFactors.slice(0, 20).map((cf) => (
            <option key={cf} value={cf}>
              {cf}
            </option>
          ))}
        </select>
      </div>

      {/* Person Type Filter */}
      <div>
        <label htmlFor="personType" className="block text-sm font-medium text-gray-700 mb-2">
          Person Type
        </label>
        <select
          id="personType"
          value={filters.personType}
          onChange={(e) => handleFilterChange('personType', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">All Types</option>
          <option value="Pedestrian">Pedestrian</option>
          <option value="Cyclist">Cyclist</option>
          <option value="Occupant">Occupant/Driver</option>
        </select>
      </div>

      {/* Injury Type Filter */}
      <div>
        <label htmlFor="injuryType" className="block text-sm font-medium text-gray-700 mb-2">
          Injury Type
        </label>
        <select
          id="injuryType"
          value={filters.injuryType}
          onChange={(e) => handleFilterChange('injuryType', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">All</option>
          <option value="Injured">Injured</option>
          <option value="Killed">Killed/Fatal</option>
        </select>
      </div>
    </div>
  );
};

export default FilterPanel;

