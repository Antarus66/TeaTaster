# Product API retirement inventory

## Decision and scope

On 2026-12-27 the release owner confirmed “I’m the release owner and confirm it has never been distributed and there are no external consumers”. This is the owner’s distribution evidence. The repository review covers controlled development, verification and recovery clients. It cannot measure deployed traffic.

There is no distributed build, external integration, customer update cadence or consumer notice obligation to schedule. The release owner therefore applies the **never distributed** gate. The production observation interval, dates and deployed usage counts are inapplicable. Do not interpret synthetic counts as production inactivity. Reopen this decision if a distribution, unknown client or obligation surfaces. Keep the protected overlap until the owner has established the applicable support window, covered it with reliable aggregate evidence and resolved every dependency.

The baseline is Git `5afc4509ce8bec6cc6361fdb63396784f5de8ba4`. Its [previous dual-run report](../../openspec/changes/archive/2026-12-27-drive-api-workflows-with-hypermedia/implementation.md) records the verified protocol. The retirement change report is authoritative for the stable dual release **A**, its recovery bundle, final candidate **B**, and the release owner's gate decision. This inventory neither approves removal nor authorizes deployment.

## Method and evidence map

A supports both product columns with the negotiated v2 browser selected for the rehearsal and a v1 browser available on reload. B must keep every right-hand method. Every left-hand method, with or without the trailing slash, must return 404 from both gateway and application without a redirect, HTML fallback, mutation or automatic replay. Include HEAD, OPTIONS and unsupported verbs in route-denial checks. Exclude these negative probes from successful operation registration and validators.

Case names below identify examples in [the strict live plan](../../frontend/verification/api/coverage.mjs) and its [negotiated variants](../../frontend/verification/api/live/negotiated/cases.mjs). See the dual report for each status and media. These are templates and synthetic scenario identifiers. The columns count 22 old and 20 distinct new operations. Three grant writes now use one operation, two moves use one operation, and state has its own read.

| V1 on A | V2 on A and B | Consumer and decision | V1 evidence | V2 evidence |
| --- | --- | --- | --- | --- |
| `GET /api/v1/session/` | `GET /api/v2/session/` | account, tasting | member | vendor-discovery |
| `POST /api/v1/logout/` | `DELETE /api/v2/session/` | account | logout | vendor-logout |
| `GET /api/v1/wheels/current/` | `GET /api/v2/wheels/current/` | shell, tasting | current | vendor-wheel |
| `GET /api/v1/wheels/{id}/` | `GET /api/v2/wheels/{id}/` | tasting | pinned | vendor-pinned |
| `GET /api/v1/tea-types/` | `GET /api/v2/tea-types/` | tea-collection, tasting, history | kinds | vendor-types |
| `GET /api/v1/teas/` | `GET /api/v2/teas/` | tea-collection, tasting | teas | vendor-first |
| `POST /api/v1/teas/` | `POST /api/v2/teas/` | tea-collection | createTea | vendor-create |
| `GET /api/v1/teas/{id}/` | `GET /api/v2/teas/{id}/` | tea-collection, contract probes | tea | vendor-tea |
| `PATCH /api/v1/teas/{id}/` | `PATCH /api/v2/teas/{id}/` | tea-collection | editTea | vendor-archive |
| `GET /api/v1/tastings/` | `GET /api/v2/tastings/` | history | timeline | vendor-timeline |
| `POST /api/v1/tastings/` | `POST /api/v2/tastings/` | tasting | save | vendor-save |
| `GET /api/v1/tastings/{id}/` | `GET /api/v2/tastings/{id}/` | review, sharing | detail | vendor-detail |
| `PATCH /api/v1/tastings/{id}/` | `PATCH /api/v2/tastings/{id}/` | review | correct | vendor-correct |
| `GET /api/v1/tastings/{id}/share/` | `GET /api/v2/tastings/{id}/sharing/` | sharing | grant | vendor-grant |
| `POST /api/v1/tastings/{id}/share/` | `PATCH /api/v2/tastings/{id}/sharing/` | sharing, enable | issue | vendor-issue |
| `PATCH /api/v1/tastings/{id}/share/` | `PATCH /api/v2/tastings/{id}/sharing/` | sharing, consent | consent | vendor-consent |
| `DELETE /api/v1/tastings/{id}/share/` | `PATCH /api/v2/tastings/{id}/sharing/` | sharing, withdraw | revoke | vendor-revoke |
| `GET /api/v1/public/tastings/{token}/` | `GET /api/v2/public/tastings/{token}/` | sharing | public | vendor-public |
| `New` | `GET /api/v2/tastings/{id}/state/` | review, history, contract probes | — | vendor-active |
| `POST /api/v1/tastings/{id}/trash/` | `PATCH /api/v2/tastings/{id}/state/` | review, trash | trash | vendor-move |
| `POST /api/v1/tastings/{id}/restore/` | `PATCH /api/v2/tastings/{id}/state/` | history, restore | restore | vendor-restore |
| `GET /api/v1/trash/` | `GET /api/v2/trash/` | history | bin | vendor-bin |
| `POST /api/v1/trash/empty/` | `POST /api/v2/trash/purges/` | history | purge | vendor-purge |

