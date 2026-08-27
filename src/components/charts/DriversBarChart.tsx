import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { SimVars } from '../../types';
import { getNormalizedVars } from '../../utils/simulation';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const RED    = '#EF4444';
const AMBER  = '#F59E0B';

interface DriversBarChartProps {
  vars: SimVars;
  isDark: boolean;
}

/**
 * "Pressure Drivers" bar chart — shows the 5 stress factors as raw percentages.
 * Lower bars = healthier world.
 */
export default function DriversBarChart({ vars, isDark }: DriversBarChartProps) {
  const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const textColor = isDark ? '#94A3B8' : '#475569';
  const n = getNormalizedVars(vars);

  const data = {
    labels: ['Temp Stress', 'Deforest', 'Pop. Press', 'Fossil Fuels', 'Pollution'],
    datasets: [
      {
        label: 'Pressure Level (%)',
        data: [
          Math.round(n.nTemp * 100),
          Math.round((1 - n.nForest) * 100),
          Math.round(n.popPressure * 100),
          Math.round((1 - n.nEnergy) * 100),
          Math.round(n.nPollution * 100),
        ],
        backgroundColor: [RED, AMBER, AMBER, RED, RED],
        borderRadius: 6,
        borderSkipped: false as const,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Inter' } },
        border: { display: false },
      },
      x: {
        grid: { display: false },
        ticks: {
          color: textColor,
          font: { family: 'Inter', size: 10, weight: 500 },
        },
        border: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { cornerRadius: 8 },
    },
  };

  return (
    <div className="chart-container">
      <Bar data={data} options={options} />
    </div>
  );
}
