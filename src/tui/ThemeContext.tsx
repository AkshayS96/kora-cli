import React, { createContext, useContext, useState, useEffect } from 'react';
import { setUserTheme } from '../config/user.js';

// ─── Theme Interface ──────────────────────────────────────────────────────────

export interface Theme {
  name: string;
  isDim: boolean; // Controls whether dimColor is used for structural/secondary elements
  colors: {
    // Status
    backlog: string;
    todo: string;
    inProgress: string;
    blocked: string;
    review: string;
    done: string;
    cancelled: string;

    // Actor types
    agent: string;
    human: string;
    ci: string;
    unassigned: string;

    // Priority accents
    critical: string;
    high: string;
    medium: string;
    low: string;

    // Surface
    text: string;
    textDim: string;
    border: string;
    borderActive: string;
    accent: string;
    warning: string;
    success: string;
  };
  icons: {
    agent: string;
    human: string;
    ci: string;
    unknown: string;

    comment: string;
    statusChange: string;
    handoff: string;
    system: string;
    blocked: string;
    done: string;
    inProgress: string;
    new: string;
    search: string;
    help: string;
  };
  statusLabels: Record<string, string>;
  priorityBorderColors: Record<string, string>;
  
  // Helpers
  actorColor: (type: 'human' | 'agent' | 'ci' | 'unassigned') => string;
  statusColor: (status: string) => string;
}

const noColor = !!process.env['NO_COLOR'];

// ─── Shared Base ──────────────────────────────────────────────────────────────

const baseIcons = {
  agent:    noColor ? '[A]' : '⬡',
  human:    noColor ? '[H]' : '◉',
  ci:       noColor ? '[C]' : '⚙',
  unknown:  noColor ? '[?]' : '○',

  comment:  '💬',
  statusChange: '🔄',
  handoff:  '🤝',
  system:   '⚡',
  blocked:  '⛔',
  done:     '✅',
  inProgress: '⟳',
  new:      '✦',
  search:   '🔍',
  help:     '?',
};

const baseStatusLabels = {
  backlog:      'BACKLOG',
  todo:         'TODO',
  'in-progress':'IN-PROG',
  blocked:      'BLOCKED',
  review:       'REVIEW',
  done:         'DONE',
  cancelled:    'CANCLD',
};

// ─── Themes ───────────────────────────────────────────────────────────────────

export const defaultTheme: Theme = {
  name: 'default',
  isDim: !noColor, // true usually
  colors: {
    backlog:    noColor ? 'white' : 'gray',
    todo:       noColor ? 'white' : 'cyan',
    inProgress: noColor ? 'white' : 'yellow',
    blocked:    noColor ? 'white' : 'red',
    review:     noColor ? 'white' : 'magenta',
    done:       noColor ? 'white' : 'green',
    cancelled:  noColor ? 'white' : 'gray',

    agent:      noColor ? 'white' : 'yellow',
    human:      noColor ? 'white' : 'blue',
    ci:         noColor ? 'white' : 'gray',
    unassigned: noColor ? 'white' : 'gray',

    critical: noColor ? 'white' : 'red',
    high:     noColor ? 'white' : 'yellow',
    medium:   noColor ? 'white' : 'cyan',
    low:      noColor ? 'white' : 'gray',

    text:       noColor ? 'white' : 'white',
    textDim:    noColor ? 'gray'  : 'gray',
    border:     noColor ? 'gray'  : 'gray',
    borderActive: noColor ? 'white' : 'cyan',
    accent:     noColor ? 'white' : 'cyan',
    warning:    noColor ? 'white' : 'yellow',
    success:    noColor ? 'white' : 'green',
  },
  icons: baseIcons,
  statusLabels: baseStatusLabels,
  priorityBorderColors: { critical: 'red', high: 'yellow', medium: 'blue', low: 'gray' },
  actorColor: function(type) {
    return { agent: 'yellow', human: 'blue', ci: 'gray', unassigned: 'gray' }[type] ?? 'white';
  },
  statusColor: function(status) {
    return {
      backlog: 'gray', todo: 'cyan', 'in-progress': 'yellow',
      blocked: 'red', review: 'magenta', done: 'green', cancelled: 'gray',
    }[status] ?? 'white';
  }
};

export const brightTheme: Theme = {
  ...defaultTheme,
  name: 'bright',
  isDim: false, // NO dimming
  colors: {
    ...defaultTheme.colors,
    backlog:    noColor ? 'white' : 'white',
    todo:       noColor ? 'white' : 'cyanBright',
    inProgress: noColor ? 'white' : 'yellowBright',
    blocked:    noColor ? 'white' : 'redBright',
    review:     noColor ? 'white' : 'magentaBright',
    done:       noColor ? 'white' : 'greenBright',
    cancelled:  noColor ? 'white' : 'gray',

    agent:      noColor ? 'white' : 'yellowBright',
    human:      noColor ? 'white' : 'blueBright',
    ci:         noColor ? 'white' : 'white',
    unassigned: noColor ? 'white' : 'gray',

    textDim:    noColor ? 'white' : 'gray', // keep slightly gray but not dim
    border:     noColor ? 'white' : 'white',
    borderActive: noColor ? 'white' : 'cyanBright',
  },
  actorColor: function(type) {
    return { agent: 'yellowBright', human: 'blueBright', ci: 'white', unassigned: 'gray' }[type] ?? 'white';
  },
  statusColor: function(status) {
    return {
      backlog: 'white', todo: 'cyanBright', 'in-progress': 'yellowBright',
      blocked: 'redBright', review: 'magentaBright', done: 'greenBright', cancelled: 'gray',
    }[status] ?? 'white';
  }
};

