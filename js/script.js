/**
 * What If? — Interactive World Simulator
 * Vanilla JavaScript · Bootstrap 5 · Chart.js
 */

'use strict';

// ─── DOM References ──────────────────────────────────────────────────────────

const themeToggleBtn   = document.getElementById('theme-toggle');
const sliderTemp       = document.getElementById('slider-temp');
const sliderForest     = document.getElementById('slider-forest');
const sliderPop        = document.getElementById('slider-pop');
const sliderEnergy     = document.getElementById('slider-energy');
const sliderPollution  = document.getElementById('slider-pollution');

const valTemp          = document.getElementById('val-temp');
const valForest        = document.getElementById('val-forest');
const valPop           = document.getElementById('val-pop');
const valEnergy        = document.getElementById('val-energy');
const valPollution     = document.getElementById('val-pollution');

const btnRun           = document.getElementById('btn-run');
const btnReset         = document.getElementById('btn-reset');
const btnRandom        = document.getElementById('btn-random');
const btnClearHistory  = document.getElementById('btn-clear-history');

// ─── App State ───────────────────────────────────────────────────────────────

let currentScenario  = null;
let previousScenario = null;
let chartRadar       = null;
let chartBar         = null;

const THEME_COLORS = {
  emerald: '#10B981',
  amber:   '#F59E0B',
  red:     '#EF4444',
};

// ─── Bootstrap Icons delta map ───────────────────────────────────────────────

const DELTA_ICON = {
  positive: 'bi-graph-up-arrow',
  negative: 'bi-graph-down-arrow',
  neutral:  'bi-dash',
};

// ─── Initialise ──────────────────────────────────────────────────────────────

function initializeApp() {
  // 1. Restore saved theme
  const savedTheme = localStorage.getItem('whatif-theme') || 'dark';
  setTheme(savedTheme);

  // 2. Slider listeners
  const sliders = [
    { input: sliderTemp,      display: valTemp,      format: v => Number(v) > 0 ? `+${parseFloat(v).toFixed(1)}` : parseFloat(v).toFixed(1) },
    { input: sliderForest,    display: valForest,    format: v => v },
    { input: sliderPop,       display: valPop,       format: v => parseFloat(v).toFixed(1) },
    { input: sliderEnergy,    display: valEnergy,    format: v => v },
    { input: sliderPollution, display: valPollution, format: v => v },
  ];

  sliders.forEach(({ input, display, format }) => {
    input.addEventListener('input', e => { display.textContent = format(e.target.value); });
  });

  updateAllSliderDisplays();

  // 3. Button listeners
  themeToggleBtn.addEventListener('click', toggleTheme);
  btnRun.addEventListener('click', runSimulation);
  btnReset.addEventListener('click', resetSimulation);
  btnRandom.addEventListener('click', randomScenario);
  btnClearHistory.addEventListener('click', clearHistory);

  // 4. Preset buttons
  document.getElementById('btn-preset-green').addEventListener('click',    () => loadPreset('green'));
  document.getElementById('btn-preset-growth').addEventListener('click',   () => loadPreset('growth'));
  document.getElementById('btn-preset-crisis').addEventListener('click',   () => loadPreset('crisis'));
  document.getElementById('btn-preset-balanced').addEventListener('click', () => loadPreset('balanced'));

  // 5. Load history from localStorage
  loadHistory();

  // 6. Run default state once so KPI bars show correctly
  runSimulation();
}

// ─── Theme ───────────────────────────────────────────────────────────────────

function setTheme(theme) {
  document.documentElement.classList.remove('theme-dark', 'theme-light');
  document.documentElement.classList.add(`theme-${theme}`);
  localStorage.setItem('whatif-theme', theme);
  if (currentScenario) updateCharts(currentScenario.results, currentScenario.vars);
}

function toggleTheme() {
  const current = document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light';
  setTheme(current === 'dark' ? 'light' : 'dark');
}

// ─── Slider display helpers ───────────────────────────────────────────────────

