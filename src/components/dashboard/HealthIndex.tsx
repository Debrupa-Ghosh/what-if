import { useSimulation } from '../../context/SimulationContext';
import { getBandColor, getStatusLabel, generateSummary } from '../../utils/simulation';
import type { ColorBand } from '../../types';

/**
 * Circular Health Index score, status label, and narrative summary paragraph.
 * Shows a placeholder before the first simulation run.
 */
export default function HealthIndex() {
  const { state } = useSimulation();
  const scenario = state.currentScenario;

  // Before first run
  if (!scenario) {
    return (
      <div className="overall-score-container glass-panel">
        <h2>Health Index</h2>
        <div className="circular-score amber">
          <span className="score-value">—/100</span>
        </div>
        <div className="status-label amber-text">Moderate</div>
        <p className="summary-text">
          Adjust the variables on the left and run the simulation to see the projected
          impact on the world.
        </p>
      </div>
    );
  }

  const { overallScore } = scenario.results;
  const band: ColorBand = getBandColor(overallScore);
  const status = getStatusLabel(overallScore);
  const summary = generateSummary(scenario.results);

  return (
    <div className="overall-score-container glass-panel">
      <h2>Health Index</h2>

      <div className={`circular-score ${band}`}>
        <span className="score-value">{overallScore}/100</span>
      </div>

      <div className={`status-label ${band}-text`}>{status}</div>

      <p className="summary-text">{summary}</p>
    </div>
  );
}
