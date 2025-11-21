import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

const PieChart = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return { traces: [], layout: {} };
    }

    // Count contributing factors
    const factorCounts = {};
    data.forEach((row) => {
      for (let i = 1; i <= 5; i++) {
        const factor = row[`CONTRIBUTING FACTOR VEHICLE ${i}`];
        if (factor && factor !== 'Unknown' && factor !== 'UNSPECIFIED') {
          factorCounts[factor] = (factorCounts[factor] || 0) + 1;
        }
      }
    });

    // Get top 10 factors
    const sortedFactors = Object.entries(factorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const labels = sortedFactors.map(([factor]) => factor);
    const values = sortedFactors.map(([, count]) => count);

    return {
      traces: [
        {
          labels: labels,
          values: values,
          type: 'pie',
          hole: 0.4,
          textposition: 'auto',
          textinfo: 'label+percent',
          hovertemplate: '<b>%{label}</b><br>Crashes: %{value:,.0f}<br>Percentage: %{percent}<extra></extra>',
          marker: {
            colors: [
              '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
              '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
            ],
          },
        },
      ],
      layout: {
        title: {
          text: 'Top 10 Contributing Factors',
          font: { size: 18 },
        },
        margin: { l: 20, r: 20, t: 60, b: 20 },
        height: 400,
        showlegend: true,
        legend: {
          orientation: 'v',
          x: 1.05,
          y: 0.5,
        },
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

export default PieChart;

