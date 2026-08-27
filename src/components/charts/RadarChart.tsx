import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import type { SimResults } from '../../types';

// Register required Chart.js components (tree-shaken)
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const EMERALD = '#10B981';

interface RadarChartProps {
  results: SimResults;
  isDark: boolean;
}

/**
 * Environmental Impact radar chart showing 4 health dimensions.
 * Climate Risk is inverted (100 - risk) so that "outward = better" on all axes.
 */
export default function RadarChart({ results, isDark }: RadarChartProps) {
  const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const textColor = isDark ? '#94A3B8' : '#475569';

  const data = {
    labels: ['Climate Stability', 'Biodiversity', 'Air Quality', 'Water Quality'],
    datasets: [
      {
        label: 'Score',
        data: [
          100 - results.climateRisk,
          results.biodiversity,
          results.airQuality,
          results.waterQuality,
        ],
        backgroundColor: 'rgba(16, 185, 129, 0.25)',
        borderColor: EMERALD,
        pointBackgroundColor: EMERALD,
        pointBorderColor: '#fff',
        pointBorderWidth: 1,
        pointRadius: 3,
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        angleLines: { color: gridColor, lineWidth: 1 },
        grid: { color: gridColor, lineWidth: 1 },
        pointLabels: {
          color: textColor,
          font: { family: 'Inter', size: 11, weight: 600 },
        },
        ticks: { display: false },
      },
    },
    plugins: { legend: { display: false } },
  };

  return (
    <div className="chart-container">
      <Radar data={data} options={options} />
    </div>
  );
}
