import React, { createContext, useContext, useState } from 'react';
import { setUserTheme } from '../config/user.js';

// ─── Theme Interface ──────────────────────────────────────────────────────────

export interface Theme {
  name: string;
  isDim: boolean;
  colors: {
    backlog: string;
    todo: string;
    inProgress: string;
    blocked: string;
    review: string;
    done: string;
    cancelled: string;
    agent: string;
    human: string;
    ci: string;
    unassigned: string;
    critical: string;
    high: string;
    medium: string;
    low: string;
    text: string;
    textDim: string;
    border: string;
    borderActive: string;
    accent: string;
    accentSecondary: string;
    warning: string;
    success: string;
    error: string;
    bgActive: string;
    textActive: string;
    bgDim: string;
    bgHeader: string;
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
    knowledge: string;
    task: string;
    dashboard: string;
  };
  statusLabels: Record<string, string>;
  priorityBorderColors: Record<string, string>;
  actorColor: (type: 'human' | 'agent' | 'ci' | 'unassigned') => string;
  statusColor: (status: string) => string;
}

const noColor = !!process.env['NO_COLOR'];

const baseIcons = {
  agent:    '⬡',
  human:    '◉',
  ci:       '⚙',
  unknown:  '○',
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
  knowledge: '▶',
  task:     '•',
  dashboard: '⊞',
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

export const tokyoNightTheme: Theme = {
  name: 'default',
  isDim: false,
  colors: {
    backlog:    '#565f89',
    todo:       '#7aa2f7',
    inProgress: '#e0af68',
    blocked:    '#f7768e',
    review:     '#bb9af7',
    done:       '#9ece6a',
    cancelled:  '#414868',
    agent:      '#ff9e64',
    human:      '#7dcfff',
    ci:         '#c0caf5',
    unassigned: '#565f89',
    critical:   '#f7768e',
    high:       '#e0af68',
    medium:     '#7aa2f7',
    low:        '#565f89',
    text:       '#c0caf5',
    textDim:    '#565f89',
    border:     '#24283b',
    borderActive: '#7aa2f7',
    accent:     '#bb9af7',
    accentSecondary: '#7dcfff',
    warning:    '#e0af68',
    success:    '#9ece6a',
    error:      '#f7768e',
    bgActive:   '#364a82',
    textActive: '#ffffff',
    bgDim:      '#1a1b26',
    bgHeader:   '#16161e',
  },
  icons: baseIcons,
  statusLabels: baseStatusLabels,
  priorityBorderColors: { critical: '#f7768e', high: '#e0af68', medium: '#7aa2f7', low: '#565f89' },
  actorColor: (type) => ({ agent: '#ff9e64', human: '#7dcfff', ci: '#c0caf5', unassigned: '#565f89' }[type] ?? '#c0caf5'),
  statusColor: (status) => ({
    backlog: '#565f89', todo: '#7aa2f7', 'in-progress': '#e0af68',
    blocked: '#f7768e', review: '#bb9af7', done: '#9ece6a', cancelled: '#414868',
  }[status] ?? '#c0caf5')
};

export const draculaTheme: Theme = {
  ...tokyoNightTheme,
  name: 'dracula',
  colors: {
    ...tokyoNightTheme.colors,
    bgDim: '#282a36',
    bgHeader: '#21222c',
    text: '#f8f8f2',
    textDim: '#6272a4',
    accent: '#bd93f9',
    accentSecondary: '#8be9fd',
    border: '#44475a',
    borderActive: '#bd93f9',
    bgActive: '#44475a',
    todo: '#8be9fd',
    inProgress: '#f1fa8c',
    done: '#50fa7b',
    blocked: '#ff5555',
  }
};

export const matrixTheme: Theme = {
  ...tokyoNightTheme,
  name: 'matrix',
  colors: {
    ...tokyoNightTheme.colors,
    bgDim: '#000000',
    bgHeader: '#000000',
    text: '#00ff00',
    textDim: '#008800',
    accent: '#00ff00',
    accentSecondary: '#55ff55',
    border: '#004400',
    borderActive: '#00ff00',
    bgActive: '#004400',
    todo: '#00ff00',
    inProgress: '#00ff00',
    done: '#ffffff',
    blocked: '#ff0000',
  }
};

// ─── Theme Context ────────────────────────────────────────────────────────────

const ThemeContext = createContext<Theme>(tokyoNightTheme);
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

  let activeTheme = tokyoNightTheme;
  if (themeName === 'dracula') activeTheme = draculaTheme;
  else if (themeName === 'matrix') activeTheme = matrixTheme;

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
