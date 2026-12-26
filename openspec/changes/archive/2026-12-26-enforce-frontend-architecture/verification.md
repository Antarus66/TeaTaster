# Frontend migration evidence

The [advisory review](advisory-review.md) records each decision for the latest 48 warnings and the earlier 55 warnings.
The [language switch check](#language-switch-hydration) follows the [48 warning review](#verification-of-the-48-warning-review).
The migration counts below describe earlier revisions.

## Baseline

- Main at `e902b865a32f632d0c814690b4bd64e5d701575f` in /Users/Andrii/Code/Pet/tea-taster. Empty index. Existing untracked frontend plan and skills, ASD skill and modified skills-lock.json remain there. The tea-profiles research checkout stays untouched.
- Worktree /Users/Andrii/Code/Pet/tea-frontend-architecture on codex/enforce-frontend-architecture. Planning commit d03a546 contains only the compared seven inputs. The frontend owner edits frontend sections only. Preserve the active wheel change's geometry and deployment owner's policy and staging evidence.
- Node 24.17.0, npm ci, local Playwright Chromium, isolated Compose project ttfea1224 with mock OAuth, synthetic admin and database, gateway 8461. Storybook uses 6024. The original stack occupies callback port 3000.
- Backend verification from root with Python 3.12 and pinned Ruff passed boundaries, build, cleanup, database, drift, format, lint, harness (47), HTTP (180 requests, 23 operations, 112 routes, 10 models), migrations (9), reference, scenario inventory, schema, seed (170 IDs), system and Django tests (102, no skips). The frozen reference stays at 4e25840. The inventory covers 396 original and 15 additional scenarios. It does not prove behavior.
- See the [API owners](proposal.md#backend-contracts) and [access and transaction rules](design.md#7-backend-compatibility). The migration preserves server-side owner filtering, locks and atomic writes. No change to deployment policy or the existing release restrictions.
- Baseline `npm run verify:design` and `npm run build` passed. All 146 Vitest cases, 275 static catalog cases, 19 boards and 100 gateway journeys passed without skips. The reference inventory also includes the added schema 4 pending replay case. It passed with the six existing route isolation cases. The legacy fixture checks the storage key, retained bytes, expiry, untracked hidden fields and exact request.
- [Original source inventory](ownership.md) includes tests, supporting files and shared consumers. The profile geometry index imports wash, which imports Plane from that index. Drafts and Privacy suppress exhaustive dependencies at initialization. Avatar allows native image output. Review each at its destination. The active selected wheel change shares renderer and geometry paths. Retain the checked-in behavior, including the selected and ordinary radii. Deployment staging stays with its own change.
- Live checks covered English and Ukrainian at 1440 × 900 and 390 × 844. For History, inspect guest, drawer, desktop and tea list. For live tasting, inspect deep grain, guest sign-in and change infusion. For review, inspect saved workspace, public, spring profile and correction failure. Also inspect both HistoryFilters boards and Foundations tokens. Header and drawer brands compute to 700, display to 500. The compact weight conflicts with the design-tokens requirement. Keep existing appearance and flag the discrepancy for separate resolution.

## Scenario evidence

Each row covers the scenarios in that requirement, in source order. The suite names identify evidence to inspect for this group. A passing suite is indirect evidence where it exercises only part of the requirement. Individual scenarios without an assertion or observation remain unverified. External provider and deployment checks require their own staging evidence.

| Specification and requirement | Scenarios | Evidence |
|---|---|---|
| [account-access](../../../specs/account-access/spec.md) Social identity | Repeat login · Cancelled callback | auth, login, language, app, draft and server authentication tests |
| [account-access](../../../specs/account-access/spec.md) Session lifecycle | Logout · Untrusted write | auth, login, language, app, draft and server authentication tests |
| [account-access](../../../specs/account-access/spec.md) Role boundaries | Admin boundary · Administrator review · Another owner | auth, login, language, app, draft and server authentication tests |
| [account-access](../../../specs/account-access/spec.md) Provider sign-in entry points | Choose from the header · Choose directly from tasting Details · Authentication is temporarily unavailable · Provider declines or the guest cancels | auth, login, language, app, draft and server authentication tests |
| [application-platform](../../../specs/application-platform/spec.md) Containerized workspace | Fresh checkout · Restart | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) API readiness | Unavailable database | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Discoverable interface | Browse operations | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Non-production source reload | Frontend edit · API edit · Browser test isolation | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Deployment isolation | Deployment | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Private API cache policy | Private responses · Rejected access · Existing cache boundaries | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Bounded private list responses | Traversal · Invalid continuation | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Frontend response protections | Effective headers · Content policy rollout · Policy regression · Equivalent policy modes · Enforcement evidence | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [application-platform](../../../specs/application-platform/spec.md) Document-specific style authorization | Initial render and navigation · Document isolation and caching · Missing authorization and error pages · Unexpected styling | app, documentServer, documentTheme, responsive, tokens, gateway, backend HTTP. External staging remains open |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Viewport-sized tasting screen | Opening or resizing the tasting screen | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Persistent selected aromas | Preview and selection · Wheel focus · Selecting an aroma · Full-height wheel and infusion controls · Stable centered wheel · Selection exceeds available space · Picking across rings · Changing language and size · Removing a choice · Selection takes precedence | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Printed wheel overview | Ukrainian overview · Nested and direct choices · Family hierarchy | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Wheel navigation | Narrow screen · Fixed wheel interaction | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Tasting workspace regions | Desktop reference · Paired hanging scrolls · Reading and changing an infusion · Ink landscapes yield to content · Long form and long selection list · Narrow portrait workspace · Tablet and intermediate widths · Short landscape and resizing · Phone reference · Reduced usable height · Live view tabs and panel boundaries | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Compact live tasting details | Desktop entry · Touch and translation · Inline creation and validation · Balanced divider in wide member details · Short wide member details | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Optional intensity on the live aroma wheel | Ordinary selection stays fast · Choose in a single gesture · Choose after releasing the hold · Reset using zero · Keyboard entry · Cancel safely · Scope and layout | app, phone, responsive, layout, tracking, print, intensity and boards |
| [aroma-tasting-layout](../../../specs/aroma-tasting-layout/spec.md) Guest tasting Details sign-in footer | Wide tasting workspace · Phone Details disclosure · Guest becomes a member | app, phone, responsive, layout, tracking, print, intensity and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Independent component composition | Consistent controls · Compact touch layout · Labeled input and rating | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Flavor and filter variants | Flavor sizes · Applied filter · One target across the chip · Keyboard and touch access · Informative choices | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Controlled composition | Two independent groups | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Icon-only actions | Discover and operate an action | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Independent ink landscapes | Render a named scene · Decorative behavior | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Self-contained hanging scroll panel | Mount one panel independently · Resize a scroll | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Closing wash yields to content | Content grows and contracts · Live tasting uses the shared panel · Desktop tasting landscapes reach the paper edges | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Optional intensity indicator | Mixed selections · One announcement and no extra action | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Compact aroma intensity slider | Describe the aroma in the tea · Preview before committing · One accessible slider | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Controlled view and panel tabs | Keyboard and touch navigation · Borderless tasting header · Narrow view and independent panel tabs · Hover an inactive view tab · Hover the selected tab or activate another tab · Motion and touch preferences | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Shared projection controls | Inspectable states · Permanent examples | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Reusable paper dialog surface | Open and dismiss the paper dialog · Limited viewport | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [atomic-components](../../../specs/atomic-components/spec.md) Shared provider icon actions | Recognize and activate a provider | atomic, assignmentControls, profileControls, scrollPanel, tokens, catalog, keyboard journeys and boards |
| [backend-architecture-verification](../../../specs/backend-architecture-verification/spec.md) Discoverable backend guidance | First change without prior conversation · Backend planning and review · Mixed scope | root backend verifier and backend evidence register |
| [backend-architecture-verification](../../../specs/backend-architecture-verification/spec.md) Feature boundaries | Registration and feature placement · Forbidden dependency · Layer inversion or cycle | root backend verifier and backend evidence register |
| [backend-architecture-verification](../../../specs/backend-architecture-verification/spec.md) Consistent Python style | A new file violates the style policy · Existing migration history | root backend verifier and backend evidence register |
| [backend-architecture-verification](../../../specs/backend-architecture-verification/spec.md) Temporary allowance for existing findings | Unchanged legacy code · Replacement or duplicate · Removal | root backend verifier and backend evidence register |
| [backend-architecture-verification](../../../specs/backend-architecture-verification/spec.md) Reproducible backend verification | Clean checkout · Missing prerequisite or failed test | root backend verifier and backend evidence register |
| [backend-architecture-verification](../../../specs/backend-architecture-verification/spec.md) Compatibility evidence | Contract drift · Missing behavior evidence | root backend verifier and backend evidence register |
| [component-catalog](../../../specs/component-catalog/spec.md) Complete production component catalog | Inspect the design system · New component | catalog, profile suites, typography, static index, axe and live stories |
| [component-catalog](../../../specs/component-catalog/spec.md) Reproducible states | Change preview context · Interactive examples | catalog, profile suites, typography, static index, axe and live stories |
| [component-catalog](../../../specs/component-catalog/spec.md) Local and static availability | Clean environment | catalog, profile suites, typography, static index, axe and live stories |
| [component-catalog](../../../specs/component-catalog/spec.md) Landscape gallery and closing wash preview | Browse the ten views · Compare two and six infusions | catalog, profile suites, typography, static index, axe and live stories |
| [design-system-verification](../../../specs/design-system-verification/spec.md) Enforce shared presentation | Regression in a page or overlay · Authorized values | boundary and pixel tests, all boards, catalog and token generator |
| [design-system-verification](../../../specs/design-system-verification/spec.md) Reproducible reference coverage | Missing coverage or regression · Repeatable run | boundary and pixel tests, all boards, catalog and token generator |
| [design-tokens](../../../specs/design-tokens/spec.md) Semantic theme | Consistent color resolution · Typography and geometry · Shared state values · Wordmark and bilingual headings · Local fonts and fallback | tokens, token-branches, typography, boards and computed weights. Compact weight differs |
| [design-tokens](../../../specs/design-tokens/spec.md) Wheel color provenance | Historical palette · Preserved artwork · Local wheel typography · Font failure | tokens, token-branches, typography, boards and computed weights. Compact weight differs |
| [design-tokens](../../../specs/design-tokens/spec.md) Application paper background | Consistent canvas · Administration | tokens, token-branches, typography, boards and computed weights. Compact weight differs |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Production navigation | Guest starts tasting · Returning user | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Localized interaction | Locale switch · Small viewport | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Bilingual controls and language preference | Returning visitor · Unavailable browser storage | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Responsive page layout | Desktop header · Reflow and zoom · Short viewport and on-screen keyboard | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Guest home | First visit · Returning guest · Narrow guest home | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Shared navigation drawer | Member destinations · Drawer size and overflow · Guest and unresolved sessions · Keyboard and touch navigation | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Header account controls | Open profile · Profile placement · Close or sign out · Bilingual controls | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Shared application presentation | Common shell · Overlay and recovery parity · Public and unavailable results · Preserve the wheel · Consistent labels across wheel views · Consistent projection lettering and responsive tabs | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Ukrainian infusion terminology | Ukrainian workspace · Count forms · Accessible review and editing · Retain context | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) List archive drawers | Reach and dismiss · Private data and failures | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [frontend-compatibility](../../../specs/frontend-compatibility/spec.md) Privacy drawer | Owner manages privacy · Confirm or recover · Draft without a saved result | document, browser, tokens, responsive, route manifest and Compose checks. No physical device or production run |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Infusion controls | Skip to five · Out of range | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Occurrence selection | Repeat honey · Remove chip · Change language | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Matrix editor | First enable · Correction · Navigate between ranges · Compact range navigation · Incomplete assignments · Operate a cell · Keep an aroma or remove it · Dismiss or commit across ranges · Narrow and translated layouts | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Reversible toggle | Enable again · Deliberate removal | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Infusion panel | Responsive tracking controls · Tracking off · Track and compare · Empty number and corrections · Phone shortcuts · Compact groups | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Live choice chips | Compact groups · Remove one occurrence · Language switch · Unnumbered choice | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Empty current infusion guidance | First and skipped infusions · Remove the final occurrence · Correct assignments | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Crowded selection tray | Crowded reference · Translation and overflow | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [infusion-selection](../../../specs/infusion-selection/spec.md) Independent strength per aroma occurrence | Repeat an aroma · Suspend and resume tracking · Assign a previously unnumbered aroma · Remove the last occurrence | Tracking, groups, assignmentControls, intensity, tracking, app and phone |
| [tasting-drafts](../../../specs/tasting-drafts/spec.md) Start and recovery | Refresh after a catalog update · Explicit second start · Storage unavailable | drafts, continuity, draft, auth, save, tracking and privateLists |
| [tasting-drafts](../../../specs/tasting-drafts/spec.md) Offline continuation | Offline selection · Offline save | drafts, continuity, draft, auth, save, tracking and privateLists |
| [tasting-drafts](../../../specs/tasting-drafts/spec.md) Ownership transfer | User signs out · Existing account draft · Failed sign-in | drafts, continuity, draft, auth, save, tracking and privateLists |
| [tasting-drafts](../../../specs/tasting-drafts/spec.md) Start from a guest wheel choice | Exploring before a start · Direct first pick · Existing work · Preview becomes stale · Local persistence fails | drafts, continuity, draft, auth, save, tracking and privateLists |
| [tasting-drafts](../../../specs/tasting-drafts/spec.md) Recover optional aroma intensity | Offline observation and recovery · Storage failure and concurrent edits · Transfer and replacement · Pending save and older drafts | drafts, continuity, draft, auth, save, tracking and privateLists |
| [tasting-drafts](../../../specs/tasting-drafts/spec.md) Local draft lifetime and erasure | Expiry boundary · Clear current work · Failed operations · Unresolved submission | drafts, continuity, draft, auth, save, tracking and privateLists |
| [tasting-history](../../../specs/tasting-history/spec.md) Personal timeline | Combined filters · No matches · Metadata correction | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Taste again | Fresh session · Archived tea | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Recoverable deletion | Access from history · Undo deletion · Cancel emptying · Confirm emptying | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) History first on member home | Scan recent records · Desktop history frame · Narrow history and long labels · Empty history · Phone history frame | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Single-line filter bar | Initial state and criteria · Combine and revise · Overflow and no matches · Paging and translation · Remove an applied criterion | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Tasting cards | History chip layout · Date and detail · Complete flavor list · Optional data and correction | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Versioned choices in timeline results | Catalog drift · Per-record isolation | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Owner review actions | Actions in the saved workspace · Correct a filtered result · Cancel or fail · Retain owner safeguards · Existing Share and trash actions | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Staged history filter editing | Wide editor · Dismiss or reset · Phone sheet and reflow · Invalid bounds | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) No matching tastings | Recover without losing the draft · Distinguish loading and failure | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Card and detail continuity | Same tea across three infusions | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-history](../../../specs/tasting-history/spec.md) Bounded trash review and confirmed purge | Invalid batch · Large confirmation · Interrupted purge · Incomplete bin | history, historyFilters, historyViews, privateLists, review, share and server query tests |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Three synchronized tasting views | Move from tasting to inspection and back · Preserve the working infusion · Consistent header across tasting and review · Preserve the drawing area · No available view group | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Stable wheel coordinates | Original wheel and equal distances · Gaps and repeated identities · First infusion shares the wheel plane · Missing first infusion | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Five intensity levels and the level 4 fallback | Mixed strengths in one infusion · Unequal strengths over time · Clear a value or open an older record | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Mist Study contours | One rounded valley · Sparse return · Colour over time | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Projection tracing panel | Trace a repeated aroma · Inspect one infusion · Read and play a long tasting | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Incomplete and untracked tastings | Tracking disabled · No drawable aromas | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Legible and operable projections | Read the tower · Inspect small and overlapping targets · Control the camera | profile unit, catalog, parity, live and review suites |
| [tasting-profiles](../../../specs/tasting-profiles/spec.md) Continuous view transitions | Direct and interrupted transitions · Reduced motion or unavailable renderer | profile unit, catalog, parity, live and review suites |
| [tasting-sharing](../../../specs/tasting-sharing/spec.md) Owner-issued link | Repeated request · Unauthorized generation · Private management · Concurrent operations | share, review-routes, profile-review, profile-parity and server grant tests |
| [tasting-sharing](../../../specs/tasting-sharing/spec.md) Public result | Note consent · Anonymous visitor · Public modification | share, review-routes, profile-review, profile-parity and server grant tests |
| [tasting-sharing](../../../specs/tasting-sharing/spec.md) Link lifecycle | Revoke and reissue · Trash and restore · Permanent deletion | share, review-routes, profile-review, profile-parity and server grant tests |
| [tasting-sharing](../../../specs/tasting-sharing/spec.md) Public review presentation | Anonymous or signed-in visitor · Previously visible result becomes unavailable · Shared layout on desktop and phone · Anonymous inspection and revocation | share, review-routes, profile-review, profile-parity and server grant tests |
| [tasting-sharing](../../../specs/tasting-sharing/spec.md) Public aroma intensity | Anonymous review · Access follows the tasting | share, review-routes, profile-review, profile-parity and server grant tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Explicit save | Guest cancels after login · Select tea · Missing data · Guest details · Save from the workspace · Phone action while Details is collapsed · Pending phone save · Guest footer | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Versioned observations | Retired since start · Foreign leaf | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Mode-specific parameters | Tracked save · Disabled at save · Restore before saving · Invalid input · Current brewing fields · Return to an invalid measurement | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Atomic submission | Lost response · Partial failure | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Metadata corrections | Rewrite attempt | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Inline tasting details | Desktop details and save footer · Reflow during entry · No tea selected · New tea · Unavailable tea · Optional rating | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) In-place save recovery | Offline and validation failures · Pending or lost response · Conflicting save | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-storage](../../../specs/tasting-storage/spec.md) Optional intensity in observation groups | Mixed values and historical catalog · Visible mode only · Missing values and old clients · Save after a reset · Invalid map · Replays and corrections | save, drafts, metadata, tea, privateLists and server submission tests |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Live highlighting | Pick and remove · Switch infusion | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Historical wheel | Redesign and catalog drift · Explore history | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Historical filtering | Shared aroma | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Saved tasting workspace | Wide review · Reading a saved tasting · Rollers and artwork · Compact review · Intermediate and short screens · Unavailable historical wheel · Inspect saved profiles | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Linked review summaries | Combined view · Individual view · Partial or missing measurements · No measurements anywhere · Choice identity and untracked results · Language, identity and ordering · Carry a review selection through both projections | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Concentric wheel labels | Reading around the wheel · Language and available space · Selecting a curved taste word · Review after catalog edits · Matching category weights · Room for radial aromas · Consistent choice emphasis | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Deep paper grain on the tasting wheel | Consistent grain at both sizes · Inner character grain · Interactive wheel · Historical palette · Missing paper asset | layout, review, profile-review, app, intensity, publication and print |
| [tasting-wheel](../../../specs/tasting-wheel/spec.md) Read-only strength in saved results | Review repeated aromas · Unnumbered result and older records · Different levels of detail | layout, review, profile-review, app, intensity, publication and print |
| [tea-collection](../../../specs/tea-collection/spec.md) Private tea collection | Minimal tea · Validation · Ownership isolation | tea, collection, privateLists, save and server tea tests |
| [tea-collection](../../../specs/tea-collection/spec.md) Controlled tea types | Type added | tea, collection, privateLists, save and server tea tests |
| [tea-collection](../../../specs/tea-collection/spec.md) Historical references | Correction · Archive | tea, collection, privateLists, save and server tea tests |
| [tea-collection](../../../specs/tea-collection/spec.md) In-place collection management | Browse · Desktop collection frame · Add and cancel · Edit in context · Preserve an undisplayed harvest year · Narrow list | tea, collection, privateLists, save and server tea tests |
| [tea-collection](../../../specs/tea-collection/spec.md) Archived tea visibility | Archive from a row · Inspect archived teas · Restore a tea · Archive request isolation | tea, collection, privateLists, save and server tea tests |
| [tea-collection](../../../specs/tea-collection/spec.md) Complete personal tea lists across pages | More teas than one page · Interrupted or stale load | tea, collection, privateLists, save and server tea tests |
| [wheel-catalog](../../../specs/wheel-catalog/spec.md) Initial catalog | Seed twice | publication, profile-review, historical wheel, schema, seed and Django tests |
| [wheel-catalog](../../../specs/wheel-catalog/spec.md) Immediate publication | Reorganize the wheel · Invalid structure · Concurrent editors | publication, profile-review, historical wheel, schema, seed and Django tests |
| [wheel-catalog](../../../specs/wheel-catalog/spec.md) Retirement and restoration | Retire a branch · Restore a branch | publication, profile-review, historical wheel, schema, seed and Django tests |
| [wheel-catalog](../../../specs/wheel-catalog/spec.md) Pinned catalog lookup | Resume after rename | publication, profile-review, historical wheel, schema, seed and Django tests |

