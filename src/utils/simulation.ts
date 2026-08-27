// ==========================================================================
// Simulation Logic — Pure Functions
// Ported from vanilla script.js with full TypeScript types.
// No DOM dependencies — all functions take plain data and return plain data.
// ==========================================================================

import type { SimVars, SimResults, ColorBand, GlobeState, PresetId } from '../types';

// --------------------------------------------------------------------------
// Normalisation helpers
// --------------------------------------------------------------------------

function norm(val: number, min: number, max: number): number {
  return (val - min) / (max - min);
}

interface NormalizedVars {
  nTemp: number;
  nForest: number;
  nPop: number;
  nEnergy: number;
  nPollution: number;
  popPressure: number;
}

export function getNormalizedVars(vars: SimVars): NormalizedVars {
  const nTemp = norm(vars.temp, -2, 6);
  const nForest = norm(vars.forest, 10, 70);
  const nPop = norm(vars.pop, 1, 12);
  const nEnergy = norm(vars.energy, 10, 100);
  const nPollution = norm(vars.pollution, 0, 100);

  // Population pressure is non-linear — effect accelerates past ~9B
  const popPressure = vars.pop > 9 ? Math.min(1, nPop + (vars.pop - 9) * 0.15) : nPop;

  return { nTemp, nForest, nPop, nEnergy, nPollution, popPressure };
}

// --------------------------------------------------------------------------
// Individual metric calculators
// --------------------------------------------------------------------------

export function calculateClimateRisk(n: NormalizedVars): number {
  // Higher temperature → more risk (70%), lower forest → more risk (15%), higher pop → risk (15%)
  const risk = n.nTemp * 0.7 + (1 - n.nForest) * 0.15 + n.popPressure * 0.15;
  return Math.max(0, Math.min(100, Math.round(risk * 100)));
}

export function calculateBiodiversity(n: NormalizedVars): number {
  let bio = n.nForest * 0.45 + (1 - n.nPollution) * 0.3 + (1 - n.nTemp) * 0.25;
  bio -= n.popPressure * 0.15; // Population pressure further reduces it
  return Math.max(0, Math.min(100, Math.round(bio * 100)));
}

export function calculateAirQuality(n: NormalizedVars): number {
  const air = n.nForest * 0.4 + n.nEnergy * 0.4 + (1 - n.popPressure) * 0.2;
  return Math.max(0, Math.min(100, Math.round(air * 100)));
}

export function calculateWaterQuality(n: NormalizedVars): number {
  const water = (1 - n.nPollution) * 0.6 + (1 - n.popPressure) * 0.2 + (1 - n.nTemp) * 0.2;
  return Math.max(0, Math.min(100, Math.round(water * 100)));
}

export function calculateSustainability(n: NormalizedVars): number {
  const sust = n.nEnergy * 0.7 + (1 - n.popPressure) * 0.3;
  return Math.max(0, Math.min(100, Math.round(sust * 100)));
}

// --------------------------------------------------------------------------
// Full simulation run
// --------------------------------------------------------------------------

export function runSimulation(vars: SimVars): SimResults {
  const n = getNormalizedVars(vars);

  const climateRisk = calculateClimateRisk(n);
  const biodiversity = calculateBiodiversity(n);
  const airQuality = calculateAirQuality(n);
  const waterQuality = calculateWaterQuality(n);
  const sustainability = calculateSustainability(n);

  // Overall Health Index: invert climate risk so higher = healthier
  const overallScore = Math.round(
    ((100 - climateRisk) + biodiversity + airQuality + waterQuality + sustainability) / 5
  );

  return { climateRisk, biodiversity, airQuality, waterQuality, sustainability, overallScore };
}

// --------------------------------------------------------------------------
// Visual helpers
// --------------------------------------------------------------------------

export function getBandColor(score: number, invert = false): ColorBand {
  const val = invert ? 100 - score : score;
  if (val >= 65) return 'emerald';
  if (val >= 45) return 'amber';
  return 'red';
}

export function getStatusLabel(score: number): string {
  if (score >= 85) return 'Excellent';
  if (score >= 65) return 'Good';
  if (score >= 45) return 'Moderate';
  if (score >= 25) return 'At Risk';
  return 'Critical';
}

export function getGlobeState(score: number): GlobeState {
  if (score >= 65) return 'healthy';
  if (score >= 45) return 'moderate';
  return 'poor';
}

// --------------------------------------------------------------------------
// Metric description texts
// --------------------------------------------------------------------------

type MetricKey = 'climateRisk' | 'biodiversity' | 'airQuality' | 'waterQuality' | 'sustainability';

