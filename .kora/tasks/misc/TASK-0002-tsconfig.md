---
id: TASK-0002
title: "TypeScript & tsconfig setup"
status: todo
priority: critical
labels: [setup, typescript]
epic: EPIC-001
depends_on: [TASK-0001]
assigned_to: unassigned
estimate: "30m"
created_at: 2026-04-03T14:00:00Z
---

## Description

Configure TypeScript for the project. Must support ESM modules, JSX (for Ink),
and strict type checking. Output to `dist/`.

## tsconfig.json Requirements

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "skipLibCheck": true
  }
}
```

## Acceptance Criteria

- [ ] `tsc --noEmit` passes with zero errors on the src/ directory
- [ ] JSX files (`.tsx`) compile correctly for Ink
- [ ] `dist/` mirrors `src/` structure
- [ ] Declaration files generated for library consumers