## Phase 1 review

The inventory in `frontend/verification/architecture/continuity/expected.json` has nine route entries, 222 stories, 60 visual exports, 10 overlays, 19 hashed boards and case names by runner. Tests include 147 unit cases after characterization. All 147 ran successfully. The inventory includes 275 static catalog checks and 100 gateway journeys.

- In `frontend/ARCHITECTURE.md`, the history example keeps the pending criteria with the filter UI. The contract no longer needs a component dependency in the proposed structure. The shared HTTP contract distinguishes an empty response. Read size and purge batch size have different owners. The guide places shared controls in elements and retains framework exports.
- In `verification/architecture`, separate source collection, graph resolution and identity comparisons keep each failure local. The graph consumes canonical targets. A null result means a missing local file. An undefined result identifies an external module. The coverage check compares occurrences and rejects skipped results. The tools use ESM and the TypeScript compiler API. No new TS suppression is necessary. Manual review still owns the quality decisions.
- The frozen scan found six directory violations and five cycles. These involve Drafts and Metadata, profile geometry and wash, Result and review data, HistoryFilters and Timeline, and Timeline and HistoryResults. Individual exceptions expire with each move. CI checks the local rules. Remote branch protection is unconfirmed.
- Clean archive of c5bdcac passed the architecture check with Node 24 and the committed lockfile. In isolated copies the same CI entry failed for eight files, a new Timeline dependency on Save, a missing continuity case, an incorrect guide link, either absent skill and a stale allowance. It passed again when restored. The initial archive excluded the ignored coverage directory. The tracked register and scripts fix that error. The initial comparison looked for Playwright results at the wrong level. The corrected reader checks each configuration directory.
- Resolved proposal, design and task instructions each include the two scoped rules. Apply retained frontend and backend guidance. Both Next blocks and UI choice rules remain unchanged. The architecture fixtures cover order, location, naming, limit thresholds, resolution, directed dependencies, cycles, missing and skipped identities and one-way transitions.
- Phase 1 gate passed on c5bdcac. No production source changes. The combined command passed 17 rule tests, 147 unit tests, 275 catalog checks, 19 boards, production build and all coverage comparisons. Browser discovery retained all 100 names.

