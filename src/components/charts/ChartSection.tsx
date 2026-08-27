import { useSimulation } from '../../context/SimulationContext';
import RadarChart from './RadarChart';
import DriversBarChart from './DriversBarChart';

/**
 * Container for both charts inside the "glass-panel" card.
 * Renders placeholder text before the first simulation run.
 */
export default function ChartSection() {
  const { state } = useSimulation();
  const { currentScenario, theme } = state;
  const isDark = theme === 'dark';

  return (
    <div className="charts-section glass-panel">
      {currentScenario ? (
        <>
          <RadarChart results={currentScenario.results} isDark={isDark} />
          <DriversBarChart vars={currentScenario.vars} isDark={isDark} />
        </>
      ) : (
        <>
          <div className="chart-container">
            <div className="chart-placeholder">Run simulation to view analysis</div>
          </div>
          <div className="chart-container">
            <div className="chart-placeholder">Run simulation to view timeline</div>
          </div>
        </>
      )}
    </div>
  );
}
