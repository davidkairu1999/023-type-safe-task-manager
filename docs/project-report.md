# Project 023 — Type-Safe Task Manager

**PASS — Implemented. Personal learning remains pending; this is not Completed.**

Verification date: 2026-12-02.

## Published application evidence

- Public repository: [023-type-safe-task-manager](https://github.com/davidkairu1999/023-type-safe-task-manager).
- Verified application commit: [`57b33fdf7323f8fd9f7c814ea663044c18327f32`](https://github.com/davidkairu1999/023-type-safe-task-manager/commit/57b33fdf7323f8fd9f7c814ea663044c18327f32).
- Matching successful validation/deployment: [GitHub Actions run 46923015469](https://github.com/davidkairu1999/023-type-safe-task-manager/actions/runs/46923015469).
- Verified live HTTPS demonstration: [Type-Safe Task Manager](https://davidkairu1999.github.io/023-type-safe-task-manager/).
- The full 7-test browser suite passed against this live site on 2026-12-02, including project-specific functionality and responsive accessibility.

The application commit above identifies the tested implementation. Later documentation-only checkpoints do not change that implementation. The consolidated batch release ledger records each final published HEAD and its matching workflow, plus the separate portfolio and master-index release SHAs.

## Implemented scope

A browser-local task manager with UUID-based CRUD, priorities, completion timestamps, combined filters, deterministic ordering, and recoverable persistence failures. Personal learning remains pending.

Technologies: React 19, Strict TypeScript, Vite, CSS, Vitest, React Testing Library, Playwright, axe-core, ESLint, GitHub Actions, localStorage.

## Architecture

A discriminated TypeScript action union drives a pure immutable reducer. Selection derives from one task collection. A runtime validator guards versioned localStorage, while React manages forms, edit focus, announcements, and save status.

## Engineering challenges

- Preserving IDs and timestamp rules across edits, completion, reopening, deletion, and reloads.
- Retaining malformed stored bytes and current in-memory work when reads or writes fail.
- Coordinating keyboard editing, confirmation, focus restoration, and filtered empty states.

## Technical decisions

- Validate unknown persisted JSON and block overwriting invalid or unsupported data.
- Keep failed-write changes in memory and provide explicit retry.
- Use native controls, inline editing, and deterministic date/UUID tie-breaking without a state framework.

## Verification evidence

- 29 unit/component tests and 7 production-browser tests passed.
- V8 coverage: 93.83% statements, 92% branches, 93.75% functions, and 93.43% lines; the domain/storage module reached 100% in each category.
- Zero axe violations at 375/768/1440px; keyboard CRUD, reload persistence, malformed-storage preservation, and quota retry verified.
- Clean install, lint, strict typecheck, build, and audit passed with zero reported dependency vulnerabilities.

All required local commands ran: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `npm audit`. Coverage is measured unit/component coverage within each documented source scope; browser-only behavior is additional evidence. Automated accessibility checks do not establish full WCAG compliance.

Actual functioning-application screenshots: [375px](screenshots/tasks-375.png) · [768px](screenshots/tasks-768.png) · [1440px](screenshots/tasks-1440.png).

## Documentation

[Setup](../README.md), [architecture](architecture.md), [verification and production asset sizes](verification.md), [demo](demo.md), [learning guide](learning-guide.md), [release checkpoint](release.md).

## Limitations

Browser-local, unencrypted, evictable storage with no remote sync or backup. Use one active editing tab. Malformed storage is preserved and may require manual repair.

## Reserved independent challenge

Add due dates and overdue-task filtering with backward-compatible storage validation. **Unimplemented and reserved for the learner.**

- Pending personal review: typed reducers, immutable state, UUIDs, and timestamp invariants.
- Pending personal walkthrough: versioned storage validation and explicit recovery paths.
- Pending independent practice: due dates and overdue filtering with backward-compatible validation.

Documentation review: **pending**. Personal code walkthrough: **pending**. Independently implemented change: **pending**. No personal mastery or real commercial impact is claimed.

## Evidence-based draft résumé bullet

Built type-safe task manager using React and strict TypeScript; a discriminated TypeScript action union drives a pure immutable reducer. Selection derives from one task collection. A runtime validator guards versioned localStorage, while React manages forms, edit focus, announcements, and save status. Verified with 29 unit/component tests, 7 production-browser tests, responsive accessibility scans and a successful GitHub Pages deployment. This draft describes engineering evidence, not completed personal study.