## Source discovery and contracts

- The transitional Vitest include and Storybook globs cover both trees. A temporary alias probe ran once alongside 147 existing cases. The native control probe failed as intended. The TypeScript symbol checker found all visuals in 222 stories and flagged Button with an empty index. Node server cases ran. Browser cases remained separate.
- Compose reloaded a temporary global CSS variable in an open tab on ports 8462, 8463 and 8461. The callback listener used port 8464 instead of the occupied host port 3000 and returned a 302. Checked restoration after each probe. No real OAuth exchange. The runner stage copies standalone output, static files and public assets only.
- `src/shared/http` separates JSON requests from body-independent writes. The first requires a response, the second accepts 204. The error preserves status, detail and fallback text. The cursor reader checks unknown envelopes and IDs while the endpoint owns the row payload. The separate purge limit stays local. HTTP and private-list tests passed, including repeated cursors, duplicates, cancellation and three purge batches.
- `src/shared/hooks` owns resize and cleanup. `src/shared/i18n` keeps generic translation and locale functions. Domain labels stay with their visual callers. English and Ukrainian fixtures resolved in the deployment script. Existing draft tests exercise unavailable storage. No new storage abstraction was necessary.
- `src/domain` owns the tea, wheel, profile and tasting contracts. Form controls consume those types. Geometry and wash read Plane from a separate file. Selection reconciliation stays pure and the React controller keeps its effects in the design system. The typed payload preserves optional keys. Only the wheel validator traverses the pinned tree. Tests cover invalid versions, untracked fields, measurements, folds, projection and immutable review.
- Full verification passed with 149 unit cases, all recorded catalog, route and board identities and 100 discovered journeys. Backend verification passed all stages again after the locale lookup edit. HTTP comparisons and 102 Django tests retained their baseline results.