## Account operations added after retirement

These six v2 operations have no historical v1 counterparts. Verify them
against the current generated contract and live success cases. Keep them
out of the evidence for the earlier dual release.

| Account operation | Consumer | Live case |
| --- | --- | --- |
| `GET /api/v2/account/` | account | rights |
| `GET /api/v2/account/export/` | account | exportNegotiated |
| `DELETE /api/v2/account/` | account | erase |
| `GET /api/v2/account/terms/` | registration | vendor-terms |
| `POST /api/v2/account/terms/` | registration | vendor-acceptTerms |
| `POST /api/v2/account/terms/dismissals/` | account | dismissNotice |
| `POST /api/v2/account/auth/signup/` | account | passwordSignup |
| `POST /api/v2/account/auth/sign-in/` | account | passwordLogin |
| `GET /api/v2/account/auth/verify-email/` | account | passwordVerifyLink |
| `POST /api/v2/account/auth/verify-email/` | account | passwordVerify |
| `POST /api/v2/account/auth/password-reset/` | account | passwordRequestReset |
| `GET /api/v2/account/auth/password-reset/confirm/` | account | passwordResetLink |
| `POST /api/v2/account/auth/password-reset/confirm/` | account | passwordReset |
| `POST /api/v2/account/auth/reauthenticate/` | account | passwordProof |

## Membership operations added after retirement

| Membership operation | Consumer | Live case |
| --- | --- | --- |
| `GET /api/v2/membership/` | memberships | currentMembership200 |
| `GET /api/v2/admin/memberships/matrix/` | memberships | matrixGet200 |
| `PATCH /api/v2/admin/memberships/matrix/` | memberships | matrixPatch200 |
| `GET /api/v2/admin/memberships/members/` | memberships | memberSearch200 |
| `GET /api/v2/admin/memberships/plans/` | memberships | plansGet200 |
| `POST /api/v2/admin/memberships/plans/` | memberships | plansCreate201 |
| `GET /api/v2/admin/memberships/plans/{key}/` | memberships | planGet200 |
| `PATCH /api/v2/admin/memberships/plans/{key}/` | memberships | planPatch200 |
| `DELETE /api/v2/admin/memberships/plans/{key}/` | memberships | planDelete204 |
| `GET /api/v2/admin/memberships/grants/` | memberships | grantGetAll200 |
| `POST /api/v2/admin/memberships/grants/` | memberships | grantCreate201 |
| `GET /api/v2/admin/memberships/grants/{grant_id}/` | memberships | grantGet200 |
| `DELETE /api/v2/admin/memberships/grants/{grant_id}/` | memberships | grantDelete200 |
| `POST /api/v2/admin/memberships/grants/{grant_id}/replacement/` | memberships | grantReplace200 |
| `GET /api/v2/admin/memberships/invitations/` | memberships | invitation-list-200 |
| `POST /api/v2/admin/memberships/invitations/` | memberships | invitation-issue-201 |
| `GET /api/v2/admin/memberships/invitations/{invitation_id}/` | memberships | invitation-detail-200 |
| `PATCH /api/v2/admin/memberships/invitations/{invitation_id}/` | memberships | invitation-revoke-200 |
| `POST /api/v2/admin/memberships/invitations/{invitation_id}/resend/` | memberships | invitation-resend-200 |
| `GET /api/v2/membership-invitations/inspect/` | memberships | invitation-resume-200 |
| `POST /api/v2/membership-invitations/inspect/` | memberships | invitation-inspect-200 |
| `POST /api/v2/membership-invitations/proof/` | memberships | invitation-proof-200 |
| `POST /api/v2/membership-invitations/accept/` | memberships | invitation-accept-200 |

