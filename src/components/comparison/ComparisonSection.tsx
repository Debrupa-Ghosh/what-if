import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

/**
 * Shows the delta between the previous and current simulation run.
 * Only rendered when there is a previous scenario (handled by parent).
 */
export default function ComparisonSection() {
  const { state } = useSimulation();
  const { currentScenario, previousScenario } = state;

  // Both must exist — parent guards this, but belt-and-suspenders:
  if (!currentScenario || !previousScenario) return null;

  const prevScore = previousScenario.results.overallScore;
  const currScore = currentScenario.results.overallScore;
  const diff = currScore - prevScore;

  const deltaClass = diff > 0 ? 'positive' : diff < 0 ? 'negative' : 'neutral';
  const DeltaIcon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;

  return (
    <div className="comparison-section glass-panel">
      <h2>Compare Scenario</h2>

      <div className="compare-grid">
        <div className="compare-col">
          <span className="compare-label">Previous</span>
          <span className="compare-val">{prevScore}</span>
        </div>

        <div className="compare-col center">
          <div className={`delta-indicator ${deltaClass}`}>
            <DeltaIcon size={16} />
            <span>{Math.abs(diff)}</span>
          </div>
        </div>

        <div className="compare-col">
          <span className="compare-label">Current</span>
          <span className="compare-val">{currScore}</span>
        </div>
      </div>
    </div>
  );
}