function updateAllSliderDisplays() {
  valTemp.textContent      = sliderTemp.value > 0 ? `+${parseFloat(sliderTemp.value).toFixed(1)}` : parseFloat(sliderTemp.value).toFixed(1);
  valForest.textContent    = sliderForest.value;
  valPop.textContent       = parseFloat(sliderPop.value).toFixed(1);
  valEnergy.textContent    = sliderEnergy.value;
  valPollution.textContent = sliderPollution.value;
}

// ─── Simulation Logic ─────────────────────────────────────────────────────────

function norm(val, min, max) { return (val - min) / (max - min); }

function getNormalizedVars(vars) {
  const nTemp      = norm(vars.temp, -2, 6);
  const nForest    = norm(vars.forest, 10, 70);
  const nPop       = norm(vars.pop, 1, 12);
  const nEnergy    = norm(vars.energy, 10, 100);
  const nPollution = norm(vars.pollution, 0, 100);
  const popPressure = vars.pop > 9 ? Math.min(1, nPop + (vars.pop - 9) * 0.15) : nPop;
  return { nTemp, nForest, nPop, nEnergy, nPollution, popPressure };
}

function calculateClimateRisk(n)    { return clamp(Math.round((n.nTemp * 0.7 + (1 - n.nForest) * 0.15 + n.popPressure * 0.15) * 100)); }
function calculateBiodiversity(n)   { return clamp(Math.round((n.nForest * 0.45 + (1 - n.nPollution) * 0.3 + (1 - n.nTemp) * 0.25 - n.popPressure * 0.15) * 100)); }
function calculateAirQuality(n)     { return clamp(Math.round((n.nForest * 0.4 + n.nEnergy * 0.4 + (1 - n.popPressure) * 0.2) * 100)); }
function calculateWaterQuality(n)   { return clamp(Math.round(((1 - n.nPollution) * 0.6 + (1 - n.popPressure) * 0.2 + (1 - n.nTemp) * 0.2) * 100)); }
function calculateSustainability(n) { return clamp(Math.round((n.nEnergy * 0.7 + (1 - n.popPressure) * 0.3) * 100)); }
function clamp(v) { return Math.max(0, Math.min(100, v)); }

function runSimulation() {
  const vars = {
    temp:      parseFloat(sliderTemp.value),
    forest:    parseInt(sliderForest.value),
    pop:       parseFloat(sliderPop.value),
    energy:    parseInt(sliderEnergy.value),
    pollution: parseInt(sliderPollution.value),
  };

  const n            = getNormalizedVars(vars);
  const climateRisk  = calculateClimateRisk(n);
  const biodiversity = calculateBiodiversity(n);
  const airQuality   = calculateAirQuality(n);
  const waterQuality = calculateWaterQuality(n);
  const sustainability = calculateSustainability(n);
  const overallScore = Math.round(((100 - climateRisk) + biodiversity + airQuality + waterQuality + sustainability) / 5);

  const results = { climateRisk, biodiversity, airQuality, waterQuality, sustainability, overallScore };

  if (currentScenario) previousScenario = currentScenario;
  currentScenario = { vars, results, timestamp: Date.now() };

  updateDashboard(results);
  updateCharts(results, vars);
  generateSummary(results);
  saveScenario(currentScenario);
}

// ─── Dashboard Updates ────────────────────────────────────────────────────────

function getBandColor(score, invert = false) {
  const v = invert ? 100 - score : score;
  if (v >= 65) return 'emerald';
  if (v >= 45) return 'amber';
  return 'red';
}

function getStatusLabel(score) {
  if (score >= 85) return 'Excellent';
  if (score >= 65) return 'Good';
  if (score >= 45) return 'Moderate';
  if (score >= 25) return 'At Risk';
  return 'Critical';
}

function getGlobeState(score) {
  if (score >= 65) return 'healthy';
  if (score >= 45) return 'moderate';
  return 'poor';
}

