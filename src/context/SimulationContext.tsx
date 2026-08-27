// ==========================================================================
// SimulationContext — Global state via React Context + useReducer
// Single source of truth for sliders, scenario runs, history, and theme.
// ==========================================================================

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { SimVars, SimResults, Scenario, Theme, PresetId } from '../types';
import {
  runSimulation,
  generateRandomVars,
  PRESETS,
  DEFAULT_VARS,
} from '../utils/simulation';

// --------------------------------------------------------------------------
// State shape
// --------------------------------------------------------------------------

interface SimulationState {
  vars: SimVars;
  currentScenario: Scenario | null;
  previousScenario: Scenario | null;
  history: Scenario[];
  theme: Theme;
}

// --------------------------------------------------------------------------
// Actions
// --------------------------------------------------------------------------

type Action =
  | { type: 'SET_VAR'; key: keyof SimVars; value: number }
  | { type: 'SET_VARS'; vars: SimVars }
  | { type: 'RUN_SIMULATION' }
  | { type: 'RESTORE_SCENARIO'; scenario: Scenario }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'TOGGLE_THEME' };

// --------------------------------------------------------------------------
// Reducer
// --------------------------------------------------------------------------

const MAX_HISTORY = 5;

function reducer(state: SimulationState, action: Action): SimulationState {
  switch (action.type) {
    case 'SET_VAR':
      return { ...state, vars: { ...state.vars, [action.key]: action.value } };

    case 'SET_VARS':
      return { ...state, vars: action.vars };

    case 'RUN_SIMULATION': {
      const results: SimResults = runSimulation(state.vars);
      const newScenario: Scenario = {
        vars: state.vars,
        results,
        timestamp: Date.now(),
      };
      const newHistory = [newScenario, ...state.history].slice(0, MAX_HISTORY);
      return {
        ...state,
        previousScenario: state.currentScenario,
        currentScenario: newScenario,
        history: newHistory,
      };
    }

    case 'RESTORE_SCENARIO':
      return { ...state, vars: action.scenario.vars };

    case 'CLEAR_HISTORY':
      return { ...state, history: [], previousScenario: null };

    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };

    default:
      return state;
  }
}

// --------------------------------------------------------------------------
// Initial state (read localStorage for theme + history)
// --------------------------------------------------------------------------

function getInitialState(): SimulationState {
  const savedTheme = (localStorage.getItem('whatif-theme') as Theme | null) ?? 'dark';
  const savedHistory: Scenario[] = JSON.parse(
    localStorage.getItem('whatif-history') ?? '[]'
  );
  return {
    vars: DEFAULT_VARS,
    currentScenario: null,
    previousScenario: null,
    history: savedHistory,
    theme: savedTheme,
  };
}

// --------------------------------------------------------------------------
// Context
// --------------------------------------------------------------------------

interface SimulationContextValue {
  state: SimulationState;
  setVar: (key: keyof SimVars, value: number) => void;
  applyPreset: (id: PresetId) => void;
  randomize: () => void;
  reset: () => void;
  run: () => void;
  restoreScenario: (scenario: Scenario) => void;
  clearHistory: () => void;
  toggleTheme: () => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

// --------------------------------------------------------------------------
// Provider
// --------------------------------------------------------------------------

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);

  // Sync theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theme-dark', state.theme === 'dark');
    root.classList.toggle('theme-light', state.theme === 'light');
    localStorage.setItem('whatif-theme', state.theme);
  }, [state.theme]);

  // Sync history to localStorage
  useEffect(() => {
    localStorage.setItem('whatif-history', JSON.stringify(state.history));
  }, [state.history]);

  const setVar = useCallback((key: keyof SimVars, value: number) =>
    dispatch({ type: 'SET_VAR', key, value }), []);

  const applyPreset = useCallback((id: PresetId) => {
    dispatch({ type: 'SET_VARS', vars: PRESETS[id] });
    dispatch({ type: 'RUN_SIMULATION' });
  }, []);

  const randomize = useCallback(() => {
    dispatch({ type: 'SET_VARS', vars: generateRandomVars() });
    dispatch({ type: 'RUN_SIMULATION' });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'SET_VARS', vars: DEFAULT_VARS });
    dispatch({ type: 'CLEAR_HISTORY' });
    dispatch({ type: 'RUN_SIMULATION' });
  }, []);

  const run = useCallback(() => dispatch({ type: 'RUN_SIMULATION' }), []);

  const restoreScenario = useCallback((scenario: Scenario) => {
    dispatch({ type: 'RESTORE_SCENARIO', scenario });
    dispatch({ type: 'RUN_SIMULATION' });
  }, []);

  const clearHistory = useCallback(() => dispatch({ type: 'CLEAR_HISTORY' }), []);

  const toggleTheme = useCallback(() => dispatch({ type: 'TOGGLE_THEME' }), []);

  return (
    <SimulationContext.Provider
      value={{ state, setVar, applyPreset, randomize, reset, run, restoreScenario, clearHistory, toggleTheme }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

// --------------------------------------------------------------------------
// Custom hook
// --------------------------------------------------------------------------

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within <SimulationProvider>');
  return ctx;
}
