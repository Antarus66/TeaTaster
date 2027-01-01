# Frontend verification for the three vocabulary migrations

The [vocabulary split](../separate-sensory-vocabulary/design.md), [placement model](../normalize-collection-memberships/design.md) and [descriptor reviews](../deduplicate-sensory-descriptors/design.md) preserve v2 wire identities. The same frontend consumes all three stages.

## Contract review

- The frontend verification harness owns the contract assertions. Shell, tasting, history, review, sharing and account keep their operation-derived response types, explicit service outputs and shared HTTP runtime validators. Generated types and validators retained the same input fingerprint. No design system, story, TypeScript, alias resolution or application changes were needed.
- **Readability.** The wheel checks count primary, shared and historical UUIDs directly. A named assertion compares exported picks with the original submission.
- **Predictability.** The disposable seed has 136 TeaWheel and 142 TeaRoom descriptors, including 120 on the outer TeaRoom ring. The 48 shared UUIDs leave 230 active choices and seven more in historical editions. These counts apply to the fixture.
- **Cohesion.** Current and pinned wheel comparisons live in the wheel scenario. Save captures the historical receipt and expected pick. Export checks the tasting, wheel, observation, node, intensity, field allowlist and ordering.
- **Coupling.** Only expected wire values flow from the save to the export check. The independent OpenAPI examples reject malformed node UUIDs and leaked canonical references. No new import of internal vocabulary models into client code, type assertion or compiler suppression was needed.

The last stage adds a synthetic survivor to the disposable strict gateway. A reviewed decision absorbs the seeded Lemon descriptor into an unplaced copy that has a different English label. Both updated memberships target the survivor, and rebuilding each collection still produces the original UUID and all three published labels. The real current and historical wheel responses, save and replay, owner and public reads and export all use the original UUID. Submitting the unissued survivor UUID to `POST /api/v2/tastings/` returned a validated 400 `application/problem+json`. This was a fixture in an isolated database. It authorized no real merges.

## Storybook and frontend

The development Storybook rendered `Pages/Wheel catalog / Reading pane` and `Pages/Administration/Named wheels` in Edit, Create, Conflict and Interrupted states. The 30 Playwright checks covered English, Ukrainian and Czech at 1440 × 900 and 390 × 844. They verified 21 unique alphabetized designs, three Lotus folio views with 136 choices, localized links, editing and canceling a design and collection, rejection of duplicate names, reuse of a pair for a twelfth wheel, and recovery from stale and interrupted edits. All passed without horizontal page overflow or browser exceptions.

- `npm run verify:design` passed 706 Vitest tests, 695 Storybook checks and 19 visual boards. No baseline replacement.
- `npm run verify:source` passed after the contract test edits, including 26 OpenAPI harness tests, 152 response cases (148 JSON validators), 22 strict transport tests, 45 architecture tests, formatting, lint and TypeScript. The final architecture scan reported 192 advisory warnings across 938 sources. None identified a changed verification file.
- `npm run verify:frontend` passed after the final fixture edits, including 706 unit tests, 698 Storybook checks, 19 visual boards, production build and the continuity checks for all 170 browser journeys. The later snapshot included three additional prototype stories for history and materials.

## Gateway

Each run used a fresh disposable Django and PostgreSQL stack on an isolated loopback port with simulated identity providers. The runs used the browser suites in `testing/deployment/journeys.sh`, including `npm run verify:journeys` and the repeat of profile parity, review and release decisions with feature flags enabled. The installed frontend dependencies and Chromium were reused. Tested administration, switching, resume and save, history, sharing, public review and revocation.

A separate Playwright check used the real wheel administration page. It created a tenth hidden wheel with Ink currents and TeaWheel at desktop width, reloaded, edited its name and changed the pair to Lotus folio and TeaRoom at phone width, reloaded again and verified the same saved identity and hidden state. The navigation link returned to the site.

| Migration | Default journeys | Flags enabled | Named wheel creation and edit |
| --- | ---: | ---: | --- |
| 0029 | 170 passed | 13 passed | Passed |
| 0030 | 170 passed | 13 passed | Passed |
| 0031 squash | 170 passed | 13 passed | Passed |

All three completed runs had zero skipped, failed or flaky browser checks. Two earlier attempts on the second migration were interrupted by host overload and Docker shutdown. The complete rerun used a fresh project.

After the later seed query and stale form checks, the final backend passed a fresh isolated administration run. The same creation, edit, reload and navigation checks passed. The TeaWheel composition editor loaded 60 placements and supplied both its revision and hidden layout digest.
