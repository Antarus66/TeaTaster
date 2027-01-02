# Design

## Context

See proposal.md for scope. Identity currently stores `premium_styles`. Accounts reads it in `_session_response`, and tasting submission checks it independently of the premium release decision. A management command grants or revokes the boolean. The shell uses the session boolean. Social adapters discard provider email addresses. Account export currently uses `grants` for tasting sharing links, so membership exports need a distinct key.

## Goals / Non-Goals

**Goals.** Keep three business models, one access policy and one shared table. Permit database plan changes through migrations and the website administration UI.

**Non-Goals.** Do not add a billing provider, feature execution engine, quotas, plan inheritance, worker service or access-expiration scheduler. Illustrative prototype features do not become product features.

## Decisions

### Models and policy

Use `SubscriptionPlan`, `MembershipGrant` and `MembershipInvitation` in `tea/features/memberships/`. Keep the existing single Django application and migration history. Reject a combined invitation/grant model because invitations exist before account ownership.

A plan has a stable unique key, editable display name, unique priority, supported benefits and an availability switch. Use a validated JSON list for boolean benefit keys. Render supported keys as checkboxes. Reject unknown keys, duplicates and non-boolean structures through every write path. Start with `premium_wheels`. Code defines behavior for supported benefits. Database data defines plan assignments. Avoid extra benefit and join tables until benefit metadata or parameters require them.

Seed `free`, `lover` and `master` with priorities 0, 10 and 20. Both higher plans initially include premium wheels. Master has no invented extra functionality. Free is the protected fallback. Prevent its deletion or disabling. Protect referenced plans from deletion. Disabling another plan prevents new grants and invitations without ending existing grants. Renaming a plan never changes its key or assignments. Use explicit cumulative initial benefits without automatic inheritance.

A grant references Identity and a protected plan. Store start, nullable end, creation, revocation, granting actor, revoking actor and a private reason. Null end means unlimited duration. Require end after start. Preserve grant history through revocation and replacement. Use nullable actor references on actor erasure. Membership erasure follows owner erasure rather than keeping personal history indefinitely.

Resolve access at request time. Active means start <= now, now < end or no end, and no revocation. Select the active plan with highest priority. Resolve its end from the longest continuous coverage by grants for that plan, including overlapping or adjacent scheduled grants. Return Free without a grant if none apply. Only the selected plan supplies benefits. An ending higher plan reveals the next active plan. Never union arbitrary plan benefits. Resolve fallback at that boundary for the profile. No permanent cache of authorization decisions.

Provide small functions for granting, revoking, resolving membership and checking a benefit. The policy owns all tier decisions. The session returns key, name, effective end, supported benefits and next fallback where relevant. It derives `premium_styles` from `premium_wheels`. Backend submission calls the same policy and independently evaluates the release flag. Preserve exact replay and historical premium reads.

### Mutations and concurrency

Use active staff-superuser authorization consistent with existing administration. Never grant membership from client-supplied session values. Lock the owner before membership writes and erasure, then grants in stable order. Invitation acceptance also locks its invitation before testing its unconsumed state. Define a consistent owner-then-invitation order across accept, revoke and erase. Lock the relevant plan during eligibility checks and issuance.

Use strong validators on plan matrix and grant updates. Return 412 on stale changes. Make a matrix save atomic across changed plans, using one revision for the matrix. A repeated direct grant or invitation creation with the same operation UUID returns its original result. A changed body for that UUID returns 409. Repeated acceptance by the same account returns its existing grant. Another account receives no grant or recipient details. Repeated revocation preserves the original timestamp.

### Invitations and mail

An invitation contains recipient email, plan, duration in calendar months or unlimited, expiry, creation actor, token hash, revocation and optional resulting grant. Store an operation UUID for issuance retries. Default invitation validity is 14 days. Use six months as the initial form choice. Support administrator-selected positive calendar months and lifetime. Derive acceptance from the associated grant creation time. Start access on acceptance, using timezone-aware UTC timestamps and calendar-month addition clamped to month end.

Use a high-entropy single-use token. Keep raw tokens out of database, logs, analytics and API listings. Initial inspection is read-only. Retain the invitation through same-origin sign-in and registration using server-side session state. Bind the claim to the invitation and explicit receiving-account confirmation. Existing verified matching email is proof. Otherwise require a short-lived, attempt-limited code to the invited inbox, bound to account, session and invitation. Preserve existing authentication and terms checks. A code is ownership proof for this invitation only. Do not silently link social identities or change their email policies.

Use a ten-minute code lifetime with at most five attempts and rate-limit sends. These are implementation defaults, not user-selected product policy. Reject expired, revoked or consumed invites. Existing authenticated acceptance retries do not duplicate grants. Check plan availability again on acceptance.

Reuse Django email transport and approved SMTP settings. Render localized HTML and text with the existing brand and a static image. Do not depend on CSS masking for email art. Render a mail-safe raster or equivalent static asset matching the approved terraces. Offer alt text and a readable image-free layout. Keep personal notes escaped. Respect delivery-disabled settings for invitations and proof messages. Commit the invitation before sending. Report send failures without reporting delivery success. An explicit resend rotates the token and invalidates the previous link. No new queue or SMTP provider is required.

### API boundary

Use `/api/v2/membership/` for the private current membership. Administration uses `/api/v2/admin/memberships/` with plans, benefit-matrix, grants and invitations resources. Add invitation inspection, inbox-proof and acceptance operations under `/api/v2/membership-invitations/`. Follow existing URL discovery and hypermedia controls rather than exposing raw actions solely through client constants. Paginate grants and invitations with bounded server-side filtering. Bound plan and feature payloads.

