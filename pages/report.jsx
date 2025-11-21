import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import useStore from '../store/useStore';
import BarChart from '../components/Charts/BarChart';
import PieChart from '../components/Charts/PieChart';

export default function Report() {
  const router = useRouter();
  const { filteredData, rawData, filters } = useStore();
  const [reportData, setReportData] = useState(null);

  // Generate report statistics
  useEffect(() => {
    if (filteredData && filteredData.length > 0) {
      const data = filteredData;

      // Calculate statistics
      const totalCrashes = data.length;
      
      // Total injured should sum ALL injured categories since some rows might have injured counts in specific categories
      const totalInjured = data.reduce((sum, row) => {
        const personsInjured = parseFloat(row['NUMBER OF PERSONS INJURED'] || 0);
        const pedestriansInjured = parseFloat(row['NUMBER OF PEDESTRIANS INJURED'] || 0);
        const cyclistInjured = parseFloat(row['NUMBER OF CYCLIST INJURED'] || 0);
        const motoristInjured = parseFloat(row['NUMBER OF MOTORIST INJURED'] || 0);
        
        // Use the sum of all categories, or the general count if available
        const totalRowInjured = personsInjured || (pedestriansInjured + cyclistInjured + motoristInjured);
        return sum + totalRowInjured;
      }, 0);
      
      // Total killed should sum ALL killed categories
      const totalKilled = data.reduce((sum, row) => {
        const personsKilled = parseFloat(row['NUMBER OF PERSONS KILLED'] || 0);
        const pedestriansKilled = parseFloat(row['NUMBER OF PEDESTRIANS KILLED'] || 0);
        const cyclistKilled = parseFloat(row['NUMBER OF CYCLIST KILLED'] || 0);
        const motoristKilled = parseFloat(row['NUMBER OF MOTORIST KILLED'] || 0);
        
        // Use the sum of all categories, or the general count if available
        const totalRowKilled = personsKilled || (pedestriansKilled + cyclistKilled + motoristKilled);
        return sum + totalRowKilled;
      }, 0);
      const totalPedestriansInjured = data.reduce((sum, row) => 
        sum + parseFloat(row['NUMBER OF PEDESTRIANS INJURED'] || 0), 0
      );
      const totalPedestriansKilled = data.reduce((sum, row) => 
        sum + parseFloat(row['NUMBER OF PEDESTRIANS KILLED'] || 0), 0
      );
      const totalCyclistInjured = data.reduce((sum, row) => 
        sum + parseFloat(row['NUMBER OF CYCLIST INJURED'] || 0), 0
      );
      const totalCyclistKilled = data.reduce((sum, row) => 
        sum + parseFloat(row['NUMBER OF CYCLIST KILLED'] || 0), 0
      );
      const totalMotoristInjured = data.reduce((sum, row) => 
        sum + parseFloat(row['NUMBER OF MOTORIST INJURED'] || 0), 0
      );
      const totalMotoristKilled = data.reduce((sum, row) => 
        sum + parseFloat(row['NUMBER OF MOTORIST KILLED'] || 0), 0
      );

      // Top contributing factors
      const factorCounts = {};
      data.forEach((row) => {
        for (let i = 1; i <= 5; i++) {
          const factor = row[`CONTRIBUTING FACTOR VEHICLE ${i}`];
          if (factor && factor !== 'Unknown' && factor !== 'UNSPECIFIED') {
            factorCounts[factor] = (factorCounts[factor] || 0) + 1;
          }
        }
      });

      const topFactors = Object.entries(factorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([factor, count]) => ({ factor, count }));

      // Borough breakdown
      const boroughCounts = {};
      data.forEach((row) => {
        const borough = row.BOROUGH || 'Unknown';
        if (borough && borough.toLowerCase() !== 'unknown') {
          boroughCounts[borough] = (boroughCounts[borough] || 0) + 1;
        }
      });

      // Year breakdown
      const yearCounts = {};
      data.forEach((row) => {
        const crashDate = row.CRASH_DATETIME_x || row.CRASH_DATETIME_y;
        if (crashDate) {
          const year = new Date(crashDate).getFullYear();
          if (!isNaN(year)) {
            yearCounts[year] = (yearCounts[year] || 0) + 1;
          }
        }
      });

      setReportData({
        totalCrashes,
        totalInjured,
        totalKilled,
        totalPedestriansInjured,
        totalPedestriansKilled,
        totalCyclistInjured,
        totalCyclistKilled,
        totalMotoristInjured,
        totalMotoristKilled,
        topFactors,
        boroughCounts,
        yearCounts,
        filters,
      });
    }
  }, [filteredData, filters]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    // Simple print-to-PDF functionality
    window.print();
  };

  const generateNarrative = () => {
    if (!reportData) return '';

    const { totalCrashes, totalInjured, totalKilled, topFactors, filters } = reportData;

    let narrative = `This report analyzes ${totalCrashes.toLocaleString()} vehicle collisions`;

    // Add filter context
    const activeFilters = [];
    if (filters.borough && filters.borough !== 'all') {
      activeFilters.push(`in ${filters.borough}`);
    }
    if (filters.year && filters.year !== 'all') {
      activeFilters.push(`during ${filters.year}`);
    }
    if (activeFilters.length > 0) {
      narrative += ` ${activeFilters.join(' ')}`;
    }

    narrative += `. During this period, there were ${totalInjured.toLocaleString()} injuries and ${totalKilled.toLocaleString()} fatalities. `;

    if (topFactors && topFactors.length > 0) {
      narrative += `The top contributing factor was "${topFactors[0].factor}" with ${topFactors[0].count.toLocaleString()} occurrences. `;
      if (topFactors.length > 1) {
        narrative += `Other significant factors include "${topFactors[1].factor}" (${topFactors[1].count.toLocaleString()}) and "${topFactors[2]?.factor || 'others'}" (${topFactors[2]?.count || 0} occurrences).`;
      }
    }

    return narrative;
  };

  if (!reportData) {
    // If no data, redirect to explore page or show message
    if (filteredData.length === 0 && rawData.length === 0) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Data Available</h2>
            <p className="text-gray-600 mb-4">Please go to the Explore page to load data first.</p>
            <Link href="/explore">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Go to Explore Page
              </button>
            </Link>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Generating report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b print:hidden">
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
              <Link href="/explore">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">Explore</span>
              </Link>
              <Link href="/about">
                <span className="text-gray-600 hover:text-gray-900 cursor-pointer">About</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8 print:shadow-none">
          {/* Report Header */}
          <div className="mb-8 border-b pb-6 print:border-b-2">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Vehicle Collisions Report</h1>
            <p className="text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
            <div className="mt-4 print:hidden">
              <button
                onClick={handlePrint}
                className="mr-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Print Report
              </button>
              <button
                onClick={handleExportPDF}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Export as PDF
              </button>
            </div>
          </div>

          {/* Key Statistics */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Key Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Total Crashes</h3>
                <p className="text-3xl font-bold text-blue-600">
                  {reportData.totalCrashes.toLocaleString()}
                </p>
              </div>
              <div className="bg-orange-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-orange-900 mb-2">Total Injured</h3>
                <p className="text-3xl font-bold text-orange-600">
                  {reportData.totalInjured.toLocaleString()}
                </p>
              </div>
              <div className="bg-red-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-red-900 mb-2">Total Killed</h3>
                <p className="text-3xl font-bold text-red-600">
                  {reportData.totalKilled.toLocaleString()}
                </p>
              </div>
            </div>
          </section>

          {/* Detailed Breakdown */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Detailed Breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">Pedestrians</h3>
                <div className="space-y-2">
                  <p>
                    <span className="text-gray-600">Injured: </span>
                    <span className="font-bold">{reportData.totalPedestriansInjured.toLocaleString()}</span>
                  </p>
                  <p>
                    <span className="text-gray-600">Killed: </span>
                    <span className="font-bold text-red-600">
                      {reportData.totalPedestriansKilled.toLocaleString()}
                    </span>
                  </p>
                </div>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">Cyclists</h3>
                <div className="space-y-2">
                  <p>
                    <span className="text-gray-600">Injured: </span>
                    <span className="font-bold">{reportData.totalCyclistInjured.toLocaleString()}</span>
                  </p>
                  <p>
                    <span className="text-gray-600">Killed: </span>
                    <span className="font-bold text-red-600">
                      {reportData.totalCyclistKilled.toLocaleString()}
                    </span>
                  </p>
                </div>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">Motorists</h3>
                <div className="space-y-2">
                  <p>
                    <span className="text-gray-600">Injured: </span>
                    <span className="font-bold">{reportData.totalMotoristInjured.toLocaleString()}</span>
                  </p>
                  <p>
                    <span className="text-gray-600">Killed: </span>
                    <span className="font-bold text-red-600">
                      {reportData.totalMotoristKilled.toLocaleString()}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Top Contributing Factors */}
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Top 5 Contributing Factors</h2>
            <div className="bg-gray-50 p-6 rounded-lg">
              <ol className="space-y-3">
                {reportData.topFactors.map((item, index) => (
                  <li key={index} className="flex justify-between items-center">
                    <span className="text-gray-800">
                      {index + 1}. {item.factor}
                    </span>
                    <span className="font-bold text-blue-600">{item.count.toLocaleString()} occurrences</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Charts */}
          <section className="mb-8 print:mb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Visualizations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-1">
              <div className="print:break-inside-avoid">
                <BarChart data={filteredData} />
              </div>
              <div className="print:break-inside-avoid">
                <PieChart data={filteredData} />
              </div>
            </div>
          </section>

          {/* Narrative Summary */}
          <section className="mb-8 print:mb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Summary</h2>
            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-gray-800 leading-relaxed">
                {generateNarrative()}
              </p>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-8 pt-6 border-t print:border-t-2 text-sm text-gray-600">
            <p>Report generated on {new Date().toLocaleString()}</p>
            <p>Vehicle Collisions Dashboard - Data Engineering & Visualization Project</p>
          </footer>
        </div>
      </div>
    </div>
  );
}

