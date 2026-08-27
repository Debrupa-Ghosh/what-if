import { Play, Dices, RotateCcw } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

/**
 * Primary "Run Simulation" button + secondary "Random" and "Reset" actions.
 */
export default function ActionButtons() {
  const { run, randomize, reset } = useSimulation();

  return (
    <div className="action-buttons">
      <button className="btn-primary" onClick={run}>
        <Play size={16} />
        Run Simulation
      </button>

      <div className="secondary-actions">
        <button className="btn-secondary" onClick={randomize}>
          <Dices size={15} />
          Random
        </button>
        <button className="btn-secondary" onClick={reset}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>
    </div>
  );
}