## Design system review

- `src/design-system/elements` owns the controls under the original Atoms titles. Each compound control has its own folder. Shared classes, scroll decorations and CSS retain their original semantics. The main entry still exposes the documented visual API. Secondary entries keep the wheel lazy and isolate the theme, overlays, shared fields, profiles and read-only result.
- `organisms/ProfileScene/useStage.ts` owns canvas effects, input, focus and camera state. The view handles fallback and controls. Projection, hit testing, motion and painting stay separate. `AromaCircle/useIntensity.tsx` checks event targets and maps keys to literal strengths. The existing Avatar image suppression preserves the external profile image and fallback rendering.
- The verification uses real indexed components and unchanged references. The 22 gateway cases for print, intensity, tokens and profile live, parity and review passed. The live catalog loaded 36 combinations, including the foundations, dialog, tooltip, profile controls, profile scene and public composition. No proprietary provider or physical device test was run.
- Design system cutover at b1ead49. The first combined run exposed two additional overlay names. Keep Dialog and Menu in the main entry. A separate internal adapter restores the original set of 10 overlays. Verified exact sets again. All dependent checkpoints include this correction.

## Features

Each checkpoint has a clean source snapshot from the same frontend worktree. The Git archive isolates the production build and reports from later edits. The live catalog and disposable gateway use the working files for that checkpoint.

- History at de4ea1b passed combined verification, 10 history and private-list journeys and 36 live examples. `features/history/types/history.types.ts` breaks the Timeline and filter cycle. The filter model distinguishes reversed dates from an empty result. The control checks the key before looking up choices. `useHistory` owns paging and ignores late responses. The route supplies Start and the member key. The purge service retains the confirmed ID snapshot through independent batches of 100, 100 and 1. Browser cases cover cancellation, re-confirmation and the trash bookmark.
- Collection at ddbce48 passed combined verification, five journeys and 20 live examples. `features/tea-collection/hooks/useCollection.ts` ignores late responses and keeps archive loading, failure and empty results distinct. The member key resets the editor on identity change. The service distinguishes edits from archive commands through a typed payload. The collection editor preserves its three fields. The inline form keeps its separate year and validation behavior.
- Account at 379cb07 passed combined verification, 20 auth and draft journeys and 20 live examples. `features/account/hooks/useSessionState.ts` owns identity sequencing, focus and cross-tab refresh. Undefined means unresolved. Null means guest. SessionProvider still posts the CSRF form and return path. The before and after logout callbacks isolate storage from identity. Storage failure leaves server logout available. Pending drafts survive cleanup.
- Tasting at 0662112 passed combined verification, 43 journeys and 32 live examples. `features/tasting/services/drafts.ts` owns the storage key, schema, lock and compare-and-swap. `hooks/Drafts.tsx:192` initializes an empty verified slot once. Repeating the effect on each function identity change could start a second tasting. The retained dependency suppression limits this effect to the route, records and error. The tests cover guest claim, collisions, stale tabs, navigation, discard and logout.
- `features/tasting/models/selections.ts` separates pick and intensity changes from the display rows. AssignInfusions names incomplete and occupied groups. Tracking retains hidden values and cancels unconfirmed assignments. LiveWorkspace delegates resizing and tea lookup to separate hooks. The shell supplies identity and sign-in controls. The phone, keyboard, intensity and profile journeys check active groups after transitions and resizing.
- `features/tasting/services/saveTasting.ts:13` checks the draft owner, ID and revision before recording a pending request. It rechecks the account before the POST and validates the receipt before acknowledgement. `Save.tsx:108` handles a 400 only for that pending revision. A 403 refreshes identity. A 409 or uncertain outcome keeps the pending record. Unit and browser cases cover tracked, untracked and inline tea payloads, invalid measurements, duplicate submission, owner changes, stale revisions and wrong receipts.
- Review at b3b71bb passed combined verification, eight journeys and 16 live examples. `features/review/components/PrivateReview.tsx` owns request lifetime. It narrows unknown failures and supplies update, repeat and trash callbacks. `services/tastings.ts` takes the correction type from the existing parameter builder. The result view cannot initiate owner writes. Tests cover retained edits, archived tea, immutable picks, missing wheels, historic labels, trash navigation and read-only strength.
- Sharing at 18124d5 passed combined verification, 10 journeys and 28 live examples. `features/sharing/services/grants.ts` keeps revision and note consent with grant mutations. `shell/components/Privacy.tsx` supplies recovery operations separately. `PrivacyDrawer.tsx:67` reads once on mount and ignores late replies on close. A read on every callback change could overwrite edits. Tests cover a closed drawer, failures, copying, consent, cancellation and revocation.
- `features/sharing/components/SharedResult.tsx:10` numbers requests across focus and pageshow. Without the sequence check, a late success could reveal a revoked result. An extra regression test reproduces this order. Undefined indicates loading and null indicates unavailability. The token keys the view. Public rendering uses no session or draft provider. Browser checks cover public profile parity and the effect of trash and restore on old links.
- Shell and routes at 45d8c2c passed combined verification, 15 journeys and 28 live examples. `src/pages/_app.tsx` retains document styling and passes account identity into Drafts on private routes. The header composes the session, draft and language controls. The routes retain their default exports for Next, including the trash alias. The document and error handlers preserve the per-response nonce and status. Navigation, locale restoration, guest preview, drawer focus and retained edits passed.

