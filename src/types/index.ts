// ==========================================================================
// Shared TypeScript types for What If? Interactive World Simulator
// ==========================================================================

/** The five adjustable world variables controlled by the sliders */
export interface SimVars {
  temp: number;       // Global Temperature (°C), range: -2 to 6
  forest: number;     // Forest Coverage (%), range: 10 to 70
  pop: number;        // Global Population (Billions), range: 1 to 12
  energy: number;     // Renewable Energy (%), range: 10 to 100
  pollution: number;  // Ocean Pollution (%), range: 0 to 100
}

/** Computed simulation output scores (all 0–100) */
export interface SimResults {
  climateRisk: number;    // Higher = more dangerous (inverted for health score)
  biodiversity: number;   // Higher = better
  airQuality: number;     // Higher = better
  waterQuality: number;   // Higher = better
  sustainability: number; // Higher = better
  overallScore: number;   // Overall Health Index (0–100, higher = better)
}

/** A saved simulation run combining inputs, outputs, and timestamp */
export interface Scenario {
  vars: SimVars;
  results: SimResults;
  timestamp: number;
}

/** Color band for score-based visual encoding */
export type ColorBand = 'emerald' | 'amber' | 'red';

/** CSS class applied to the world globe based on health score */
export type GlobeState = 'healthy' | 'moderate' | 'poor';

/** App theme */
export type Theme = 'dark' | 'light';

/** Metadata for a single slider control */
export interface SliderConfig {
  id: keyof SimVars;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  formatValue: (v: number) => string;
}

/** Metadata for a single metric display card */
export interface MetricConfig {
  id: string;
  label: string;
  icon: string; // lucide icon name
  description: string;
  valueKey: keyof SimResults;
  invert: boolean; // true if lower raw value is "healthier" (e.g. climateRisk)
  textKey: 'climateRisk' | 'biodiversity' | 'airQuality' | 'waterQuality' | 'sustainability';
}

/** Preset scenario IDs */
export type PresetId = 'green' | 'growth' | 'crisis' | 'balanced';
