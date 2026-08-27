import { Sun, Moon } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

/**
 * App header — title, subtitle, and dark/light theme toggle.
 * Theme state lives in SimulationContext; toggling applies the CSS class to <html>.
 */
export default function Header() {
  const { state, toggleTheme } = useSimulation();
  const isDark = state.theme === 'dark';

  return (
    <header className="app-header glass-panel">
      <div className="header-titles">
        <h1>What If?</h1>
        <p className="subtitle">Change the world. See what happens.</p>
      </div>

      <button
        className="icon-button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}
