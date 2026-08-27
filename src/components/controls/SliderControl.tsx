import type { SimVars } from '../../types';
import { useSimulation } from '../../context/SimulationContext';

interface SliderControlProps {
  /** The SimVars key this slider controls */
  id: keyof SimVars;
  label: string;
  min: number;
  max: number;
  step: number;
  /** Unit suffix shown after the value (e.g. "°C", "%", "B") */
  unit: string;
  /** Optional formatter for the displayed value (e.g. prepend "+" for positive temps) */
  formatValue?: (v: number) => string;
}

/**
 * A single labeled range slider.
 * Reads from and writes to SimulationContext — no local state needed.
 */
export default function SliderControl({
  id,
  label,
  min,
  max,
  step,
  unit,
  formatValue,
}: SliderControlProps) {
  const { state, setVar } = useSimulation();
  const raw = state.vars[id];
  const displayed = formatValue ? formatValue(raw) : String(raw);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = step < 1 ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
    setVar(id, val);
  };

  return (
    <div className="control-group">
      <div className="control-header">
        <label htmlFor={`slider-${id}`}>{label}</label>
        <span className="value-display">
          {displayed}{unit}
        </span>
      </div>
      <input
        type="range"
        id={`slider-${id}`}
        min={min}
        max={max}
        step={step}
        value={raw}
        onChange={handleChange}
      />
    </div>
  );
}
