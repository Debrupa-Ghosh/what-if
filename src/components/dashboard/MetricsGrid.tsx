import { useSimulation } from '../../context/SimulationContext';
import {
  ClimateRiskCard,
  BiodiversityCard,
  AirQualityCard,
  WaterQualityCard,
  SustainabilityCard,
} from './MetricCard';

/**
 * Responsive grid of all 5 environmental metric cards.
 * Cards use auto-fit so they reflow naturally from 5-col → 2-col → 1-col.
 */
export default function MetricsGrid() {
  const { state } = useSimulation();
  const results = state.currentScenario?.results ?? null;

  return (
    <section className="metrics-grid">
      <ClimateRiskCard   results={results} />
      <BiodiversityCard  results={results} />
      <AirQualityCard    results={results} />
      <WaterQualityCard  results={results} />
      <SustainabilityCard results={results} />
    </section>
  );
}
