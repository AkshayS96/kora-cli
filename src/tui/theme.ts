// Theme system for the KORA TUI
// All colors, icons, and visual tokens in one place.
// Respects NO_COLOR environment variable.

const noColor = !!process.env['NO_COLOR'];

export const theme = {
  colors: {
    // Status
    backlog:    noColor ? 'white' : 'gray',
    todo:       noColor ? 'white' : 'cyan',
    inProgress: noColor ? 'white' : 'yellow',
    blocked:    noColor ? 'white' : 'red',
    review:     noColor ? 'white' : 'magenta',
    done:       noColor ? 'white' : 'green',
    cancelled:  noColor ? 'white' : 'gray',

    // Actor types
    agent:      noColor ? 'white' : 'yellow',
    human:      noColor ? 'white' : 'blue',
    ci:         noColor ? 'white' : 'gray',
    unassigned: noColor ? 'white' : 'gray',

    // Priority borders
    critical: noColor ? 'white' : 'red',
    high:     noColor ? 'white' : 'yellow',
    medium:   noColor ? 'white' : 'cyan',
    low:      noColor ? 'white' : 'gray',

    // Surface
    text:       noColor ? 'white' : 'white',
    textDim:    noColor ? 'gray'  : 'gray',
    border:     noColor ? 'gray'  : 'gray',
    accent:     noColor ? 'white' : 'cyan',
    warning:    noColor ? 'white' : 'yellow',
    success:    noColor ? 'white' : 'green',
  },

  icons: {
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
  },

  statusLabels: {
    backlog:      'BACKLOG',
    todo:         'TODO',
    'in-progress':'IN-PROG',
    blocked:      'BLOCKED',
    review:       'REVIEW',
    done:         'DONE',
    cancelled:    'CANCLD',
  } as Record<string, string>,

  priorityBorderColors: {
    critical: 'red',
    high:     'yellow',
    medium:   'blue',
    low:      'gray',
  } as Record<string, string>,

  actorColor: (type: 'human' | 'agent' | 'ci' | 'unassigned') => {
    return { agent: 'yellow', human: 'blue', ci: 'gray', unassigned: 'gray' }[type] ?? 'white';
  },

  statusColor: (status: string) => {
    return {
      backlog: 'gray', todo: 'blue', 'in-progress': 'yellow',
      blocked: 'red', review: 'magenta', done: 'green', cancelled: 'gray',
    }[status] ?? 'white';
  },
} as const;
