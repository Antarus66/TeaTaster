# Local verification · 23 December 2026

The checks ran in the Tea Taster working tree at /Users/Andrii/Code/Pet/tea-taster, including uncommitted changes. The checkout advanced from c5fe95a to 6b443be during unrelated tab-hover work. These are local results with disposable databases, test TLS material, simulated provider responses and Chromium emulation. No live credentials, public routing or staging checks were used.

## Data and access

- Django on PostgreSQL 17 passed 38 tests, including seven sharing tests. Migration drift and OpenAPI validation with warnings treated as failures passed.
- The migration retained the active URL without notes and removed grants for trashed rows. Concurrent issue and trash, stale revisions, owner isolation, CSRF, opt-in and withdrawal, the public field allowlist, equivalent unavailable responses, cache headers and path filtering passed.
- Storage tests covered the legacy recovery window, 30-day boundary, offline edits, quota errors, stale writers, account switches, logout failures and protected retry payloads. Manual cleanup and sign-out controls were checked through the UI.

## Local production gateway

- Seven deployment tests passed. The full disposable deployment rehearsal passed startup, repeated setup, database grants, recovery, restore, OAuth simulations, staff verifier fixture, request limits, log filtering and HTTPS checks. Ordinary, shared, redirect and error responses carried the expected headers without duplicate frontend policies.
- The dedicated privacy rehearsal passed three times, including a final production build after prototype removal. Chromium reached the local production build over TLS, hydrated the sign-in chooser and owner drawer, rendered the public wheel and 3D canvas, loaded local assets, fonts and Emotion styles and verified anonymous notes were hidden. Switching a throwaway gateway back to report-only retained the framing protections.
- Each browser run observed 69 report-only style-src-elem events. Only directive counts were collected. Resolve style compatibility before enforcing resource restrictions. Confirm real provider flows and avatar origins separately. Follow the [runbook](../../../../deployment/README.md#browser-response-policy). Staging checks 5.3 and 5.4 remain open in harden-production-deployment.

## Browser and design

The first full browser pass found two failures from an obsolete phone list fixture, a timestamp expectation and a selector for the old guest notice. The phone fixture now uses the paginated tea contract, the edit assertion checks the new persisted timestamp, and the notice lookup uses visible text. The affected phone, live profile and tracking suites passed on rerun. The phone test also verifies that an unconfirmed submission cannot be cleared and retries the same payload.

A clean repeat on a new local Compose database passed all 100 browser journeys without skips, including the publication fixture and simulated GitHub, Google and Facebook flows. No live OAuth requests were needed. The [task log](tasks.md#verification-notes) records the bilingual design comparison and prototype removal.

To repeat the browser checks, follow the [disposable setup](../../../../README.md#development) with the browser-admin test fixture. For the production-shaped checks use the [gateway runbook](../../../../deployment/README.md#browser-response-policy). The local results do not authorize deployment.

After prototype removal, lint and type checks passed along with 144 frontend unit tests, 273 Storybook tests and 19 visual board comparisons. The live and static indexes retained seven Pages / Privacy stories. All 20 OpenSpec changes and specifications in the active validation set passed strict validation.