## Integration review

The final implementation is `399c05de6ec19bc9a1f7c9406a29d79c2d556797`.
The remaining change records the checks and task status. Local main stayed at
`e902b865a32f632d0c814690b4bd64e5d701575f`.

### Source, helpers and harness

- [Source ownership](ownership.md) covers every file from the baseline. One unreferenced stylesheet was removed. The register also names the replay test and 121 additional files. Static assets, board references, board checks, tolerances and token CSS are unchanged.
- The grouped suites under `browser`, `tests`, `stories` and `.storybook` retain their cases. The language, login and fixture helpers serve the same scenarios. Only the locale resource path changed in `testing/deployment/privacy.cjs:62`. New prototypes still match the catalog glob outside the pages tree.
- The temporary map confirmed identity parity before removal. At ec89d50 the strict scan, combined command and 100 gateway journeys passed. A production exercise then exposed a missing route stylesheet at `testing/deployment/privacy.cjs:134`. The provider exports pulled screen styles into `_app`. This bypassed client style insertion and its nonce check.
- `src/pages` now imports Home, LiveWorkspace and SharedResult through three public screen entries. The graph rejects imports of these entries from shared providers. `continuity/artifacts.mjs` checks the seven original route stylesheet entries against the Next build manifest. This preserves the client transition without changing the CSP test or policy.
- The final clean archive passed `npm ci` and `npm run verify:architecture`. In a separate copy the same command rejected a root `pages` directory, a cross-feature type reference from a model, eight direct files and a detached HistoryFilters story. The final tree has no migration mechanism, cycles, unowned sources or component exceptions.
- The guide and policy agree on six owners and the limits. Both skills resolve in the root instructions, frontend instructions, guide and OpenSpec context. Frontend Fundamentals governs the four decisions. Google TypeScript Style supplements TypeScript review. Keep Next default exports and existing wire names when a naming preference differs. Backend instructions, the two Next-managed blocks, UI selection and design verification still apply in their original scopes.

### Type review and warnings

- `shared/http/privateLists.ts:39` validates the envelope, unique positive IDs, cursor and page length. The endpoint contract supplies the remaining generic fields. List failure, stale response and pagination tests cover the boundary. The HTTP comparison independently checks the server contract.
- `Save.tsx:158` uses the native invalid event target only when it matches the first invalid control. It needs focus and scroll methods for the phone form. `AromaCircle.tsx:188` uses a DOM click target for containment. Pointer, touch and keyboard tests cover this branch. `ProfileScene.tsx:66` extends CSS properties for the two projection variables. The scene and parity tests cover both views.
- LoginControls and LangControls retain string translations for the fallback name and tooltip. The English and Ukrainian catalog and language journeys cover them. `Avatar.tsx:6` retains the native image for the external provider URL. The production exercise checks the permitted avatar origins. Drafts and PrivacyDrawer account for the two hook suppressions reviewed above.
- The final 351-source scan reports 55 advisory findings. Six components exceed 200 lines. AromaCircle (292) and Result (243) keep the wheel and read-only presentation together. HistoryFilters (205), PrivacyDrawer (291), LiveWorkspace (271) and Save (267) retain one form or view after extraction of their models, requests and effects. None exceeds 300.
- Forty-six functions exceed 50 lines. These include rendering loops, focus handling, form sections and component bodies. Keep each canvas setup with its cleanup and each interaction with its state. Revisit these functions when changing those responsibilities. The three width warnings cover the design system (11 directories), its organisms (8) and tasting components (8). Each child has a named responsibility. All direct source file limits and depth checks pass.
### Candidate checks

The reference host used Node 24.17.0, npm 11.13.0, Vitest 4.1.12,
Storybook 11.0.7, Playwright 1.66.1, Python 3.12.2 and OpenSpec 2.4.1.

| Check | Result and comparison |
| --- | --- |
| `npm run verify:architecture` | 17 rule tests passed on a clean archive. The strict scan passed. No blocking findings. |
| `npm run verify:frontend` | Passed in a second clean archive with `npm ci`. Lint, presentation rules, TypeScript, token freshness, unit cases, static catalog, accessibility, boards, Next build and case checks passed. |
| Unit cases | All 146 originals, one pre-move replay, two HTTP, three save and one late public response passed. All 153 names were discovered and executed. |
| Catalog | All 275 cases passed. The index retains 222 story IDs, 60 visual exports and 10 overlays. All 19 board comparisons passed with the original references and tolerances. |
| Routes | All nine entries match the base manifest byte for byte. All seven original stylesheet entries occur in the production build. The wheel still uses a client-only import. |
| `npm run verify:journeys` | All 100 gateway journeys passed with mock OAuth. The inventory compares the actual results with each registered journey. |
| `python3 testing/backend/verify.py` | All 16 stages passed. The text of the report matches the baseline. This includes 47 harness tests, 180 requests, 23 operations, 112 routes, 10 model snapshots, nine migrations and 102 Django tests. |
| `python3 -B testing/deployment/privacy.py` | The local standalone production build passed report-only, enforce and report-only rollback. Each mode checked 30 unique documents. No application violations or page errors occurred. |
| Disposable development stacks | A CSS variable appeared in an open tab and disappeared after restoration in the default, callback and test configurations. The callback returned 302. The final change to route imports did not alter mounts or discovery. |

The browser and frontend suites recorded no missing, skipped or failed cases.
There is no change to the backend code, fixtures under `testing/backend`,
reference revision, empty findings list or existing specifications.
The frontend uses the same server revision throughout.

I also loaded the standalone application from `e902b86` in Chromium against
the disposable gateway. I changed the frontend in the same browser origin
and kept the stored data and server session. A guest resumed the same selection
with identical local storage bytes. A member saved a tasting with a new tea.
I dropped the first response after the server accepted the request. The
candidate restored the locked draft without changing its bytes. Retry sent
the identical body, received the original receipt, kept one matching tea and
cleared the matching slot.

### Live catalog

I used `npm run storybook` with production components and local fixtures.
Each ID below ran in English and Ukrainian at 1440 × 900 and 390 × 844.
The list contains 46 unique stories and 184 combinations. It covers loaded,
empty, pending, failure and unavailable states. The static suite and gateway
journeys supply the keyboard, focus, touch, localization, resize and navigation
assertions. The production exercise also checked focus restoration and tab order.

**Design system**

`foundations-tokens--overview`, `atoms--button`, `organisms-paper-dialog--plum`, `organisms-overlays--tooltip`, `molecules-profile-controls--tabs-and-panels`, `organisms-profile-scene--tower`, `templates-profile-workspace--member`, `pages-history--comparison`, `pages-review--public`.

**History**

`organisms-historyfilters--board-11`, `organisms-historyfilters--board-15`, `pages-history--desktop`, `pages-history--phone`, `pages-history--drawer`, `pages-history--loading`, `pages-history--failure`, `pages-history--no-results`, `pages-history--bin-empty`.

