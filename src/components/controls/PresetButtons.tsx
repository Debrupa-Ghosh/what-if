import type { PresetId } from '../../types';
import { useSimulation } from '../../context/SimulationContext';

const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'green',    label: '🌿 Green Future' },
  { id: 'growth',   label: '📈 Rapid Growth' },
  { id: 'crisis',   label: '🔥 Climate Crisis' },
  { id: 'balanced', label: '⚖️ Balanced Future' },
];

/**
 * 2×2 grid of preset scenario buttons.
 * Each click applies preset vars AND immediately runs the simulation.
 */
export default function PresetButtons() {
  const { applyPreset } = useSimulation();

  return (
    <div className="presets-section">
      <h3>Scenarios</h3>
      <div className="preset-buttons">
        {PRESETS.map(({ id, label }) => (
          <button
            key={id}
            className="preset-btn"
            onClick={() => applyPreset(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
