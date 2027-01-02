# Tasks

## 1. Membership domain and migration

Packet owner is the domain implementer. No packet prerequisite. Exclusive paths are `backend/tea/features/memberships/` model, query, policy and service files. The coordinator owns migrations and `backend/tea/models.py`. Minimum context is design.md, memberships delta, backend/AGENTS.md and accounts/models.py. Deliver populated-upgrade and policy evidence before API integration.

- [x] 1.1 Add plans, grants and invitations with validated benefit assignments and protected references. Seed three plans and convert legacy grants. Verify a populated PostgreSQL upgrade preserves account ownership and creates exactly one legacy lifetime grant per granted account.
- [x] 1.2 Implement one access policy with highest-plan precedence, continuous coverage, fallback and time boundaries. Verify overlapping, adjacent, scheduled, expired, revoked and lifetime cases with controlled time.
- [x] 1.3 Implement idempotent issuance, grant revocation and replacement with owner locks. Verify repeated operation IDs, changed payload rejection, actor permissions, stale validators and transaction rollback. Document policy and administrative defaults.

Domain 1.1 and 1.3 evidence: PostgreSQL populated upgrade passed both legacy grant states and retained data. Rollback refused before proof removal and preserved the migration ledger. Policy, permission, retry, stale and concurrency tests passed in the integrated membership suite.

Policy 1.2 evidence: the integrated PostgreSQL membership suite passed 42 tests. Policy tests cover adjacent intervals, gaps, future starts, exact expiration, revocation, highest plan, lifetime and fallback with controlled timestamps.

## 2. Shared design-system Table

Packet owner is the shared UI implementer. No domain prerequisite. Exclusive paths are the new design-system Table, its stories and Components.md entry. Consume existing tokens and fields. Minimum context is selected visuals, atomic-components delta, Components.md, token README and frontend/ARCHITECTURE.md. Screens wait for this packet.

- [x] 2.1 Build the reusable Table with captions, semantic headings, compact token spacing, sticky options and accessible overflow. Verify keyboard scrolling, checkbox names, touch targets and no page overflow on phone.
- [x] 2.2 Add typed permanent Table stories for records, feature matrices, long values, many columns, loading, empty and failed states in English, Ukrainian and Czech. Inspect stories and run the affected design checks. Record any token extension and regenerate CSS if needed.

Table 2.1 evidence: 36 focused Chromium checks passed at 390px and 1440px in English, Ukrainian and Czech. Keyboard region, named checkboxes, 44px targets and page overflow passed. Scoped lint and typecheck passed.

## 3. Invitation email

Packet owner is the mail-template implementer. No model prerequisite for fixture-based rendering. Exclusive paths are membership email templates, static artwork and rendering tests. Coordinator handles shared transport configuration. Minimum context is transactional-email delta, email visuals and config/mail_settings.py. Do not edit provider infrastructure.

- [x] 3.1 Render approved terraces artwork, escaped personal message, duration, deadline and same-origin action in HTML and text. Verify temporary and lifetime fixtures in English, Ukrainian and Czech, including image-free rendering and phone width.
- [x] 3.2 Connect existing delivery transport with disabled-mail and failure handling. Verify local mail-capture output, safe logs and explicit resend behavior. Document that SMTP acceptance alone does not prove inbox delivery.

Mail 3.1 evidence: seven PostgreSQL mail tests passed. Twelve browser renders covered English, Ukrainian and Czech, two durations and 390px/1440px widths. Image-free actions stayed visible. The UTF-8 correction was rerendered and inspected. Selected renders are in visuals/email-render-*.png. Native mail clients remain unverified.

Mail 3.2 evidence: the isolated console-mail gateway accepted invitation and proof messages. Disabled issue, resend and proof tests passed without mutating existing links or proof. Failed transport retains a pending invitation for explicit resend. SMTP acceptance alone does not prove delivery to an inbox.

## 4. API and authentication integration

The coordinator owns this packet after packet 1 policy and packet 3 render contracts stabilize. Own membership views, serializers, routes and tests. Serialize edits to existing accounts, tasting validators, command, export, erasure, route discovery and generated contract files. Minimum context is all deltas, API skill, account adapters, account data services and tasting validators.

- [x] 4.1 Add private membership and bounded administration resources with existing negotiated representations, CSRF, discovery, staff-superuser authorization and no-store rules. Verify member/guest rejection, pagination, atomic matrix writes and stale-update rejection.
- [x] 4.2 Add read-only invitation inspection, account confirmation, inbox proof and atomic acceptance across registration or sign-in. Verify scanner visits, disabled plans, expired/revoked links, duplicate acceptance, another-account replay, rate limits and proof expiration.
- [x] 4.3 Derive session membership and premium_styles from policy. Update tasting admission and the legacy command. Verify equivalent session media, both flag states, denied new premium saves, historical premium reads and exact retries. Remove the stored boolean only after all consumer checks pass.
- [x] 4.4 Extend export and erasure with distinct membership fields and safe actor references. Verify recent proof, no secret export, owner isolation, erasure races and no membership resurrection.
- [x] 4.5 Regenerate API types and validators against the updated development API. Add independent examples and operation-specific feature aliases. Run api:generate, api:check, api:test and strict api:verify for session, membership, plans, matrix, grants, invitations, proof, acceptance and export. Record each response variant.
- [x] 4.6 Run python3 testing/backend/verify.py and python3 testing/backend/upgrade.py. Resolve design-review findings, query counts, discovery, constraints, rollback and concurrency. Deliver the contract and populated upgrade evidence before screens integrate.