**Tea collection**

`pages-history--tea-list`, `pages-history--tea-restore-failure`, `pages-history--tea-archive-empty`, `pages-history--tea-archive`, `pages-live-tasting--inline-tea`.

**Account**

`pages-history--guest`, `pages-history--profile`, `pages-live-tasting--guest-sign-in`, `pages-live-tasting--guest-sign-in-session-failure`, `molecules-provider-actions--sign-in`.

**Tasting**

`pages-live-tasting--change-infusion`, `pages-live-tasting--deep-grain`, `pages-live-tasting--aroma-intensity`, `pages-live-tasting--pending`, `pages-live-tasting--tracking-off`, `pages-live-tasting--spring-profile`, `pages-selections--workspace`, `pages-selections--empty`.

**Review**

`pages-review--saved-workspace`, `pages-review--correction-failure`, `pages-review--spring-profile`, `organisms-profile-scene--missing-wheel`.

**Sharing**

`pages-privacy--active`, `pages-privacy--notes-visible`, `pages-privacy--private-and-empty`, `pages-privacy--pending-save`, `pages-privacy--retry`, `pages-review--public`, `pages-review--public-unavailable`.

**Shell**

`pages-history--guest`, `pages-history--drawer`, `pages-history--desktop`, `pages-history--profile`, `pages-history--tea-list`, `pages-live-tasting--deep-grain`, `pages-review--public`.
I compared the rendered pixels of the same 184 combinations at `e902b86`
and `399c05d`. The first capture matched 159 combinations exactly. I repeated
25 after the story interactions and animations settled. For the privacy views
I used the same port because the displayed share URL contains the origin.
One desktop pending-save capture still differed by 20 pixels along the drawer
edge. It matched on a second capture. Each of the 184 pairs produced a
pixel-identical result. No production code, fixture, tolerance or reference
changed during these comparisons.

### Scenario reconciliation and limits

The table above indexes all 126 requirements and 411 scenarios in the 18
base capabilities. The architecture delta adds seven requirements and 24
scenarios. Ownership, wiring and quality review use the guide, review notes,
fixture tests and isolated failure checks. The continuity register and runtime
checks cover the behavior of the migrated paths. The original, intentionally
temporary transition checks remain in the phase one commits only.

- The header and drawer still compute to Shippori Mincho 700. Display text uses 500.
  The [design token requirement](../../../specs/design-tokens/spec.md) specifies 500
  in both contexts. The [verification guide](../../../../frontend/verification/README.md)
  records 700 for the compact form. The refactor preserves the base appearance.
  A separate decision is necessary before claiming full conformity.
- Browser checks used Chromium, simulated phone viewports and touch input.
  They do not prove behavior on physical devices, with live identity providers
  or in external staging. The release restrictions remain in effect.
- The pull-request job is committed. Hosted CI and branch protection were not
  changed remotely. Backend source references in the older security report
  still include six obsolete paths after the backend move. Only frontend links
  were in scope. An untracked backend design proposal appeared on the original
  checkout during verification. Main and the shared API stayed unchanged.
- `openspec validate --all --strict` passed for all 21 items in this worktree.
  Validation checks the specifications and changes. It does not execute the
  behaviors described by every scenario.

## Code style review

The comparison starts at `813d2b5`. The frontend owners retained their modules,
public interfaces and design system. The review covered 364 hand-written script
and CSS files in the application, stories, tests, configuration and verification tools.
Prettier initially reported 66 files. ESLint found additional issues, including
duplicate imports, missing space after imports and chained local declarations.

