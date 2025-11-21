import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

const Heatmap = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return { traces: [], layout: {} };
    }

    // Days of week
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    // Initialize matrix
    const heatmapData = days.map(() => Array(24).fill(0));

    // Count crashes by day of week and hour
    data.forEach((row) => {
      const crashDate = row.CRASH_DATETIME_x || row.CRASH_DATETIME_y;
      if (crashDate) {
        const date = new Date(crashDate);
        if (!isNaN(date.getTime())) {
          const dayOfWeek = date.getDay();
          const hour = date.getHours();
          heatmapData[dayOfWeek][hour] += 1;
        }
      }
    });

    return {
      traces: [
        {
          z: heatmapData,
          x: hours.map((h) => `${h}:00`),
          y: days,
          type: 'heatmap',
          colorscale: 'YlOrRd',
          colorbar: {
            title: 'Crashes',
          },
          hovertemplate: '<b>%{y}</b><br>Hour: %{x}<br>Crashes: %{z}<extra></extra>',
        },
      ],
      layout: {
        title: {
          text: 'Crashes by Hour of Day and Day of Week',
          font: { size: 18 },
        },
        xaxis: { title: 'Hour of Day' },
        yaxis: { title: 'Day of Week' },
        margin: { l: 100, r: 20, t: 60, b: 60 },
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
      <Plot
        data={chartData.traces}
        layout={chartData.layout}
        config={{ responsive: true, displayModeBar: true }}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default Heatmap;