export const neonTheme: Theme = {
  ...defaultTheme,
  name: 'neon',
  isDim: false,
  colors: {
    ...brightTheme.colors,
    text:       noColor ? 'white' : 'magentaBright',
    border:     noColor ? 'white' : 'cyanBright',
    borderActive: noColor ? 'white' : 'magentaBright',
    accent:     noColor ? 'white' : 'yellowBright',
  },
};

export const monoTheme: Theme = {
  ...defaultTheme,
  name: 'mono',
  isDim: true,
  colors: {
    ...defaultTheme.colors,
    backlog: 'white', todo: 'white', inProgress: 'white', blocked: 'white', review: 'white', done: 'white', cancelled: 'gray',
    agent: 'white', human: 'white', ci: 'gray', unassigned: 'gray',
    critical: 'white', high: 'white', medium: 'white', low: 'gray',
  },
  actorColor: () => 'white',
  statusColor: (s) => (s === 'cancelled' || s === 'backlog' ? 'gray' : 'white')
};

export const matrixTheme: Theme = {
  ...defaultTheme,
  name: 'matrix',
  isDim: false,
  colors: {
    ...defaultTheme.colors,
    text: 'green',
    textDim: 'green',
    border: 'green',
    borderActive: 'greenBright',
    accent: 'greenBright',
    todo: 'green',
    inProgress: 'greenBright',
    done: 'greenBright',
    backlog: 'gray',
  },
  statusColor: (s) => (s === 'blocked' ? 'red' : s === 'cancelled' ? 'gray' : 'green'),
  actorColor: () => 'greenBright',
};

export const draculaTheme: Theme = {
  ...defaultTheme,
  name: 'dracula',
  isDim: false,
  colors: {
    ...defaultTheme.colors,
    text: 'white',
    textDim: 'gray',
    border: 'magenta',
    borderActive: 'cyan',
    accent: 'cyan',
    todo: 'cyan',
    inProgress: 'yellow',
    done: 'green',
    blocked: 'red',
    review: 'magenta',
  },
};

export const sunsetTheme: Theme = {
  ...defaultTheme,
  name: 'sunset',
  isDim: false,
  colors: {
    ...defaultTheme.colors,
    text: 'white',
    textDim: 'gray',
    border: 'red',
    borderActive: 'yellowBright',
    accent: 'yellowBright',
    todo: 'yellow',
    inProgress: 'redBright',
    done: 'yellowBright',
    blocked: 'red',
    review: 'magenta',
  },
};

export const lightTheme: Theme = {
  ...defaultTheme,
  name: 'light',
  isDim: false,
  colors: {
    ...defaultTheme.colors,
    text: 'black',
    textDim: 'gray',
    border: 'gray',
    borderActive: 'blueBright',
    accent: 'blueBright',
    todo: 'blue',
    inProgress: 'magenta',
    done: 'green',
    blocked: 'red',
    backlog: 'gray',
    warning: 'yellow',
    success: 'green',
  },
  actorColor: (type) => ({ agent: 'magenta', human: 'blue', ci: 'gray', unassigned: 'gray' }[type] ?? 'black'),
  statusColor: (s) => ({ backlog: 'gray', todo: 'blue', 'in-progress': 'magenta', done: 'green', blocked: 'red' }[s] ?? 'black'),
};

// ─── Theme Context ────────────────────────────────────────────────────────────

const ThemeContext = createContext<Theme>(defaultTheme);
const ThemeSetterContext = createContext<(name: string) => void>(() => {});

export function ThemeProvider({ initialThemeName, children }: { initialThemeName: string, children: React.ReactNode }) {
  const [themeName, setThemeName] = useState(initialThemeName);

  const handleSetTheme = (name: string) => {
    setThemeName(name);
    try {
      setUserTheme(name as any);
    } catch (e) {
      // ignore
    }
  };

  let activeTheme = defaultTheme;
  if (themeName === 'bright') activeTheme = brightTheme;
  else if (themeName === 'neon') activeTheme = neonTheme;
  else if (themeName === 'mono') activeTheme = monoTheme;
  else if (themeName === 'matrix') activeTheme = matrixTheme;
  else if (themeName === 'dracula') activeTheme = draculaTheme;
  else if (themeName === 'sunset') activeTheme = sunsetTheme;
  else if (themeName === 'light') activeTheme = lightTheme;

  return (
    <ThemeSetterContext.Provider value={handleSetTheme}>
      <ThemeContext.Provider value={activeTheme}>
        {children}
      </ThemeContext.Provider>
    </ThemeSetterContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function useThemeSwitcher() {
  return useContext(ThemeSetterContext);
}