The review applied Frontend Fundamentals first and Google TypeScript Style second.
The [style guide](../../../../frontend/ARCHITECTURE.md#code-style) records the conventions.
The [advisory review](advisory-review.md) links to the updated locations.

| Decision | Change and reason |
| --- | --- |
| Readability | Separate imports, declarations, effects, handlers, test cases and CSS rules. Name the [tint width calculation](../../../../frontend/src/domain/profile/geometry/wash.ts#L47) so the drawing loop shows how it uses the angle. |
| Predictability | Retain the same events, storage keys, request sequence and visual states. Keep [filter submission](../../../../frontend/src/features/history/components/HistoryFilters/HistoryFilters.tsx#L53) separate from invalid-date focus. |
| Cohesion | Keep [refresh](../../../../frontend/src/features/history/hooks/useHistory.ts#L54) with the other history actions. Keep the [live workspace](../../../../frontend/src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx#L42) pane commands together. |
| Coupling | Keep the [grant options](../../../../frontend/src/features/sharing/components/PrivacyDrawer/useGrant.ts#L43) private to the drawer. Name the inputs at the call site so their order is immaterial. |
| TypeScript | Mark type imports explicitly. Give each local binding its own declaration. Keep the original public prop names and defaults. Add no suppressions. |

### Checks after formatting

- A clean Node 24 installation of the locked dependencies passed the commands
  in the [pull request job](../../../../.github/workflows/frontend-architecture.yml).
  A malformed sample triggered formatting and lint diagnostics. Hosted CI was not run.
- `npm run verify:frontend` passed formatting, lint, type checking, 17 architecture
  tests, 157 unit tests, 275 Storybook checks, 19 boards, the production build
  and all continuity checks. The same 33 function and three directory advisories remain.
  There are no component-size warnings. The limits and coverage register are unchanged.
- `npm run verify:journeys` passed all 100 gateway journeys with mock sign-in.
  `python3 testing/backend/verify.py` passed, including 47 harness tests and
  102 application tests. `python3 -B testing/deployment/privacy.py` passed the
  local production browser checks and rollback.
- The [46 live stories](#live-catalog) ran in both languages and both viewport sizes.
  The initial comparison matched 181 of 184 pairs pixel for pixel.
  Three pairs differed at control edges. They were `pages-live-tasting--inline-tea`
  on desktop and `pages-privacy--notes-visible` and `pages-privacy--pending-save`
  on the phone, all in English. A repeat with GPU rasterization disabled on both
  revisions matched all three pairs exactly. Text, element bounds and sampled
  computed styles also matched. No visual references or tolerances changed.
- Verification used Chromium and simulated phones. Physical devices, live sign-in
  providers and external staging were outside the check. The existing compact
  wordmark discrepancy described above remains.

## Single-file components, absolute imports and spacing

The frontend owner applied group 16 to the source at `3480133`.
The [ownership table](ownership.md) lists the current destinations.
The [advisory review](advisory-review.md#review-after-the-directory-and-spacing-changes) explains all nine new size warnings.

### Rules and review

- Readability. Move 81 single-file components to their parent directories.
  Separate each `if` from adjacent statements. Keep each `else` with its `if`.
- Predictability. Next, Storybook and Vitest use the directory aliases in `tsconfig.json`.
  Webpack removes the tilde from CSS URLs. Turbopack uses the full alias.
  Both forms point to the same files.
- Cohesion. Keep each dedicated story, test, style and private helper with its component.
  Keep grouped stories in `stories`. No directory exceeds seven direct source files.
- Coupling. Require absolute imports inside each module. Keep checks for public entry points,
  dependency direction, cycles and route styles. Native Node tools use package imports.
- TypeScript. Preserve type imports, export names, module order, type narrowing and existing public interfaces.

### Checks

The new rules rejected 81 redundant directories and 648 relative references before the move.
The final scan covers 362 sources. It reports 43 advisories and no errors.
A second formatting pass produced no changes.
A separate syntax check found no missing blank lines at 756 statement boundaries around conditions.

The comparison with `3480133` covered 340 files, including 27 stylesheets.
It compared syntax trees and CSS after resolving the old and new paths.
All 980 local references pointed to the same targets after the moves.
The comparison excluded configuration, the token generator and verification tools.

| Check | Result |
| --- | --- |
| Frontend | 22 architecture tests, formatting, lint, type checks, 157 unit tests and the production build passed. |
| Design | All 275 Storybook checks and 19 visual boards passed. All story and export identities matched. |
| Gateway | All 100 Chromium journeys passed with mock sign-in. |
| Backend | 47 harness tests and 102 application tests passed. All 180 HTTP requests matched the reference. |
| Local production | Browser checks passed in both policy modes and after rollback. No application violations or page errors occurred. |

An initial comparison of board 18 found 917 pixels in columns 25 through 30.
Each channel differed by at most one level. Five isolated repeats and the final full run passed.
The reference images and tolerances stayed unchanged.

### Browser observations

Before the moves, manual checks covered history filters, guest selection, keyboard intensity,
assignment cancellation, multiple infusion ranges, draft recovery and both profile views.
The Ukrainian layout fit a 390 × 844 viewport. Mock sign-in retained the guest selections.
Saving, corrections, public note consent, revocation, trash, restoration, tea edits, archive and repeat tasting worked.
The test records used an isolated database.

After the moves, manual checks covered the history filters, guest resume, keyboard intensity,
reload and the transition between the profile and the wheel.
The local gateway served the updated web container with the original database volume.
The readiness endpoint passed.

Both `main` at `e902b86` and the frontend branch showed a development hydration warning on the language icon.
The server used the `css-` class prefix and the client used `tea-`.
The compact wordmark still uses weight 700. The [token specification](../../../specs/design-tokens/spec.md) specifies 500.
The migration preserved both behaviors. The [hydration fix](#language-switch-hydration) addresses the warning.
These local checks exclude physical phones, live identity providers and external staging.

## Comparison with the updated backend

The frontend branch is `codex/enforce-frontend-architecture`.
Its original base was `e902b865a32f632d0c814690b4bd64e5d701575f`.
During the review, `main` advanced to `ae947892f44f65215bb42007458f1fb4cc7ed93b`.
The frontend code under review is `7904d1528e6940810321ffb817d58bc0b7d60695`.

The update changed backend configuration, account access, tasting operations, sharing, wheel seeding and verification.
It kept the frontend, gateway, mock sign-in fixture and HTTP reference files unchanged.
The changes to `openspec/architecture.md` applied cleanly in a disposable copy.
The local frontend branch keeps its original backend.

| Frontend caller | Check against the updated backend |
| --- | --- |
| Account session and draft loader | Check mock login, account changes, logout and the current wheel. |
| History and tea collection | Check filters, pagination, corrections, archive, trash and restore. |
| Save and review | Check session ownership, retry after a lost response and saved infusion values. |
| Sharing and public review | Check note consent, link revocation and access after trash and restore. |

Use separate Compose projects, test identities and databases for each frontend version.
The combined copy used the frontend from `7904d15` and the backend and backend tests from `ae94789`.
The backend check passed all 17 stages, including 99 harness tests and 135 application tests.
All 180 HTTP requests, 23 operations, 112 routes and 10 model snapshots matched the reference.
The inventory covered 438 scenarios. An inventory count cannot establish behavior for each scenario.

Both versions passed all 100 gateway journeys with mock sign-in. The test names and counts matched.
Local production checks passed with the updated backend, including rollback.
The browser reported no application policy violations or page errors in those checks.
No external staging or live provider checks ran.

## JSX, loop spacing and scoped styles

Group 17 uses the frontend at `f66c953` as its starting point. The frontend owner
kept the Pages Router, design system, translations, storage and request contracts.
The [ownership table](ownership.md) identifies the files added to each area.

### Decisions and checks

- **Readability.** The formatter separates loops and guards from adjacent statements.
  The fixture checks all five loop forms, consecutive guards and a second format pass.
  The JSX check identified 197 inline functions in application code, 101 in stories
  and 18 in tests. The final scan found none. Named handlers and list construction
  now precede the markup that uses them.
- **Predictability.** The component or item renderer closes over the same selection,
  draft or row. Event handlers still initiate mutations. The dialog owns staged
  assignments and focus after row removal. The parent still controls pending saves,
  retry, filter submission and confirmation.
- **Cohesion.** Four outer JSX blocks exceeded 100 lines. AromaCircle delegates
  category bands and family labels. ProfileScene delegates infusion markers.
  AssignInfusions delegates one row. Save delegates tea selection and inline editing.
  Smaller units now handle filter fields, brewing inputs, draft errors and privacy
  confirmation. The largest remaining JSX block spans 72 lines in ProfileScene.
- **Coupling.** Live tasting and review share PaneSwitch. Their owners supply state
  and actions. The shared styles under `design-system/styles/layout` serve controls
  and compositions used by multiple screens. The shell and features own the
  remaining view styles. The global sheet went from 736 lines to 38. It contains
  document defaults and the page background import.
- **TypeScript.** The review covered event targets, optional callbacks, discriminated
  props, named exports and effects. The new views use existing draft, wheel, profile
  and tea types. Sign-in uses SignInProvider. Corrections use the result of the
  existing parameters function. Public exports and request schemas stayed intact.
  No new type suppression or component exception was necessary.

The first check failed on inline JSX functions and global view selectors. Fixtures
accept named handlers and scoped styles. They reject functions in props, list
expressions and objects, and detect nested media rules. A 100-line JSX block passes.
A 101-line block produces one warning. The guide and policy use the same threshold.

A first visual comparison found differences in the stars and infusion headings
on boards 1, 10, 16 and 18. The design system now supplies those styles without
duplicate overrides. The development server dropped class names composed from
global names. At 360 × 740 the document height increased to 788 pixels. Explicit
class names alongside module classes restored the selectors used for responsive
layout, focus and browser checks. The final checks kept all references, tolerances
and discovery requirements unchanged.

### Verification

The isolated copy contained the changed frontend files and excluded an independent
Storybook prototype in the shared checkout. The development stack on port 8080
used the source mount. The application database stayed separate from browser tests.

| Check | Result |
| --- | --- |
| Architecture | 25 fixture tests passed. The scan covered 382 sources. No errors, component-size warnings or markup warnings remained. |
| Advisory review | 47 production functions exceed 50 lines. Handlers, renderers and effects remain close to their state. The design system has 11 role directories. Each directory meets the seven-file limit. |
| Frontend | Formatting, lint, type checking, 157 unit tests, 275 catalog checks, 19 unchanged visual boards, production build and discovery passed. |
| Discovery | All 9 routes, 222 stories, 60 visual exports and 10 overlay exports remain. All 7 required routes with separate CSS remain. The Library stylesheet adds a separate style asset for `/collection`. |
| Branch gateway | All 100 Chromium journeys passed with mock sign-in. |
| Branch backend | 47 harness tests and 102 application tests passed. The local production browser check passed through policy enforcement and rollback. |
| Local development | An anonymous visitor started a tasting and switched the phone panel. One wheel with 142 choices remained visible through 1280 × 800, 360 × 740, 740 × 360 and 390 × 844. Document height matched each viewport. |

Nine more functions now exceed 50 lines. Infusions and ReviewSelections keep
selection handlers with their rows. LoginControls, LangControls, Home and
PrivateReview keep actions with the state they use. AssignmentRow and TeaPicker
each own one part of a form. Splitting them again would require passing the same
state to more children. The drawing loop in wash.ts shares one canvas state and
depends on the order of its steps.

The live Storybook checks covered Assign infusions / Editing, Live tasting /
Inline Tea and Ukrainian, Profile scene / Levels and Tower, HistoryFilters /
Board 15 and Privacy / Active. A checked cell stayed checked across a range
change. Removing a row moved focus to the next removal button. The tower displayed
six markers and a click selected the requested infusion. No page errors occurred.

### Additional visual comparison

I compared the [46 catalog fixtures](#live-catalog) before and after the change,
in English and Ukrainian at 1440 × 900 and 390 × 844. The comparison used
local static builds, a fixed clock, reduced motion and the same Chromium settings.
It found changes outside the reference boards. The tea list now defers to the
ListingLayout inset. The compact navigation style applies to the header link.
The public heading retains its own size. The profile tabs retain the inset focus
outline. PaneSwitch keeps the separator and space in separate text nodes.

On the final pass, 178 of 184 pairs matched pixel for pixel on the first capture.
The remaining six each produced an exact match on repeat. The provider tooltip
case varied across repeats. No baseline, pixel tolerance or coverage entry changed.

### Comparison with main

The [earlier comparison](#comparison-with-the-updated-backend) tested the preceding
frontend at `7904d15`. Its source is identical to `f66c953`. Both comparisons used
backend `ae947892f44f65215bb42007458f1fb4cc7ed93b` from main in disposable copies.
The new copy used that revision for `backend/` and `testing/backend/`.
It kept the frontend branch's locale path in the deployment browser check.
The initial copy included the old locale path from main. The production exercise
passed after I restored the branch's existing caller in the copy.

The main backend passed 99 harness tests and 135 application tests. All 180 HTTP
requests, 23 operations, 112 routes and 10 model snapshots matched the reference.
The inventory recorded 438 scenarios. The inventory alone does not verify each
scenario. No backend code, HTTP operation or migration changed on this branch.

A first gateway attempt timed out while opening the local drafts menu. The
complete rerun with a fresh mock database passed all 100 journeys, including the
same cleanup case. The targeted checks for account cleanup, collection, live and
saved profiles, responsive views and tokens also passed all 19 cases.
The final gateway run passed all 100 journeys again. The local production check
with the updated backend passed in report-only mode, with enforcement and after
rollback. It recorded no application policy violations or page errors.

These checks used Chromium, simulated phones and mock providers. They do not
establish live provider behavior or staging approval. The previously recorded
development warning for the language icon still reports different server and
client class prefixes. The compact wordmark discrepancy also remains.

## Verification of the 48 warning review

The frontend owner compared the [48 warnings](advisory-review.md#decisions-by-source)
at `658866c` with the revised source. The [ownership table](ownership.md#additional-files)
lists the new modules. The design system and domain changes preceded the feature changes.
All public APIs, routes, translations, tokens, styles and HTTP requests retain their contracts.

### Checks

The full tests used a disposable copy with the same `frontend/src` files as the working tree.
The copy excluded a separate untracked Storybook prototype. The gateway used a separate
database, mock providers and a local test administrator. The development stack stayed on port 8080.

| Check | Result |
| --- | --- |
| Architecture | All 25 fixtures passed. The isolated scan covered 386 sources. The working tree scan covered 398. Both reported 31 long functions and one wide directory. |
| Source quality | Prettier, ESLint, import boundaries and TypeScript passed in both copies. |
| Unit tests | All 159 passed. The original 157 remain. The two new tests exercise ordered draft writes and stale acknowledgements. |
| Storybook | The catalog retained all 222 stories, 60 visual exports and 10 overlay exports. All 275 checks and 19 visual boards passed. |
| Production | The Next build and all continuity checks passed. All nine routes remain. |
| Gateway | All 100 Chromium journeys passed. They include conflicting tabs, offline drafts, save retries, sign-out cleanup, focus, touch, rotation and profile comparisons. |
| OpenSpec | All 21 items passed strict validation. All 108 tasks are complete. |

The initial focused test command omitted the DOM environment. The rerun with
`--environment jsdom` passed all 104 focused tests. The full suite used the
repository command `npm run verify:frontend`. The gateway used `npm run verify:journeys`.

The local guest check initially targeted the home preview while the tasting route loaded.
The second check waited for `/new-degustation` before selecting Raspberry.
The choice survived a reload. Switching to Ukrainian, removing the choice and resizing
to 390 × 844 passed. The browser reported the existing hydration warning.

### Visual checks

The live Storybook check opened 11 examples without page errors.
The check covered Profile panel / Table and Infusions, Profile scene / Tower,
Live tasting / Inline Tea and Ukrainian, Assign infusions / Editing, Review / All Infusions,
HistoryFilters / Board 15, History / Tea Archive, Privacy / Active and the Intensity Slider.

I also compared the [46 earlier fixtures](#live-catalog) and six additional stories.
The additional stories covered the profile table, infusion list, assignment dialog,
intensity slider, review of all infusions and history bin. The comparison used
the two static catalogs in English and Ukrainian at 1440 × 900 and 390 × 844.

Of 208 pairs, 197 matched pixel for pixel on the first capture.
Ten more matched after a longer delay. Privacy / Pending Save on the English desktop
varied by up to two channel values across 20 pixels at the drawer edge.
Two of three further captures matched exactly. No reference, threshold or test inventory changed.

These checks used Chromium and simulated phones. They exclude physical devices,
live sign-in providers and staging. The compact wordmark discrepancy remains outside this review.

## Language switch hydration

The frontend owner reproduced the warning at `086ea90`. In the development server,
Turbopack bundled one copy of the Emotion context for MUI. Node loaded another for
`DocumentTheme` (`frontend/src/design-system/theme/DocumentTheme.tsx`, lines 10–22).
MUI could not read the document cache. The server used `css-` for the language button
and icon. The browser expected `tea-` with the same style hashes.

| Decision | Review |
| --- | --- |
| Readability | The comment in `frontend/next.config.js`, lines 3–5, explains why the bundlers need different settings. |
| Predictability | Turbopack now bundles `@emotion/react` for both consumers. Webpack already loads both through Node. Forcing the same setting on Webpack reproduced the mismatch in production. |
| Cohesion | The fix stays in the Next configuration. The browser test stays with the theme checks in `frontend/browser/visual/tokens.spec.js`. |
| Coupling | The language control still uses the design system. The fix adds no browser condition, dependency or warning suppression to the component. |
| TypeScript | The configuration and test use JavaScript. No public type, cast or export changed. |

The new test failed on the original server response. It now opens the language menu,
compares the button and icon classes with the response HTML and checks for hydration errors.
All three theme tests passed on the development server and the standalone Webpack build.
The local gateway passed 13 focused tests. The desktop home screenshots matched pixel for pixel.
At 1440 × 900 and 390 × 844, switching to Ukrainian, reloading, opening a tasting and
switching back to English preserved the document style nonce without browser warnings or errors.

The full checks used a copy of `086ea90` with the configuration and test changes.
The copy excluded unrelated work in progress. `npm run verify:frontend` passed all
159 unit tests, 275 Storybook checks, 19 visual boards and the production build.
The architecture scan retained 32 advisories. All 101 Chromium journeys passed
against the isolated gateway, including the original 100. The local production
rehearsal passed in report-only mode, enforcement mode and after rollback.
It recorded no application policy violations or page errors. These checks exclude staging.
