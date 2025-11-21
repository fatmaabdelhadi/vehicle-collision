import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

const BarChart = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return { traces: [], layout: {} };
    }

    // Count crashes per borough
    const boroughCounts = {};
    data.forEach((row) => {
      const borough = row.BOROUGH || 'Unknown';
      if (borough && borough.toLowerCase() !== 'unknown') {
        boroughCounts[borough] = (boroughCounts[borough] || 0) + 1;
      }
    });

    // Sort by count descending
    const sortedBoroughs = Object.entries(boroughCounts).sort((a, b) => b[1] - a[1]);

    const boroughs = sortedBoroughs.map(([borough]) => 
      borough.charAt(0).toUpperCase() + borough.slice(1)
    );
    const counts = sortedBoroughs.map(([, count]) => count);

    return {
      traces: [
        {
          x: boroughs,
          y: counts,
          type: 'bar',
          marker: {
            color: counts,
            colorscale: 'Blues',
            showscale: true,
          },
          text: counts.map((count) => `${count.toLocaleString()} crashes`),
          textposition: 'auto',
          hovertemplate: '<b>%{x}</b><br>Crashes: %{y:,.0f}<extra></extra>',
        },
      ],
      layout: {
        title: {
          text: 'Crashes per Borough',
          font: { size: 18 },
        },
        xaxis: { title: 'Borough' },
        yaxis: { title: 'Number of Crashes' },
        margin: { l: 60, r: 20, t: 60, b: 80 },
        height: 400,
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
      <Plot
        data={chartData.traces}
        layout={chartData.layout}
        config={{ responsive: true, displayModeBar: true }}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default BarChart;