Follow existing CSRF, problem responses, representation negotiation and private no-store rules. The session adds membership and retains required `premium_styles`. Membership feature types alone import generated operation types. Services return explicit generated response aliases through strict shared transport validation. Regenerate the API pair together. Independent examples and strict real requests must cover both media, admin/member/guest, mutation retries, stale validators, expired gifts and invalid feature keys.

### Frontend ownership and shared Table

Memberships owns feature requests, state and orchestration. Shell places the selected card in the existing Profile surface without creating a separate profile route. Accounts continues to own authentication. The design system owns table markup, row and column headings, caption, focusable overflow region, compact density and sticky options. Consumers own domain rows, filtering, pagination and mutations. Do not add sorting, grid editing, virtualization or bulk selection without a concrete need.

Reuse semantic paper, tint, rule, ink and focus tokens. Use 8px vertical and 16px horizontal padding in headers, cells and captions. Keep checkbox hit targets and keyboard operation accessible despite compact rows. Document Table in Components.md. Add typed permanent stories before dependent screens. Include sticky headings, row headings, keyboard scrolling, many columns, empty/loading/error states and translated content.

Readability comes from explicit plan and feature labels. Predictability comes from Save and Discard without implicit writes. Cohesion keeps membership policy and orchestration in their features. Coupling stays low through display-ready rows and intent callbacks. TypeScript uses generated aliases, discriminated request states and typed row/column definitions. Effects refresh on session changes, tab refocus and expiration boundaries. Clear previous account data immediately. Server checks remain authoritative.

### Selected design and durable evidence

Source checkout is `/private/tmp/tea-membership-review`, branch `explore/membership-invitations` at base `b06ddf42`. The user selected B revision 1 and its invitation letter. Administration revision 3 includes the approved density reduction.

- `pages-prototypes-membership--b` shows the prominent personal card, terraces, tier, benefits and expiration. Letter preview opens the approved warm invitation and account-confirmation sample.
- `pages-prototypes-membership-administration--review` shows feature rows by plan columns, search, sticky headers, explicit Save and Discard, and the grants table.
- On phones, tables scroll within their region without horizontal page overflow. Keep column context accessible. On desktop they fill the administration content width.
- Preserve ordinary layout, focus, errors, empty states and long names in English, Ukrainian and Czech. Existing previews were checked in English and Ukrainian. Czech and failure states remain Apply acceptance work.
- Temporary files are `frontend/stories/MembershipPrototype/{MembershipPrototype.stories.tsx,Administration.stories.tsx,ReviewTable.tsx,ReviewTable.module.css}`. Rejected A/C exports were removed. The local ReviewTable is an approximation of the planned shared production component.
- Phone and desktop evidence is stored under visuals/ with locale suffixes. See profile-*, email-*, matrix-* and grants-*. Preserve these comparisons until production parity passes.
- Permanent coverage belongs to shared Table, membership card, invitation page and administration stories. Compare them with these screenshots before removing temporary stories and helpers.

### Approved visual references

- Profile — [390px en](visuals/profile-390-en.png) · [390px ua](visuals/profile-390-ua.png) · [1440px en](visuals/profile-1440-en.png) · [1440px ua](visuals/profile-1440-ua.png)
- Email — [390px en](visuals/email-390-en.png) · [390px ua](visuals/email-390-ua.png) · [1440px en](visuals/email-1440-en.png) · [1440px ua](visuals/email-1440-ua.png)
- Matrix — [390px en](visuals/matrix-390-en.png) · [390px ua](visuals/matrix-390-ua.png) · [1440px en](visuals/matrix-1440-en.png) · [1440px ua](visuals/matrix-1440-ua.png)
- Grants — [390px en](visuals/grants-390-en.png) · [390px ua](visuals/grants-390-ua.png) · [1440px en](visuals/grants-1440-en.png) · [1440px ua](visuals/grants-1440-ua.png)

### Work packets and integration

The coordinator owns migrations, model/route discovery, generated files, existing account adapters, export/erasure integration, canonical task status and prototype cleanup. Domain and API work owns `backend/tea/features/memberships/`. Shared UI work owns the new Table and documentation. Email work owns membership email rendering and fixtures. These three packets can proceed independently from this design.

Screens wait for Table and a verified generated API pair. Authentication integration waits for invitation contracts and serializes changes to existing accounts code. Use the context and checks listed under tasks.md. Each packet supplies narrow tests, changed paths and limitations. The coordinator performs combined gateway verification.

## Risks / Trade-offs

- Plan edits affect current members immediately → explain this before Save and reject stale edits atomically.
- Highest-plan precedence can hide lower-plan benefits → show effective access and explicit fallback. Keep initial tiers cumulative.
- No plan versions → existing grants track current plan contents. Add versioning only when commercial promises require it.
- A send can fail after commit → retain a pending invitation and offer explicit resend without claiming delivery.
- Social accounts can lack verified email → require invited-inbox proof without rewriting provider identity policy.
- Compact tables can reduce touch usability → retain accessible targets and test narrow keyboard and touch layouts.
- Missing delivery configuration → keep sends unavailable and report the gap. Do not change cloud resources in Apply without authorization.

## Migration Plan

1. Add the three models and seed plans. Convert each true legacy boolean to one lifetime Lover grant using historical migration models.
2. Switch session, command writers and tasting authorization to the membership policy in the same release. Preserve `tasting_styles grant/revoke ID` semantics through the new service.
3. Remove the stored boolean only after upgrade tests prove every consumer migrated. Retain the derived API property.
4. Check populated PostgreSQL upgrades, retry behavior, export, erasure, both flag states and frontend continuity.
5. A rollback to old code requires an explicit conversion of current benefits to booleans. Time-limited and multi-plan history cannot fit that schema. Keep the new tables and prefer forward fixes. Never present a lossy reverse migration as complete recovery.
