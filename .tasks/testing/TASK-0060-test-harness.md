---
id: TASK-0060
title: "Test harness setup — vitest + ts configuration"
status: todo
priority: high
labels: [testing, setup, vitest]
epic: EPIC-006
depends_on: [TASK-0002]
assigned_to: unassigned
estimate: "1h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Set up the testing infrastructure using Vitest (preferred for ESM + TypeScript
projects). Configure test runner, coverage, and file conventions.

## vitest.config.ts

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/core/**'],
      thresholds: { lines: 90, functions: 90 },
    },
    testTimeout: 10000,
  },
})
```

## Conventions

- Test files: `src/**/*.test.ts`
- Integration tests: `tests/integration/*.test.ts`
- Fixtures in: `tests/fixtures/`
- Use `tmp` dirs created per test (cleaned up in `afterEach`)

## Acceptance Criteria

- [ ] `npm test` runs all tests
- [ ] `npm run test:coverage` generates coverage report
- [ ] Tests run in parallel by default
- [ ] `tmp` directories created per test and cleaned up automatically
