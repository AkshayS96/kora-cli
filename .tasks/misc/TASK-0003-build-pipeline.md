---
id: TASK-0003
title: "Build pipeline & dist output"
status: todo
priority: high
labels: [setup, build]
epic: EPIC-001
depends_on: [TASK-0002]
assigned_to: unassigned
estimate: "1h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Set up the build pipeline so the CLI binary is correctly emitted and executable.
Scripts: `build`, `dev`, `start`, `test`.

## npm Scripts

```json
{
  "scripts": {
    "build": "tsc",
    "dev": "tsx src/cli/index.ts",
    "start": "node dist/cli/index.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "prepublishOnly": "npm run build"
  }
}
```

## Acceptance Criteria

- [ ] `npm run build` outputs to `dist/cli/index.js`
- [ ] `dist/cli/index.js` has shebang `#!/usr/bin/env node` and is chmod +x
- [ ] `npm link` allows `task --help` to work globally
- [ ] Source maps generated for debugging
