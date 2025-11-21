import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import useStore from '../store/useStore';
import FilterPanel from '../components/FilterPanel';
import SearchBar from '../components/SearchBar';
import BarChart from '../components/Charts/BarChart';
import LineChart from '../components/Charts/LineChart';
import Heatmap from '../components/Charts/Heatmap';
import MapPlot from '../components/Charts/MapPlot';
import PieChart from '../components/Charts/PieChart';

export default function Explore() {
  const router = useRouter();
  const { 
    rawData, 
    filteredData, 
    isLoading, 
    error, 
    setIsLoading, 
    setError, 
    setRawData,
    applyFilters 
  } = useStore();

  const [dataLoaded, setDataLoaded] = useState(false);

  // Load data on mount
  useEffect(() => {
    if (rawData.length === 0 && !isLoading && !dataLoaded) {
      setIsLoading(true);
      setDataLoaded(true);
      
      fetch('/api/loadData')
        .then((res) => res.json())
        .then((result) => {
          if (result.error) {
            setError(result.error);
          } else {
            setRawData(result.data || []);
          }
          setIsLoading(false);
        })
        .catch((err) => {
          setError('Failed to load data');
          setIsLoading(false);
          console.error('Error loading data:', err);
        });
    }
  }, [rawData.length, isLoading, dataLoaded, setIsLoading, setError, setRawData]);

  const handleGenerateReport = () => {
    applyFilters();
    router.push('/report');
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error Loading Data</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <Link href="/">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Return Home
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/">
              <h1 className="text-2xl font-bold text-gray-900 cursor-pointer">
                Vehicle Collisions Dashboard
              </h1>
            </Link>
            <nav className="space-x-4">
              <Link href="/">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">Home</span>
              </Link>
              <Link href="/report">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">Report</span>
              </Link>
              <Link href="/about">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">About</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-screen">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading data...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Sidebar - Filters */}
            <div className="lg:col-span-1">
              <div className="sticky top-4">
                <SearchBar />
                <div className="mt-4">
                  <FilterPanel />
                </div>
              </div>
            </div>

            {/* Main Content - Charts */}
            <div className="lg:col-span-3">
              {/* Generate Report Button */}
              <div className="mb-6">
                <button
                  onClick={handleGenerateReport}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg text-lg transition-colors"
                >
                  📊 Generate Report
                </button>
                <p className="text-sm text-gray-600 mt-2 text-center">
                  {filteredData.length.toLocaleString()} records match current filters
                </p>
              </div>

              {/* Charts Grid */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <BarChart data={filteredData} />
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <LineChart data={filteredData} />
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <Heatmap data={filteredData} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <PieChart data={filteredData} />
                  <div className="bg-white p-4 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4">Statistics</h3>
                    <div className="space-y-3">
                      <div>
                        <span className="text-gray-600">Total Crashes: </span>
                        <span className="font-bold text-gray-900">
                          {filteredData.length.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Total Injured: </span>
                        <span className="font-bold text-orange-600">
                          {filteredData.reduce((sum, row) => {
                            const personsInjured = parseFloat(row['NUMBER OF PERSONS INJURED'] || 0);
                            const pedestriansInjured = parseFloat(row['NUMBER OF PEDESTRIANS INJURED'] || 0);
                            const cyclistInjured = parseFloat(row['NUMBER OF CYCLIST INJURED'] || 0);
                            const motoristInjured = parseFloat(row['NUMBER OF MOTORIST INJURED'] || 0);
                            const totalRowInjured = personsInjured || (pedestriansInjured + cyclistInjured + motoristInjured);
                            return sum + totalRowInjured;
                          }, 0).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Total Killed: </span>
                        <span className="font-bold text-red-600">
                          {filteredData.reduce((sum, row) => {
                            const personsKilled = parseFloat(row['NUMBER OF PERSONS KILLED'] || 0);
                            const pedestriansKilled = parseFloat(row['NUMBER OF PEDESTRIANS KILLED'] || 0);
                            const cyclistKilled = parseFloat(row['NUMBER OF CYCLIST KILLED'] || 0);
                            const motoristKilled = parseFloat(row['NUMBER OF MOTORIST KILLED'] || 0);
                            const totalRowKilled = personsKilled || (pedestriansKilled + cyclistKilled + motoristKilled);
                            return sum + totalRowKilled;
                          }, 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <MapPlot data={filteredData} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

