# Local verification · 23 December 2026

The verification copy used the working changes on top of `c5fe95a`, including existing deployment settings. It excluded an unrelated, in-progress tab hover prototype. The disposable Compose stack used PostgreSQL, the local Nginx gateway and mock OAuth. No staging, production data or real provider was used. Deployment tasks [5.3 and 5.4](../2027-01-01-harden-production-deployment/tasks.md#5-combined-verification-and-staging-sign-off) remain pending. Public rollout remains blocked.

## Evidence

| Area | Result |
| --- | --- |
| Dependencies | Node 24.17.0, clean npm ci, i18next 26.7.2 and react-i18next 16.6.6 with a single resolved core. Both npm audit --omit=dev and npm audit returned zero vulnerabilities via the HTTPS npm registry. The configured HTTP audit endpoint had returned 426. |
| Backend | 34 Django tests passed. OpenAPI generation passed with --validate --fail-on-warn. TeaPage and TrashPage have results capped at 100 and nullable next. Confirmation requires 1–100 IDs. |
| Gateway and client | 37 journeys passed across auth, collection, drafts, history, language, save and share. An additional 3 private-list tests and 6 responsive journeys passed. The cancel, restore and purge journey also passed again after stricter ID validation. |
| Frontend | Production build and npm run verify:design passed with lint, TypeScript, 141 unit tests, 263 Storybook checks and 19 board comparisons. The additional browser test file also passed lint. No baselines changed. |

### Findings 6, 8 and 9

- Verified English and Ukrainian control labels, fallback, reload, another tab, switching back and invalid or blocked storage. The patched version removes the recorded [i18next advisory](https://github.com/i18next/i18next/security/advisories/GHSA-6jcc-5g8w-32mx) from the audited dependency tree.
- The [Django tests](../../../../backend/tea/test_private_api.py) covered empty, 100, 101 and 201 record cases, ties, archived data, invalid and unavailable cursors, scope isolation and purge validation. Existing concurrency and sharing tests passed. A second trash page required four database queries including session and user lookup.
- A synthetic 201-tea account took three sequential gateway requests per full read. Three local runs took 44, 24 and 25 ms from first request through final JSON parsing using Playwright's request client. These exclude rendering. Total work still grows with account size. The Save test simulated a later-page 429 and recovered by reloading the list. Actual production traffic limits remain subject to staging.
- [Browser checks](../../../../frontend/browser/privateLists.spec.js) used the gateway to verify cache headers before and after logout, a second member's denial, share and static asset behavior. Intercepted requests simulated loss of the second purge response and a failed reload. No third deletion occurred until a fresh review and confirmation. The [unit tests](../../../../frontend/tests/privateLists.test.ts) verified the frozen selection, sequential 100/100/1 partition and stale read handling.

## Storybook inspection

Used npm run storybook with English and Ukrainian at 1440 × 900 and emulated 390 × 844. Reviewed list, archive, recovery, empty, loading and inline Save states. Existing shared controls and layouts were retained. All 40 combinations rendered without observed page exceptions.

- `pages-history--tea-list`, `pages-history--tea-archive`, `pages-history--tea-archive-failure`, `pages-history--tea-archive-empty`, `pages-history--tea-restore-failure`
- `pages-history--bin`, `pages-history--bin-failure`, `pages-history--bin-loading`, `pages-history--bin-empty`
- `pages-live-tasting--inline-tea`

## Rollout boundary

Follow the [private API migration notes](../../../../backend/PRIVATE_API.md). Coordinate frontend and API versions, including any external consumers. Roll back both builds together and reconcile any committed batches separately. A rollback to i18next 25.10.10 would reopen finding 6. Reverify the release candidate on the intended edge before approval.
