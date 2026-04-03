---
id: TASK-0040
title: "tui/theme.ts — colors, icons, borders per actor type"
status: todo
priority: high
labels: [tui, theme, design]
epic: EPIC-004
depends_on: [TASK-0001]
assigned_to: unassigned
estimate: "1.5h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Define the complete TUI design system: color palette, icons per actor type,
priority border colors, status badge colors. Single source of truth for all
TUI visual styling. Must respect `NO_COLOR` env.

## Design System

```typescript
export const theme = {
  colors: {
    // Status colors
    backlog:    '#6b7280',  // gray
    todo:       '#60a5fa',  // blue
    inProgress: '#f59e0b',  // amber
    blocked:    '#ef4444',  // red
    review:     '#a78bfa',  // violet
    done:       '#34d399',  // emerald
    cancelled:  '#374151',  // dark gray

    // Actor colors
    agent:  '#f59e0b',  // amber
    human:  '#60a5fa',  // blue
    ci:     '#6b7280',  // gray

    // Priority border colors
    critical: '#ef4444',
    high:     '#f59e0b',
    medium:   '#60a5fa',
    low:      '#6b7280',

    // Background / surface
    bg:         '#0f1117',
    surface:    '#1a1d27',
    border:     '#2d3148',
    muted:      '#4b5280',
    text:       '#e2e8f0',
    textDim:    '#64748b',
  },

  icons: {
    agent:  '⬡',   // robot/hex
    human:  '◉',   // person
    ci:     '⚙',   // gear
    comment:      '💬',
    statusChange: '🔄',
    handoff:      '🤝',
    system:       '⚡',
    blocked:      '🚫',
    done:         '✅',
    inProgress:   '⟳',
  }
}
```

## Acceptance Criteria

- [ ] `NO_COLOR=1` returns plain ASCII borders/icons only
- [ ] All colors use HSL/hex values (no named colors like "red")
- [ ] Icons have ASCII fallbacks for non-Unicode terminals
- [ ] Theme exported as immutable `const`