const METRIC_TEXTS: Record<MetricKey, Record<string, string>> = {
  climateRisk: {
    Excellent: 'Extreme global disruption and severe weather events.',
    Good: 'High probability of severe environmental damage.',
    Moderate: 'Noticeable shifts in climate patterns and weather.',
    'At Risk': 'Manageable risks with localized impacts.',
    Critical: 'Stable climate with minimal extreme weather risks.',
  },
  biodiversity: {
    Excellent: 'Thriving ecosystems and rebounding species populations.',
    Good: 'Stable habitats with healthy biodiversity.',
    Moderate: 'Ecosystems are stressed but functioning.',
    'At Risk': 'Significant habitat loss and species endangerment.',
    Critical: 'Collapsing food webs and mass extinctions.',
  },
  airQuality: {
    Excellent: 'Pure atmosphere with minimal pollutants.',
    Good: 'Generally clean air with localized smog.',
    Moderate: 'Noticeable smog affecting vulnerable populations.',
    'At Risk': 'Widespread respiratory risks and chronic pollution.',
    Critical: 'Toxic atmosphere requiring filtration.',
  },
  waterQuality: {
    Excellent: 'Pristine oceans and abundant freshwater.',
    Good: 'Healthy marine life and stable aquifers.',
    Moderate: 'Stressed water tables and localized dead zones.',
    'At Risk': 'Severe water scarcity and polluted coastlines.',
    Critical: 'Acidified oceans and toxic freshwater sources.',
  },
  sustainability: {
    Excellent: 'Fully circular, clean-energy global economy.',
    Good: 'Strong reliance on renewables and efficient grids.',
    Moderate: 'Mixed energy economy with ongoing resource depletion.',
    'At Risk': 'Heavy reliance on fossil fuels and extractive industries.',
    Critical: 'Unsustainable extraction leading to imminent collapse.',
  },
};

export function getMetricText(metricKey: MetricKey, score: number): string {
  // For climateRisk: score is raw risk (0–100), so we invert for the band label
  const bandScore = metricKey === 'climateRisk' ? 100 - score : score;
  const band = getStatusLabel(bandScore);
  return METRIC_TEXTS[metricKey][band] ?? 'Data unavailable.';
}

// --------------------------------------------------------------------------
// Scenario summary generator
// --------------------------------------------------------------------------

export function generateSummary(results: SimResults): string {
  const metrics = [
    { name: 'climate control', score: 100 - results.climateRisk },
    { name: 'biodiversity', score: results.biodiversity },
    { name: 'air quality', score: results.airQuality },
    { name: 'water quality', score: results.waterQuality },
    { name: 'energy sustainability', score: results.sustainability },
  ].sort((a, b) => a.score - b.score);

  const weakest = metrics[0].name;
  const strongest = metrics[metrics.length - 1].name;
  const s = results.overallScore;

  if (s >= 80) return `Your scenario envisions an incredibly resilient world. By prioritizing ${strongest}, the planet maintains excellent health, overcoming minor challenges in ${weakest}.`;
  if (s >= 60) return `This future represents a balanced compromise. While ${strongest} is managed well, urgent improvements are needed in ${weakest} to ensure long-term stability.`;
  if (s >= 40) return `Your scenario produces a moderate environmental risk. While ${strongest} provides a buffer, failing to address ${weakest} could trigger cascading ecological failures.`;
  if (s >= 20) return `This is a highly dangerous trajectory. Severe negligence in ${weakest} threatens global collapse, overshadowing any small victories in ${strongest}.`;
  return `A catastrophic projection. Complete breakdown of ${weakest} and systemic failures globally will render the planet largely uninhabitable.`;
}

// --------------------------------------------------------------------------
// Preset scenarios
// --------------------------------------------------------------------------

export const PRESETS: Record<PresetId, SimVars> = {
  green:    { temp: 0.5, forest: 65, pop: 8.5,  energy: 90, pollution: 10 },
  growth:   { temp: 2.5, forest: 25, pop: 11.5, energy: 45, pollution: 60 },
  crisis:   { temp: 4.5, forest: 15, pop: 10.0, energy: 20, pollution: 85 },
  balanced: { temp: 1.5, forest: 40, pop: 9.0,  energy: 60, pollution: 25 },
};

export const DEFAULT_VARS: SimVars = {
  temp: 1.5,
  forest: 35,
  pop: 8.0,
  energy: 35,
  pollution: 30,
};

// --------------------------------------------------------------------------
// Random scenario generator
// --------------------------------------------------------------------------

export function generateRandomVars(): SimVars {
  const bucket = Math.floor(Math.random() * 3); // 0: optimistic, 1: pessimistic, 2: mixed
  const r = (min: number, max: number, outMin: number, outMax: number): number => {
    if (Math.random() < 0.15) return Math.random() * (outMax - outMin) + outMin;
    return Math.random() * (max - min) + min;
  };

  if (bucket === 0) {
    return {
      temp: parseFloat(r(-1, 2, -2, 6).toFixed(1)),
      forest: Math.floor(r(40, 70, 10, 70)),
      pop: parseFloat(r(4, 9, 1, 12).toFixed(1)),
      energy: Math.floor(r(60, 100, 10, 100)),
      pollution: Math.floor(r(0, 30, 0, 100)),
    };
  } else if (bucket === 1) {
    return {
      temp: parseFloat(r(3, 6, -2, 6).toFixed(1)),
      forest: Math.floor(r(10, 30, 10, 70)),
      pop: parseFloat(r(9, 12, 1, 12).toFixed(1)),
      energy: Math.floor(r(10, 40, 10, 100)),
      pollution: Math.floor(r(60, 100, 0, 100)),
    };
  } else {
    return {
      temp: parseFloat(r(1, 4, -2, 6).toFixed(1)),
      forest: Math.floor(r(25, 55, 10, 70)),
      pop: parseFloat(r(7, 10, 1, 12).toFixed(1)),
      energy: Math.floor(r(30, 70, 10, 100)),
      pollution: Math.floor(r(25, 75, 0, 100)),
    };
  }
}