## Caller and distribution review

The tracked-file review covered `git ls-files`, references to both API prefixes, the version selector, legacy headers, relative API calls, generated operation IDs and browser helpers. Service paths below are relative to `frontend/src/features/<owner>/services/`. Each feature also owns its generated aliases in `types/` and tests alongside the callers. B removes the browser selector and all product v1 types, mocks and inputs. Denial and recovery fixtures remain independent of supported cases.

| Owner | Checked callers and required disposition |
| --- | --- |
| account | `session.ts`, SessionProvider, useLogout and useSessionState discover the signed-in user and providers. DELETE with CSRF returns 204. Keep Django sessions, origin checks, provider forms, login callbacks, admin and local cleanup. |
| memberships | Private membership and staff administration clients use discovered controls for plans, benefits, grants and invitations. Invitation acceptance verifies the account or invited inbox. Strict live cases cover the operations listed above. |
| shell | `wheel.ts` discovers the current wheel. `_app.tsx` skips account and draft access for public bookmarks. Only the protected build has a version selector. |
| tea-collection | `teaService.ts` and `navigation.ts` load types, active and archived pages and create or edit teas. The editor uses the reviewed row proof. `resources/api.ts` probes detail directly. A row edit needs no extra detail read. |
| tasting | `api.ts`, `navigation/controls.ts`, `saveTasting.ts`, `drafts.ts` and `wheelLabels.ts` preserve pinned labels, selection, local revision, owner and exact pending bytes. After a lost response or stale tab, reload and verify the owner before explicit retry. Expect 201 once, 200 on identical replay even after purge, 409 on changed input. Never store navigation or proofs. |
| history | `historyService.ts`, `controls.ts`, `purgeConfirmed.ts` and `models/trash.ts` own named filters, signed pages, row-bound restoration and frozen batch confirmation. The timeline uses numbered pages independently of cursor lists. |
| review | `tastings.ts` and `controls.ts` open the unchanged `/tastings/{id}` bookmark, correct metadata and move to trash. A move withdraws access. Both directions now return a 200 state and new target proof. Earlier 204 move cases remain historical. |
| sharing | `grants.ts` and `publicTasting.ts` keep enable, note consent and withdrawal separate. The unchanged `/share/{token}` bookmark makes one credential-free read, with no draft, session or wheel access. A revoked link stays unavailable after restore. |
| Shared HTTP and generated clients | `frontend/src/shared/http/` owns navigation, proof binding, traversal and validation. `services/resources/` and plain wheel readers exercise ordinary v2 JSON. Keep both JSON media for nonempty successes, documented problems and empty logout and purge. Drop v1 product methods from `schema.ts`, `validators.mjs`, dispatch, examples and the architecture fixtures together. |
| Tooling and CI | `frontend/verification/{openapi,api,architecture}/`, `.agents/skills/tea-taster-api-types/` and `.github/workflows/frontend-architecture.yml` consume generated contracts and compile examples. Preserve exact operation, status, media, nullable guest and input checks. Browser fixtures in `frontend/browser/shared/api/`, visual documentation checks and Storybook catalog journeys must use the active protocol. |
| Verification and recovery | Preserve original test identities, backend feature tests and contention checks. Retain the protected dual run separately. Use `testing/recovery/` for explicit retries and owner changes, and `testing/relocation/` for the isolated alternate target. An old tab may only retain work and fail closed until reload. Reconfirm grant, edit or destructive intent. |
| Deployment | `gateway.conf` and `deployment/gateway/nginx.conf.template` own ingress. Migrate product calls in `testing/deployment/{application.py,edge.py,privacy.cjs,version_routes.py}` and their expectations. Preserve rate budgets, private caching, safe counters, provider and admin boundaries. No production activity is inferred. |
| Operations and documentation | Retain internal `GET /api/v1/ready/` with 200 and 503, HEAD and container probes. Keep DEBUG `/api/v1/schema/`, `/api/v1/swagger/` and `/api/v1/redoc/` for generation and readers. Production hides all four at ingress. These exceptions create no product aliases. Preserve the reader URLs in README and the design handoff. |

