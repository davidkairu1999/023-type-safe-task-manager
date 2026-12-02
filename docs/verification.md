# Verification record

Date: 2026-12-02 (America/New_York). Local verification used existing Node 24.22.3, npm, strict TypeScript 6.0.3, Vite 8.4.1, Vitest 5.1.2, and Playwright 1.65.1. Tests use fictional records only.

| Check | Observed result |
| --- | --- |
| `npm ci` | Passed; 206 packages installed from the lockfile |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | 29 tests passed across 2 files |
| `npm run build` | Passed; 17 modules transformed |
| `npm run test:e2e` | Passed; 7 production-browser tests |
| `npm audit` | 0 vulnerabilities |

V8 coverage on the formatted source: **93.83% statements (137/146), 92% branches (138/150), 93.75% functions (45/48), 93.43% lines (128/137)**. The domain/storage module `tasks.ts` has 100% in all four reported categories; UI coverage is lower. Coverage excludes the mounting entry, test setup, and declarations. It is not a claim of complete behavioral coverage.

Production build output: JavaScript **233.08 kB** (**72.74 kB gzip**), CSS **10.74 kB** (**3.26 kB gzip**), HTML **0.60 kB** (**0.36 kB gzip**). These are build-tool measurements, not network speed benchmarks.

## Tested boundaries

Domain tests cover immutable additions/edits, duplicate rejection, malformed inputs, UUID and timestamp validation, completion idempotence, reopening, deletion, deterministic sorting, combined filters, empty results, schema versions, duplicate stored IDs, unavailable reads, exact namespaced serialization, and quota failures.

Component tests cover creation validation/focus, CRUD, both deletion decisions, edit validation, Escape/focus restoration, empty filter reset, preservation of malformed original storage, and retry after failed writes.

Production-browser scenarios cover responsive layouts at 375/768/1440px, axe scans, page/console/asset errors, keyboard traversal, reload persistence, ID/timestamp preservation, filtering, malformed records, and quota recovery. The final run passed all 7 scenarios in 9.1 seconds. The three axe scans reported zero violations; no unexpected page/console errors or failing asset responses were observed. Layout width assertions passed at all three viewports. Desktop and mobile screenshots were also visually inspected for clipping and readability.

## Verification limits

Automated accessibility scans and browser keyboard tests do not establish full WCAG compliance or assistive-technology compatibility. Human screen-reader testing is pending. CI and deployed-site checks are separate release gates owned by the batch publication workflow.

A dependency-version mismatch between axe’s transitive Playwright core and the pinned test runner was resolved with a matching `playwright-core: 1.65.1` override and a regenerated lockfile. The initial browser run failed before application execution because the matching Chromium binary was absent; the matching browser was installed in a mission-local cache and the final run passed.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
