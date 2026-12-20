# Tea Taster implementation roadmap

The [architecture](architecture.md) records shared contracts and assumptions. Each row links to one independently reviewable OpenSpec change. Follow the numbered order for implementation. Dependencies are the minimum prerequisites for each change.

| Step | Change | Requires | Acceptance milestone |
| --- | --- | --- | --- |
| 1 | [modernize-frontend](changes/modernize-frontend/proposal.md) · [spec](changes/modernize-frontend/specs/frontend-compatibility/spec.md) · [design](changes/modernize-frontend/design.md) · [tasks](changes/modernize-frontend/tasks.md) | — | Run the upgraded production frontend with tested chart, language and login controls. |
| 2 | [establish-monorepo-infrastructure](changes/establish-monorepo-infrastructure/proposal.md) · [spec](changes/establish-monorepo-infrastructure/specs/application-platform/spec.md) · [design](changes/establish-monorepo-infrastructure/design.md) · [tasks](changes/establish-monorepo-infrastructure/tasks.md) | 1 | Start the full stack from a clean checkout and open both API documentation views. |
| 3 | [migrate-authentication](changes/migrate-authentication/proposal.md) · [spec](changes/migrate-authentication/specs/account-access/spec.md) · [design](changes/migrate-authentication/design.md) · [tasks](changes/migrate-authentication/tasks.md) | 2 | Sign in through each provider and enforce account and admin boundaries. |
| 4 | [introduce-versioned-aroma-catalog](changes/introduce-versioned-aroma-catalog/proposal.md) · [spec](changes/introduce-versioned-aroma-catalog/specs/wheel-catalog/spec.md) · [design](changes/introduce-versioned-aroma-catalog/design.md) · [tasks](changes/introduce-versioned-aroma-catalog/tasks.md) | 3 | Import the wheel, publish an edit and retrieve both complete versions. |
| 5 | [persist-local-tasting-drafts](changes/persist-local-tasting-drafts/proposal.md) · [spec](changes/persist-local-tasting-drafts/specs/tasting-drafts/spec.md) · [design](changes/persist-local-tasting-drafts/design.md) · [tasks](changes/persist-local-tasting-drafts/tasks.md) | 3, 4 | Start, close, resume, continue offline and claim a guest draft after login. |
| 6 | [introduce-infusion-tracking](changes/introduce-infusion-tracking/proposal.md) · [spec](changes/introduce-infusion-tracking/specs/infusion-selection/spec.md) · [design](changes/introduce-infusion-tracking/design.md) · [tasks](changes/introduce-infusion-tracking/tasks.md) | 5 | Track repeated picks across infusions, edit the matrix and recover hidden assignments. |
| 7 | [manage-personal-tea-collection](changes/manage-personal-tea-collection/proposal.md) · [spec](changes/manage-personal-tea-collection/specs/tea-collection/spec.md) · [design](changes/manage-personal-tea-collection/design.md) · [tasks](changes/manage-personal-tea-collection/tasks.md) | 3 | Create, correct and archive a personal tea independently of a tasting. |
| 8 | [persist-tasting-sessions](changes/persist-tasting-sessions/proposal.md) · [spec](changes/persist-tasting-sessions/specs/tasting-storage/spec.md) · [design](changes/persist-tasting-sessions/design.md) · [tasks](changes/persist-tasting-sessions/tasks.md) | 6, 7 | Save a draft exactly once and inspect the resulting session and brewing details. |
| 9 | [visualize-historical-tastings](changes/visualize-historical-tastings/proposal.md) · [spec](changes/visualize-historical-tastings/specs/tasting-wheel/spec.md) · [design](changes/visualize-historical-tastings/design.md) · [tasks](changes/visualize-historical-tastings/tasks.md) | 8 | Review the full original tree using current markup and filter highlights. |
| 10 | [manage-tasting-history](changes/manage-tasting-history/proposal.md) · [spec](changes/manage-tasting-history/specs/tasting-history/spec.md) · [design](changes/manage-tasting-history/design.md) · [tasks](changes/manage-tasting-history/tasks.md) | 9 | Filter history, edit metadata, taste again, send to trash and restore. |
| 11 | [share-tastings](changes/share-tastings/proposal.md) · [spec](changes/share-tastings/specs/tasting-sharing/spec.md) · [design](changes/share-tastings/design.md) · [tasks](changes/share-tastings/tasks.md) | 10 | Issue a permanent public URL and verify the full trash lifecycle. |

## Integration checkpoints

- **After 1–3** — Run the production browser regression suite through the Compose gateway. Verify the [existing tasting layout](specs/aroma-tasting-layout/spec.md), guest access, all provider callbacks and administrator restrictions.
- **After 4–6** — Start on version one, select an aroma in 1 and 3, disable tracking and reload. Publish a catalog change. Resume the draft, restore the assignments and verify that the original wheel remains usable offline.
- **After 7–8** — Save that guest draft after login with an inline tea. Simulate a lost response. Verify one result, one tea and the correct pinned version. Repeat with tracking disabled and inspect the persisted record for absence of hidden data.
- **After 9–11** — Rename and retire a leaf, change the renderer fixture, correct tea metadata and review the shared result anonymously. Confirm original wheel data, current tea metadata and filtered highlights. Trash, restore and purge while testing the URL from a separate browser.

Run backend unit and REST integration tests against PostgreSQL, frontend component tests and Playwright journeys as each change introduces behavior. Exercise failure paths in the same change. Update the generated API contract alongside new endpoints.

## Scope decisions

The latest renderer always displays versioned wheel data. The first release includes highlighting on the current wheel. Historical renderer bundles, export, duplication, photographs, tea comparison, dedicated per-tea timelines, user account deletion, full offline startup and automatic server synchronization are deferred. Taste again carries over only the tea. Production hosting is undecided.