API 4.1–4.3 evidence: synchronized PostgreSQL acceptance tests passed for same-account retries and competing accounts after fixing a stale joined-row race. membership, admin, matrix and invitation PostgreSQL tests passed. Strict gateway verification passed both media, stale checks, retries, denied access and both flag states. The disposable console-mail browser journey passed password registration, terms, inbox proof and existing-account acceptance. A mocked GitHub journey passed callback, terms, proof and acceptance. No external mail or provider was contacted.

Backend 4.6 evidence: the full backend verifier and populated upgrade passed at 44fc7f6a. The verifier covered 546 Django tests and 181 historical HTTP requests. Both legacy identity states migrated, retained data and replay matched, and rollback protection preserved invitation proof and the migration ledger.

Privacy 4.4 evidence: eleven PostgreSQL account-data tests passed. They cover recent proof, active/expired/revoked grants, secret and private note exclusion, owner isolation, concurrent erasure and restore reconciliation. The race tests use simultaneous starts and do not guarantee both lock-order outcomes.

Contract 4.5 evidence: generated the schema, validators and flag constants against the development gateway. api:check, 362 independent response examples, 22 transport tests and strict api:verify passed at 9e812de5. The strict receipt covers both response media and all declared variants, including invitation proof and admin search. Final integration repeats these checks under 6.2.

## 5. Membership and administration screens

Packet owner is the feature UI implementer after packets 2 and 4. Own `frontend/src/features/memberships/`, permanent feature stories and relevant journeys. Coordinator serializes shell placement, account auth returns and shared route files. Minimum context is selected visuals, design.md frontend decisions, generated contract and frontend/ARCHITECTURE.md.

- [x] 5.1 Implement selected B within existing Profile with benefits, lifetime/expiry and fallback. Clear account data on session change and refresh on refocus/expiration. Verify Free, active, lifetime, loading and failed states in permanent stories and gateway journeys.
- [x] 5.2 Implement compact feature-by-plan matrix using shared Table. Include search, preserved edits, Save, Discard and stale-save recovery. Verify many rows/columns, keyboard and phone overflow against selected revision 3.
- [x] 5.3 Implement searchable paginated grants table and issuance/revision actions with shared Table. Verify active, scheduled, expired, lifetime and revoked data, empty/error states and stale-action recovery.
- [x] 5.4 Integrate the approved invitation form and recipient acceptance flow with real authentication. Verify new password registration, an existing account, social login without verified inbox, wrong-account recovery, terms and disabled mail through the gateway.
- [x] 5.5 Add permanent production stories and design-system composition coverage for all changed states in three languages. Record owner, boundaries, readability, predictability, cohesion, coupling and TypeScript review. Inspect phone and desktop and compare with approved visuals.

Frontend evidence for 2.2 and 5.1–5.5: see [frontend review](frontend-review.md) and [gateway visual review](visuals/gateway-review.md). Permanent Table, profile, administration and invitation stories passed the full pre-cleanup design suite. The real local browser journey passed matrix updates, plan and grant actions, password registration, mocked GitHub, terms and invited-inbox proof. The mail-disabled path created no invitation. Native mail clients remain unverified.

## 6. Combined verification and prototype replacement

The coordinator owns integration and canonical task updates. Requires all earlier packets. Run combined checks with isolated local resources. Missing checks block completion.

- [x] 6.1 Run npm run storybook, npm run verify:design and npm run verify:frontend from frontend. Run affected account, invitation, membership, administration, premium and historical gateway journeys. Record stories, locales, viewports, comparison results and gaps without replacing baselines to pass.
- [x] 6.2 Rerun api:generate, api:check, api:test and strict api:verify against the integrated development API. Recheck backend harness and populated upgrades. Record changed variants and both flag states.
- [x] 6.3 After verified permanent replacements are available, remove only temporary MembershipPrototype stories and exclusive helpers. Preserve approved screenshots. Check the Storybook index, permanent links and interactions and record cleanup evidence.

## Workflow follow-up

- Complete archive only after Apply and required verification. Keep any proposal PR open until then.
- Commit intended files before final PR checks. Run docs/local-pr-verification.md and its six groups. Push and open a PR only when all checks pass.
- Merge only after required checks and approvals. Immediately update local main with git pull --ff-only origin main and verify merge ancestry. Report PR, checks and local main status.

Cleanup 6.3 evidence: the clean post-removal design suite passed at 3934f621: 847 unit tests, 979 Storybook checks and 19 visual boards. The Storybook index contained no temporary membership prototype IDs. Permanent plan save, grant creation and invitation issuance interactions passed at desktop width, and the Ukrainian invitation list passed at phone width. Approved screenshots remain in visuals/.

Combined contract 6.2 evidence: api:generate, api:check and 362 response cases passed against the integrated gateway. Strict api:verify passed at 18923226 with flags off and on, covering both media, invitation, grants, plans, matrix, session and export variants. The full backend verifier and populated upgrade passed at 44fc7f6a; later backend code was unchanged.

Combined frontend 6.1 evidence: verify:frontend passed at 18923226: source, format, lint, typecheck, 847 unit tests, 979 Storybook checks, 19 visual boards, production build and continuity. Storybook was also inspected at desktop and phone widths in English, Ukrainian and Czech. The flag-off account and history suite passed 126 of 127 cases; the sole outdated heading expectation passed after its correction. Flag-on premium and profile journeys passed 15 of 15. Invitation and administration gateway journeys passed as recorded above.

PR browser gate follow-up: the standard shard now enables console mail and password authentication for the disposable invitation journeys, then disables password authentication for the provider matrix. Shard 2 passed all 89 journeys, 15 flag-on profile checks and the provider matrix. Both invitation journeys ran without skips.
