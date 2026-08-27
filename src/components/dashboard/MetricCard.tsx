import {
  ThermometerSun,
  Leaf,
  Wind,
  Droplets,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SimResults, ColorBand } from '../../types';
import { getBandColor, getMetricText } from '../../utils/simulation';

type MetricTextKey = 'climateRisk' | 'biodiversity' | 'airQuality' | 'waterQuality' | 'sustainability';

interface MetricCardProps {
  label: string;
  Icon: LucideIcon;
  score: number | null;
  /** If true, a lower score is "healthier" (climate risk). Affects color band. */
  invert?: boolean;
  textKey: MetricTextKey;
  description: string;
}

/**
 * A single environmental metric card with:
 * - Colored left-edge accent
 * - Lucide icon + label + numeric score
 * - Animated progress bar
 * - Dynamic description text based on score band
 */
export default function MetricCard({
  label,
  Icon,
  score,
  invert = false,
  textKey,
  description,
}: MetricCardProps) {
  const band: ColorBand = score !== null ? getBandColor(score, invert) : 'amber';
  const dynamicDesc = score !== null ? getMetricText(textKey, score) : description;
  const barWidth = score !== null ? score : 0;

  return (
    <div className={`metric-card ${band}-card glass-panel`}>
      <div className="metric-header">
        <Icon className="metric-icon" size={18} />
        <h3>{label}</h3>
        <span className="metric-score">{score ?? '—'}</span>
      </div>

      <div className="progress-bar-container">
        <div
          className={`progress-bar ${band}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <p className="metric-desc">{dynamicDesc}</p>
    </div>
  );
}

// --------------------------------------------------------------------------
// Pre-wired instances for MetricsGrid — avoids repeating prop boilerplate
// --------------------------------------------------------------------------

interface MetricsProps {
  results: SimResults | null;
}

export function ClimateRiskCard({ results }: MetricsProps) {
  return (
    <MetricCard
      label="Climate Risk"
      Icon={ThermometerSun}
      score={results?.climateRisk ?? null}
      invert
      textKey="climateRisk"
      description="Risk of extreme weather and climate events."
    />
  );
}

export function BiodiversityCard({ results }: MetricsProps) {
  return (
    <MetricCard
      label="Biodiversity"
      Icon={Leaf}
      score={results?.biodiversity ?? null}
      textKey="biodiversity"
      description="Health of global ecosystems and species."
    />
  );
}

export function AirQualityCard({ results }: MetricsProps) {
  return (
    <MetricCard
      label="Air Quality"
      Icon={Wind}
      score={results?.airQuality ?? null}
      textKey="airQuality"
      description="Global atmospheric health and smog levels."
    />
  );
}

export function WaterQualityCard({ results }: MetricsProps) {
  return (
    <MetricCard
      label="Water Quality"
      Icon={Droplets}
      score={results?.waterQuality ?? null}
      textKey="waterQuality"
      description="Ocean health and freshwater availability."
    />
  );
}

export function SustainabilityCard({ results }: MetricsProps) {
  return (
    <MetricCard
      label="Sustainability"
      Icon={Zap}
      score={results?.sustainability ?? null}
      textKey="sustainability"
      description="Reliance on clean vs. polluting energy sources."
    />
  );
}
