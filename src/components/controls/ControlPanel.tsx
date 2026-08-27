import { SlidersHorizontal } from 'lucide-react';
import SliderControl from './SliderControl';
import PresetButtons from './PresetButtons';
import ActionButtons from './ActionButtons';

/**
 * The left sidebar — contains all world-variable sliders, presets, and action buttons.
 * Sticky on desktop, collapses to top on tablet/mobile via CSS.
 */
export default function ControlPanel() {
  return (
    <aside className="control-panel glass-panel">
      {/* Panel header */}
      <div className="panel-header">
        <h2>World Variables</h2>
        <SlidersHorizontal size={18} />
      </div>

      {/* Sliders */}
      <div className="controls-container">
        <SliderControl
          id="temp"
          label="Global Temperature"
          min={-2}
          max={6}
          step={0.1}
          unit="°C"
          formatValue={(v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))}
        />
        <SliderControl
          id="forest"
          label="Forest Coverage"
          min={10}
          max={70}
          step={1}
          unit="%"
        />
        <SliderControl
          id="pop"
          label="Global Population"
          min={1}
          max={12}
          step={0.1}
          unit="B"
          formatValue={(v) => v.toFixed(1)}
        />
        <SliderControl
          id="energy"
          label="Renewable Energy"
          min={10}
          max={100}
          step={1}
          unit="%"
        />
        <SliderControl
          id="pollution"
          label="Ocean Pollution"
          min={0}
          max={100}
          step={1}
          unit="%"
        />
      </div>

      <PresetButtons />
      <ActionButtons />
    </aside>
  );
}