## List and purge reconciliation

The [platform requirement](../../openspec/specs/application-platform/spec.md) and [history requirement](../../openspec/specs/tasting-history/spec.md) retain their integrated bounds and safeguards. Apply the retirement deltas by requirement name.

- **Lists.** Change the prefix to v2 and preserve the original 100-row maximum, deterministic order and per-page ownership. Plain `TeaPage` and `TrashPage` contain `results` and mandatory `next: string | null`. A negotiated page wraps these under `data` with row-specific `_items`. Follow only the offered next link. It must agree with the cursor, filter and HTTP Link. A final page has null next and no next link. Refuse an obsolete, duplicate or incomplete traversal. A malformed, foreign, wrong-route or wrong-filter cursor yields 400. See `backend/tea/common/pagination.py`, `test_v2_pagination.py`, shared `privateLists.ts` and the history and collection control tests.
- **Confirmation.** Keep descending deletion time then ID. Each `TrashEntry.entry_version` is a UUID. The generated JSON body `ConfirmationRequest` requires `ids: number[]` and `entry_versions` keyed by decimal ID with string UUID values. `history/types/resources.ts` derives `PurgeBodyV2` from the exact POST. The history model uses that same alias for the reviewed body. Check 1–100 positive integer IDs before deduplication and exactly one proof per distinct ID. Invalid input returns 400. A replaced occurrence rejects the whole batch with 409. Active, absent, newly added and foreign records remain unaffected.
- **Completion.** A complete 201-row review freezes the original pairs across 100, 100 and 1. Each confirmed batch returns 204. Keep completed batches, stop on a failed or uncertain batch and require a fresh read and confirmation. A read retry cannot delete. A changed owner stops traversal and further writes. Preserve the historical purged receipt. See `backend/tea/features/tastings/trash/tests/`, history control tests, `vendor-replaced`, `vendor-stalePurge`, `vendor-purge` and `vendor-purged`.

## Historical and denied cases

Keep `testing/backend/reference/`, the original Git revision `4e258406b4abc115227e2259398ab947a5edc74b`, `http_probe.py`, Czech contract, `v1_schema_delta.json`, reviewed HTTP deltas and dual evidence separate from B. Original and dual route comparisons, old slash redirects, 204 moves and legacy grant 409 cases are evidence for their own releases. B denies retired paths. The surviving grant rejects `X-Share-Revision` with 400 even alongside current proof. Missing If-Match gives 428, stale or wrong-variant proof gives 412, and rights checks precede disclosure. Keep active 409 save, grant and purge conflict tests.

The retirement deltas clarify `tasting-sharing` (Conditional grant changes), `api-types` (Empty success and discarded data, Grant mutation) and `backend-architecture-verification` (legacy 409 comparison). Distinguish mandatory If-Match for grant changes from the optional wheel revision in the frontend guidance. Keep the DEBUG schema input in `api-types`.

Review the HTTP surface in `openspec/architecture.md`, `backend/PRIVATE_API.md`, the accounts README, deployment README, frontend architecture and verification guides, `testing/backend/README.md` and API skill examples. Historical OpenSpec records and unrelated storage, label and deployment policy version strings remain unchanged.

## Independent check

Run `node --test testing/transition/inventory.test.mjs` on Node 24. It compares the map with the immutable original paths, generated declarations, runtime inventory and strict scenario keys. At the baseline the pair has input SHA-256 `e376acf6f5d804ee6efa3ccebd3829c6d515e9da02b798e1a48dbbb031aef025`. There are 80 v1 product response keys, two readiness keys and 117 v2 keys. The live plan names 339 cases including protocol checks. B has 119 response keys including two readiness keys, 215 real service and protocol cases and a separate 210-request retirement matrix. These are inventory counts. Use the candidate-specific API, gateway, recovery and browser results in the change report for execution evidence.
