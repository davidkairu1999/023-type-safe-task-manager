# Clearspace — Type-Safe Task Manager

Project 023 of Project 100. A quiet, responsive React workspace for creating, editing, prioritizing, completing, reopening, and deleting tasks. Built independently of earlier task-manager projects. Use fictional tasks when demonstrating it.

![Clearspace desktop workspace](docs/screenshots/tasks-1440.png)

## Run locally

Use the Node version in `.nvmrc` (24.22.3) and npm. No environment variables, account, or external service is needed.

```sh
npm ci
npm run dev
```

Open the printed local URL with `/023-type-safe-task-manager/`. For the production application:

```sh
npm run build
npm run preview
```

## Implemented behavior

- Create, inline edit, complete, reopen, and confirm deletion of tasks.
- Stable UUIDs, high/medium/low priority, creation and completion timestamps.
- Combined status/priority filters, case-insensitive title search, counts, and deterministic newest/priority sorting.
- Immutable typed transitions and versioned, runtime-validated browser storage.
- Explicit recovery messages for malformed storage and write failures; retry preserves in-memory work.
- Semantic controls, visible focus, keyboard editing, responsive layouts, and reduced-motion support.

Data stays under the project-specific `project100:023:tasks:v1` localStorage key. No real user data, analytics, external fonts, or network services are bundled. New workspaces start empty. Screenshots use explicitly fictional tasks.

## Verification

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit
```

Playwright runs Chromium against the production preview. Install its browser if needed with `npx playwright install chromium`. CI installs Chromium and operating-system dependencies. See [verification evidence](docs/verification.md) for actual counts and limitations.

## Documentation

- [Architecture and data flow](docs/architecture.md)
- [Source-reading and practice guide](docs/learning-guide.md)
- [Verification record](docs/verification.md)
- [Demo walkthrough](docs/demo.md)
- [Project report and résumé evidence](docs/project-report.md)

## Boundaries

Storage is browser-local, unencrypted, and subject to eviction. There is no remote sync, multi-tab conflict resolution, recovery backup, or due-date feature. Concurrent tabs can overwrite each other’s valid records; use one active task-manager tab. If stored data is malformed or from an unsupported version, this tab refuses to overwrite it; preserve the raw value before repairing or clearing only this project’s key. Export current unsaved work manually before reload.

The independent learner challenge is **due dates and overdue filtering with backward-compatible storage validation**. It remains unimplemented. Implementation does not certify personal mastery or learning completion.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](docs/release.md). Application status is **Implemented**; personal learning remains pending.
