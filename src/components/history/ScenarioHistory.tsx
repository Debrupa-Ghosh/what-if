import { useSimulation } from '../../context/SimulationContext';
import { getBandColor } from '../../utils/simulation';
import type { Scenario } from '../../types';

/**
 * Scrollable list of the last 5 saved simulation runs.
 * Clicking a history item restores its vars and re-runs the simulation.
 */
export default function ScenarioHistory() {
  const { state, restoreScenario, clearHistory } = useSimulation();
  const { history } = state;

  return (
    <section className="history-section glass-panel">
      <div className="history-header">
        <h2>Scenario History</h2>
        <button className="btn-text" onClick={clearHistory}>
          Clear
        </button>
      </div>

      {history.length === 0 ? (
        <p className="history-empty">
          No scenarios yet. Run a simulation to save history.
        </p>
      ) : (
        <ul className="history-list">
          {history.map((item: Scenario) => {
            const time = new Date(item.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            const band = getBandColor(item.results.overallScore);

            return (
              <li
                key={item.timestamp}
                className="history-item"
                onClick={() => restoreScenario(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && restoreScenario(item)}
                aria-label={`Restore scenario from ${time} with score ${item.results.overallScore}`}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      fontWeight: 500,
                    }}
                  >
                    {time}
                  </span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                    Health Index
                  </span>
                </div>

                <div className={`history-badge ${band}`}>
                  {item.results.overallScore}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