const METRIC_TEXTS = {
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

function getMetricText(key, score) {
  const band = getStatusLabel(key === 'climateRisk' ? 100 - score : score);
  return METRIC_TEXTS[key][band] || 'Data unavailable.';
}

function updateDashboard(results) {
  // Overall score & globe
  const { overallScore } = results;
  const band   = getBandColor(overallScore);
  const status = getStatusLabel(overallScore);

  const scoreEl   = document.querySelector('#main-score .score-value');
  const scoreRing = document.getElementById('main-score');
  const statusEl  = document.getElementById('main-status');
  const globeEl   = document.getElementById('world-globe');

  scoreEl.textContent    = `${overallScore}/100`;
  scoreRing.className    = `circular-score ${band}`;
  statusEl.className     = `status-label ${band}-text`;
  statusEl.textContent   = status;
  globeEl.className      = `world-globe ${getGlobeState(overallScore)}`;

  // Metric cards
  const metrics = [
    { id: 'climate', value: results.climateRisk,    invert: true,  textKey: 'climateRisk' },
    { id: 'bio',     value: results.biodiversity,   invert: false, textKey: 'biodiversity' },
    { id: 'air',     value: results.airQuality,     invert: false, textKey: 'airQuality' },
    { id: 'water',   value: results.waterQuality,   invert: false, textKey: 'waterQuality' },
    { id: 'energy',  value: results.sustainability, invert: false, textKey: 'sustainability' },
  ];

  metrics.forEach(m => {
    const color = getBandColor(m.value, m.invert);

    document.getElementById(`score-${m.id}`).textContent = m.value;
    document.getElementById(`desc-${m.id}`).textContent  = getMetricText(m.textKey, m.value);

    const bar  = document.getElementById(`bar-${m.id}`);
    bar.style.width  = `${m.value}%`;
    bar.className    = `progress-bar ${color}`;

    document.getElementById(`card-${m.id}`).className = `metric-card ${color}-card glass-panel`;
  });

  // Comparison section
  const compareEl = document.getElementById('comparison-section');
  if (previousScenario) {
    compareEl.style.display = 'flex';
    const prev = previousScenario.results.overallScore;
    const curr = overallScore;
    const diff = curr - prev;

    document.getElementById('prev-score').textContent  = prev;
    document.getElementById('curr-score').textContent  = curr;
    document.getElementById('delta-value').textContent = Math.abs(diff);

    const deltaEl   = document.getElementById('score-delta');
    const iconEl    = document.getElementById('delta-icon');

    // Remove old icon classes
    iconEl.className = 'bi';

    if (diff > 0) {
      deltaEl.className = 'delta-indicator positive';
      iconEl.classList.add('bi-graph-up-arrow');
    } else if (diff < 0) {
      deltaEl.className = 'delta-indicator negative';
      iconEl.classList.add('bi-graph-down-arrow');
    } else {
      deltaEl.className = 'delta-indicator neutral';
      iconEl.classList.add('bi-dash');
    }
  } else {
    compareEl.style.display = 'none';
  }
}

// ─── Scenario Summary ─────────────────────────────────────────────────────────

function generateSummary(results) {
  const metrics = [
    { name: 'climate control',    score: 100 - results.climateRisk },
    { name: 'biodiversity',        score: results.biodiversity },
    { name: 'air quality',         score: results.airQuality },
    { name: 'water quality',       score: results.waterQuality },
    { name: 'energy sustainability', score: results.sustainability },
  ].sort((a, b) => a.score - b.score);

  const weakest  = metrics[0].name;
  const strongest = metrics[metrics.length - 1].name;
  const s = results.overallScore;

  let msg = '';
  if      (s >= 80) msg = `Your scenario envisions an incredibly resilient world. By prioritizing ${strongest}, the planet maintains excellent health, overcoming minor challenges in ${weakest}.`;
  else if (s >= 60) msg = `This future represents a balanced compromise. While ${strongest} is managed well, urgent improvements are needed in ${weakest} to ensure long-term stability.`;
  else if (s >= 40) msg = `Your scenario produces a moderate environmental risk. While ${strongest} provides a buffer, failing to address ${weakest} could trigger cascading ecological failures.`;
  else if (s >= 20) msg = `This is a highly dangerous trajectory. Severe negligence in ${weakest} threatens global collapse, overshadowing any small victories in ${strongest}.`;
  else              msg = `A catastrophic projection. Complete breakdown of ${weakest} and systemic failures globally will render the planet largely uninhabitable.`;

  document.getElementById('scenario-summary').textContent = msg;
}

// ─── Charts ───────────────────────────────────────────────────────────────────

function getChartTheme() {
  const dark = document.documentElement.classList.contains('theme-dark');
  return {
    grid: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    text: dark ? '#94A3B8' : '#475569',
  };
}

function updateCharts(results, vars) {
  const { grid, text } = getChartTheme();

  // ── Radar Chart ──
  const ctxRadar  = document.getElementById('chart-radar').getContext('2d');
  const radarData = {
    labels: ['Climate Stability', 'Biodiversity', 'Air Quality', 'Water Quality'],
    datasets: [{
      label: 'Score',
      data: [100 - results.climateRisk, results.biodiversity, results.airQuality, results.waterQuality],
      backgroundColor: 'rgba(16,185,129,0.25)',
      borderColor: THEME_COLORS.emerald,
      pointBackgroundColor: THEME_COLORS.emerald,
      pointBorderColor: '#fff',
      pointBorderWidth: 1,
      pointRadius: 3,
      borderWidth: 2,
      fill: true,
    }],
  };
  const radarOpts = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0, max: 100,
        angleLines: { color: grid, lineWidth: 1 },
        grid: { color: grid, lineWidth: 1 },
        pointLabels: { color: text, font: { family: 'Inter', size: 11, weight: 600 } },
        ticks: { display: false },
      },
    },
    plugins: { legend: { display: false } },
  };

  if (chartRadar) {
    chartRadar.data    = radarData;
    chartRadar.options = radarOpts;
    chartRadar.update();
  } else {
    document.getElementById('ph-radar').style.display = 'none';
    document.getElementById('chart-radar').style.display = 'block';
    chartRadar = new Chart(ctxRadar, { type: 'radar', data: radarData, options: radarOpts });
  }

  // ── Bar Chart (Pressure Drivers) ──
  const n = getNormalizedVars(vars);
  const ctxBar  = document.getElementById('chart-bar').getContext('2d');
  const barData = {
    labels: ['Temp Stress', 'Deforest', 'Pop. Press', 'Fossil Fuels', 'Pollution'],
    datasets: [{
      label: 'Pressure Level (%)',
      data: [
        Math.round(n.nTemp * 100),
        Math.round((1 - n.nForest) * 100),
        Math.round(n.popPressure * 100),
        Math.round((1 - n.nEnergy) * 100),
        Math.round(n.nPollution * 100),
      ],
      backgroundColor: [THEME_COLORS.red, THEME_COLORS.amber, THEME_COLORS.amber, THEME_COLORS.red, THEME_COLORS.red],
      borderRadius: 6,
      borderSkipped: false,
    }],
  };
  const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true, max: 100,
        grid: { color: grid },
        ticks: { color: text, font: { family: 'Inter' } },
        border: { display: false },
      },
      x: {
        grid: { display: false },
        ticks: { color: text, font: { family: 'Inter', size: 10, weight: 500 } },
        border: { display: false },
      },
    },
    plugins: { legend: { display: false }, tooltip: { cornerRadius: 8 } },
  };

  if (chartBar) {
    chartBar.data    = barData;
    chartBar.options = barOpts;
    chartBar.update();
  } else {
    document.getElementById('ph-bar').style.display = 'none';
    document.getElementById('chart-bar').style.display = 'block';
    chartBar = new Chart(ctxBar, { type: 'bar', data: barData, options: barOpts });
  }
}

