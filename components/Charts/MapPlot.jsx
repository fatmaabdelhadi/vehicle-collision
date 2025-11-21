import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

const MapPlot = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return { traces: [], layout: {} };
    }

    // Sample data if too large (for performance)
    const sampleSize = 10000;
    const sampledData = data.length > sampleSize 
      ? data.filter((_, i) => i % Math.ceil(data.length / sampleSize) === 0)
      : data;

    // Extract coordinates (assuming NYC area)
    // Note: The CSV might not have lat/long directly, so we'll use ZIP code approximation
    // For a real implementation, you'd need geocoding
    // For now, we'll create a random scatter in NYC area as a placeholder
    // In production, you'd geocode addresses to get coordinates

    const lats = [];
    const lons = [];
    const crashIntensities = [];

    sampledData.forEach((row) => {
      // NYC approximate bounding box
      // Manhattan: ~40.7-40.8, -74.05 to -73.9
      // Brooklyn: ~40.6-40.7, -74.05 to -73.9
      // Queens: ~40.7-40.8, -73.95 to -73.7
      // Bronx: ~40.8-40.9, -73.95 to -73.85
      // Staten Island: ~40.5-40.65, -74.25 to -74.05

      const borough = (row.BOROUGH || '').toLowerCase();
      let lat, lon;

      if (borough.includes('manhattan')) {
        lat = 40.758 + (Math.random() - 0.5) * 0.1;
        lon = -73.985 + (Math.random() - 0.5) * 0.15;
      } else if (borough.includes('brooklyn')) {
        lat = 40.65 + (Math.random() - 0.5) * 0.1;
        lon = -73.95 + (Math.random() - 0.5) * 0.15;
      } else if (borough.includes('queens')) {
        lat = 40.75 + (Math.random() - 0.5) * 0.1;
        lon = -73.85 + (Math.random() - 0.5) * 0.25;
      } else if (borough.includes('bronx')) {
        lat = 40.85 + (Math.random() - 0.5) * 0.1;
        lon = -73.9 + (Math.random() - 0.5) * 0.1;
      } else if (borough.includes('staten')) {
        lat = 40.58 + (Math.random() - 0.5) * 0.15;
        lon = -74.15 + (Math.random() - 0.5) * 0.2;
      } else {
        // Default to Manhattan area
        lat = 40.758 + (Math.random() - 0.5) * 0.3;
        lon = -73.985 + (Math.random() - 0.5) * 0.3;
      }

      lats.push(lat);
      lons.push(lon);

      // Calculate crash intensity (injured + killed)
      const intensity = 
        parseFloat(row['NUMBER OF PERSONS INJURED'] || 0) +
        parseFloat(row['NUMBER OF PERSONS KILLED'] || 0) +
        1; // Base value for visibility
      crashIntensities.push(intensity);
    });

    return {
      traces: [
        {
          type: 'scattermapbox',
          mode: 'markers',
          lat: lats,
          lon: lons,
          marker: {
            size: crashIntensities.map((v) => Math.min(v * 2, 15)),
            color: crashIntensities,
            colorscale: 'Reds',
            showscale: true,
            opacity: 0.6,
          },
          text: sampledData.map((row, i) => 
            `Borough: ${row.BOROUGH || 'Unknown'}<br>Injured: ${row['NUMBER OF PERSONS INJURED'] || 0}<br>Killed: ${row['NUMBER OF PERSONS KILLED'] || 0}`
          ),
          hovertemplate: '%{text}<extra></extra>',
        },
      ],
      layout: {
        mapbox: {
          style: 'open-street-map',
          center: { lat: 40.7128, lon: -74.0060 }, // NYC center
          zoom: 10,
        },
        title: {
          text: 'Crash Locations (NYC)',
          font: { size: 18 },
        },
        margin: { l: 0, r: 0, t: 40, b: 0 },
        height: 500,
      },
    };
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <p className="text-sm text-gray-600 mb-2">
        Note: Map shows approximate locations based on borough. Actual coordinates require geocoding.
      </p>
      <Plot
        data={chartData.traces}
        layout={chartData.layout}
        config={{ 
          responsive: true, 
          displayModeBar: true,
          mapboxAccessToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '',
        }}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default MapPlot;

