import { useSimulation } from './context/SimulationContext';
import Header from './components/layout/Header';
import ControlPanel from './components/controls/ControlPanel';
import WorldStatus from './components/dashboard/WorldStatus';
import HealthIndex from './components/dashboard/HealthIndex';
import MetricsGrid from './components/dashboard/MetricsGrid';
import ComparisonSection from './components/comparison/ComparisonSection';
import ChartSection from './components/charts/ChartSection';
import ScenarioHistory from './components/history/ScenarioHistory';

/**
 * Root layout component.
 * Mirrors the original HTML structure exactly:
 *   app-container
 *   ├── Header
 *   └── main-layout (grid: sidebar | dashboard)
 *       ├── ControlPanel (aside)
 *       └── dashboard (main)
 *           ├── top-dashboard (WorldStatus + HealthIndex)
 *           ├── MetricsGrid
 *           ├── bottom-dashboard (ComparisonSection? + ChartSection)
 *           └── ScenarioHistory
 */
function AppLayout() {
  const { state } = useSimulation();
  const hasPrevious = state.previousScenario !== null;

  return (
    <div className="app-container">
      <Header />

      <div className="main-layout">
        {/* Sidebar */}
        <ControlPanel />

        {/* Dashboard */}
        <main className="dashboard">

          {/* World Status + Health Index */}
          <section className="top-dashboard">
            <WorldStatus />
            <HealthIndex />
          </section>

          {/* 5 Metric Cards */}
          <MetricsGrid />

          {/* Comparison (only after ≥2 runs) + Charts */}
          <section className="bottom-dashboard">
            {hasPrevious && <ComparisonSection />}
            <ChartSection />
          </section>

          {/* Scenario History */}
          <ScenarioHistory />

        </main>
      </div>
    </div>
  );
}

export default function App() {
  return <AppLayout />;
}