// ─── History ──────────────────────────────────────────────────────────────────

function saveScenario(scenario) {
  let history = JSON.parse(localStorage.getItem('whatif-history') || '[]');
  history.unshift(scenario);
  if (history.length > 5) history = history.slice(0, 5);
  localStorage.setItem('whatif-history', JSON.stringify(history));
  renderHistory(history);
}

function loadHistory() {
  renderHistory(JSON.parse(localStorage.getItem('whatif-history') || '[]'));
}

function renderHistory(history) {
  const list = document.getElementById('history-list');
  list.innerHTML = '';

  if (history.length === 0) {
    list.innerHTML = '<li class="history-empty">No scenarios yet. Run a simulation to save history.</li>';
    return;
  }

  history.forEach(item => {
    const time  = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const band  = getBandColor(item.results.overallScore);

    const li = document.createElement('li');
    li.className = 'history-item';
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    li.innerHTML = `
      <div style="display:flex;flex-direction:column;">
        <span style="font-size:.75rem;color:var(--text-secondary);font-weight:500;">${time}</span>
        <span style="font-size:.875rem;font-weight:600;">Health Index</span>
      </div>
      <div class="history-badge ${band}">${item.results.overallScore}</div>
    `;

    li.addEventListener('click', () => {
      sliderTemp.value      = item.vars.temp;
      sliderForest.value    = item.vars.forest;
      sliderPop.value       = item.vars.pop;
      sliderEnergy.value    = item.vars.energy;
      sliderPollution.value = item.vars.pollution;
      updateAllSliderDisplays();
      runSimulation();
    });

    li.addEventListener('keydown', e => { if (e.key === 'Enter') li.click(); });
    list.appendChild(li);
  });
}

