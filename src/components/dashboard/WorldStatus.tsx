import type { GlobeState } from '../../types';
import { useSimulation } from '../../context/SimulationContext';
import { getGlobeState } from '../../utils/simulation';

/**
 * Animated rotating Earth globe that changes its glow color based on the
 * current world health score (healthy → green, moderate → amber, poor → red).
 *
 * The rotation is a pure CSS background-position animation — no JS involved.
 * Pauses on hover for accessibility.
 */
export default function WorldStatus() {
  const { state } = useSimulation();
  const score = state.currentScenario?.results.overallScore;
  const globeState: GlobeState = score !== undefined ? getGlobeState(score) : 'moderate';

  return (
    <div className="world-status-container glass-panel">
      <h2>World Status</h2>
      <div
        className={`world-globe ${globeState}`}
        role="img"
        aria-label={`World globe showing ${globeState} health status`}
      />
    </div>
  );
}
