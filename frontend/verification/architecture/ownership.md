# Shell and shared code review

The frontend owns this reorganization. Source paths below start at `frontend/src`.
The original locations refer to `d2b461e` on main.

| Decision | Finding and change |
| --- | --- |
| Readability | `shared/hooks/wheelSize.ts:1` exported a calculation through the hook API. Find `phoneWheel` in `shared/utils/wheelSize.ts` and `useSquare` in `shared/hooks`. |
| Predictability | `shell/components/Home/Home.tsx:13` loads route CSS. Keep Home as a page-only entry in `features/shell` so importing Layout from the shell does not load the home styles. |
| Cohesion | `domain/tasting/contracts.ts:19` and `domain/profile/live.ts:7` depended on the editable draft. Tasting now owns submission, inline tea creation, infusion grouping and live profile projection under `features/tasting/models`. The draft and submission stay together because the pending request derives its type from the submission. |
| Coupling | `features/account/hooks/session.tsx:76` and `features/tasting/hooks/Drafts.tsx:43` mixed form and dialog rendering with context access. Their providers now live in `components`. Account passes the logout snapshot from one callback to the next without importing the tasting model. Tasting retains storage, revision checks and cleanup. |

Home, Header and Privacy consume the account, history, sharing and tasting APIs.
Only shell has these cross-feature dependencies. The live and saved workspaces
share wheel layout, profile geometry and measurement formatting. Review and
sharing use the same saved result projection. Each model exposes its own
public API. The design system retains its controls, theme and portal.

## TypeScript and behavior

The existing feature exports remain available. `LogoutCleanup<Item>` ties both
callbacks to the same item type. The session still distinguishes loading, guest
and member. Login, logout, cleanup failure, draft selection and route changes
keep their existing event order. The public route still skips private providers.

The move adds no casts or suppressions. The metric key cast uses the same
`units` object that defines `Metrics`. The wheel validator checks the child
array on entry to the recursive call. Profile geometry checks both infusion
numbers before constructing a wash. The strength tuples and measurement keys
retain their literal types.

## Verification

The inventory changes only seven test paths. All 27 affected cases retain
their names and bodies. Board references and tolerances are unchanged.
Live Storybook inspection covered History Guest, Drawer and Desktop, Privacy
Active, Live tasting Guest Sign In Ukrainian and Spring Profile, Review Shared
Profile and Profile workspace Member at desktop or phone size in English or
Ukrainian.

On Node 24, `npm run verify:frontend` passed in an isolated copy of the
change with 29 architecture tests, 159 unit tests, 275 Storybook checks,
19 boards and the production build. Before and after builds have the same
nine page entries and the same CSS asset count per route. No new architecture
warnings appeared.

The shared checkout had concurrent Storybook builds. One navigation to Profile
panel / Sparse failed before rendering. Five focused reruns and the isolated
suite passed. The checkout's latest reports also passed continuity checks
including the seven local prototype stories.

Both versions passed the same 101 gateway journeys against the backend at
`d2b461e` with fresh disposable databases and mock OAuth. These covered
session and logout, draft recovery and replay, tea and tasting edits, profile
parity, share access and revocation. The backend verifier passed 99 harness
tests, 135 Django tests and 180 HTTP comparisons. This evidence covers the
local stack and excludes live identity providers and concurrent language work.

## Projection panel scroll appearance

`ProfilePanel` owns the projection tracing panel and selects the existing shared
`ScrollPanel` Celadon silk appearance. Readability and predictability come from
using the named appearance already used by the live tasting panels. Cohesion
stays in the design system; coupling is limited to the existing component API.
The change preserves panel state, interactions and compact behavior. TypeScript
review: no public type changes, casts, effects or suppressions were introduced.
The live tasting Spring Profile and Spring Tower stories cover the wider rollers;
phone stories retain the compact presentation. Verification results and any gaps
are recorded in the pull request.