function clearHistory() {
  localStorage.removeItem('whatif-history');
  previousScenario = null;
  renderHistory([]);
  document.getElementById('comparison-section').style.display = 'none';
}

// ─── Presets ──────────────────────────────────────────────────────────────────

const PRESETS = {
  green:    { temp: 0.5, forest: 65, pop: 8.5,  energy: 90, pollution: 10 },
  growth:   { temp: 2.5, forest: 25, pop: 11.5, energy: 45, pollution: 60 },
  crisis:   { temp: 4.5, forest: 15, pop: 10.0, energy: 20, pollution: 85 },
  balanced: { temp: 1.5, forest: 40, pop: 9.0,  energy: 60, pollution: 25 },
};

function loadPreset(id) {
  const p = PRESETS[id];
  sliderTemp.value      = p.temp;
  sliderForest.value    = p.forest;
  sliderPop.value       = p.pop;
  sliderEnergy.value    = p.energy;
  sliderPollution.value = p.pollution;
  updateAllSliderDisplays();
  runSimulation();
}

// ─── Reset ────────────────────────────────────────────────────────────────────

function resetSimulation() {
  loadPreset('balanced');
  previousScenario = null;
  clearHistory();
}

// ─── Random ───────────────────────────────────────────────────────────────────

function randomScenario() {
  const bucket = Math.floor(Math.random() * 3);
  const r = (min, max, outMin, outMax) =>
    Math.random() < 0.15 ? Math.random() * (outMax - outMin) + outMin : Math.random() * (max - min) + min;

  if (bucket === 0) {
    sliderTemp.value      = r(-1, 2, -2, 6).toFixed(1);
    sliderForest.value    = Math.floor(r(40, 70, 10, 70));
    sliderPop.value       = r(4, 9, 1, 12).toFixed(1);
    sliderEnergy.value    = Math.floor(r(60, 100, 10, 100));
    sliderPollution.value = Math.floor(r(0, 30, 0, 100));
  } else if (bucket === 1) {
    sliderTemp.value      = r(3, 6, -2, 6).toFixed(1);
    sliderForest.value    = Math.floor(r(10, 30, 10, 70));
    sliderPop.value       = r(9, 12, 1, 12).toFixed(1);
    sliderEnergy.value    = Math.floor(r(10, 40, 10, 100));
    sliderPollution.value = Math.floor(r(60, 100, 0, 100));
  } else {
    sliderTemp.value      = r(1, 4, -2, 6).toFixed(1);
    sliderForest.value    = Math.floor(r(25, 55, 10, 70));
    sliderPop.value       = r(7, 10, 1, 12).toFixed(1);
    sliderEnergy.value    = Math.floor(r(30, 70, 10, 100));
    sliderPollution.value = Math.floor(r(25, 75, 0, 100));
  }

  updateAllSliderDisplays();
  runSimulation();
}

// ─── Boot ─────────────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', initializeApp);
