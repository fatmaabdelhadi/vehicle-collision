import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

const LineChart = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return { traces: [], layout: {} };
    }

    // Count crashes over time (monthly)
    const monthlyCounts = {};
    data.forEach((row) => {
      const crashDate = row.CRASH_DATETIME_x || row.CRASH_DATETIME_y;
      if (crashDate) {
        const date = new Date(crashDate);
        if (!isNaN(date.getTime())) {
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
        }
      }
    });

    // Sort by date
    const sortedDates = Object.keys(monthlyCounts).sort();
    const counts = sortedDates.map((date) => monthlyCounts[date]);

    return {
      traces: [
        {
          x: sortedDates,
          y: counts,
          type: 'scatter',
          mode: 'lines+markers',
          line: {
            color: '#3b82f6',
            width: 2,
          },
          marker: {
            color: '#3b82f6',
            size: 6,
          },
          hovertemplate: '<b>%{x}</b><br>Crashes: %{y:,.0f}<extra></extra>',
        },
      ],
      layout: {
        title: {
          text: 'Crashes Over Time',
          font: { size: 18 },
        },
        xaxis: { 
          title: 'Month',
          tickangle: -45,
        },
        yaxis: { title: 'Number of Crashes' },
        margin: { l: 60, r: 20, t: 60, b: 100 },
        height: 400,
        hovermode: 'closest',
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

export default LineChart;

