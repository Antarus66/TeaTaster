# One account page

## Context

The session projection contains id, name, image and role. It does not expose a verified email, provider or terms receipt. Tea and Tasting protect their owner with PROTECT. Header currently renders two destinations for a member.

## Goals / Non-Goals

Keep the header account popover. Add a private left drawer destination and one page. Provide secure operations for the current member only. No account directory or inferred profile data.

## Decisions

Add three proposed v2 operations. Offer the `account` link to members through session discovery. Offer `export-account` as a read link and `delete-account` as an explicit action on the account representation only when authorized. Preserve access to rights during mandatory reacceptance. Refresh controls after renewed identity proof and require the separate confirmation again. Reject stale or cross-owner observations. Extend the shared command contract to consume the new DELETE and validate an empty 204. No deletion on a provider callback.

Keep the export portable. Offer a negotiated response whose validated data becomes the downloaded JSON, with no navigation controls in the file. Direct JSON clients receive the attachment. Validate both media and the current owner before saving any bytes. Never embed credentials or live controls in exports.

### Account interaction

Extend NavigationItem in the design system with an accessible text initial beside Account. Keep History and Leaf glyph behavior. Support a missing name. Update the public barrel, component API and typed states. Reuse shared panels, legal links, landscape, buttons, status messages and confirmation dialog. Add a shared destructive action variant only if necessary. Preserve the existing responsive header, popover and local drafts action.

Use a thin `src/pages/account/index.tsx` adapter to preserve the direct-file limit. Insert Account after My teas, mark the current row and close the drawer on navigation. Hide private destinations until session resolution. Keep /account private on direct entry. Clear stale state on account changes, logout or back navigation. Display details, data actions and deletion as three stacked panels. Explain missing email and receipt values accurately. Include a monitored request contact and instructions for access, correction, erasure, restriction, portability and objection. Do not send sensitive records by default email.

Provide pending, error, retry and success feedback. Deletion states the effect on links and browser drafts. Start with a safe cancel action. Restore focus after Escape. Require a fresh provider identity check if proof is missing or stale. Preserve the explicit final confirmation after any redirect. The prototype’s initial and identity are examples.

### HTTP contract

GET /api/v2/account/ returns 200 with owner-visible name, nullable email, sign-in method and nullable terms receipt summary. Keep the plain session fields unchanged. Extend negotiated discovery. GET /api/v2/account/export/ returns an attachment with application/json, schema version, snapshot time and owned records. DELETE /api/v2/account/ requires explicit confirmation, CSRF and recent proof, then returns 204. Never accept a target owner ID. Deny missing or mismatched identity with 403. Reject invalid confirmation with 400. Return an explicit retryable failure if the operation cannot complete safely. Use private no-store on all responses.

Require server proof bound to this session and principal within five minutes for export and deletion. Reuse provider reauthentication. Never perform deletion on GET, provider return or automatic retry. Protect owner actions from cross-origin requests. Keep separate recovery for privileged staff accounts to prevent loss of administration. Do not permit self-service deletion to bypass that safeguard.

### Export and erasure

Read a consistent snapshot with deterministic ordering, including archived teas, trashed tastings, observations, notes, grant state and eligible terms or retry metadata. Use stable references and stream from a bounded private buffer only after success. Exclude passwords, tokens, raw share links, OAuth payloads and unrelated catalogs. Delete temporary files and revoke browser object URLs. Label browser-only drafts separately.

Use the same documented lock order for saves, purge, grants and account erasure. Lock the owner first. Recheck recent proof and ownership. Serialize affected teas, then tastings by primary key, then dependent grants. In one transaction invalidate sessions, revoke shares, remove observations via cascade, remove all tastings before teas, then receipts, external credentials, identities and account. Remove owner-scoped PurgedReceipt rows even when no tasting survives. Cover archived teas and trash. Prevent writes after the deletion boundary. Roll back on failure. Confirm other devices lose access, including session caches and a later account recreated with the same provider.

Use the recovery journal agreement from retention. Declare success only after durable recovery protection. Clear account state, invalidate the session across tabs and explain how to remove remaining local drafts per device. Preserve other owners’ data and guest drafts. Never silently delete a pending unconfirmed save.

### Frontend and verification

Readability comes from separate details, export and danger sections. Predictability requires explicit user actions and current-owner checks after each await. Cohesion keeps account requests, receipt display and reauthentication in account. Coupling stays low through the shell navigation slot and narrow logout and cleanup interfaces.

Use the [v2 contract](../../../backend/PRIVATE_API.md) for all product requests. Start at GET `/api/v2/session/` with `Accept: application/vnd.tea-taster+json`. Keep the validated envelope bound to the current account generation. Follow only offered relations and pass the original observation as `from`. In account feature types derive full responses from generated operations by method, status and media. Use `navigate<ResponseAlias>` with a literal operation ID, then extract data. Use `command` for empty 204. Keep direct plain JSON probes separate. Keep controls, CSRF and credentials out of drafts. Reject missing controls, unsafe targets and owner changes without guessing a URL or retrying a write.

Regenerate both schema and validators from the updated development gateway. Supply independent valid, invalid and forbidden examples. Exercise strict runtime checks against real responses during implementation and again before completion. Check server denials separately when the generator covers only success bodies. Never weaken the verification harness.

Document plain JSON and negotiated responses, bodyless HEAD for reads and the exact success and error variants. Validate `application/problem+json` by type and HTTP status. Keep private responses no-store with Cookie and Accept variance. Retain the operational readiness probe and development readers under v1. Reject retired product requests without fallback. Extend the closed control inventory, generated pair and independent live cases together before relying on new operations.

Check account GET, export GET and DELETE with empty and populated data, absent fields, multiple owners, confirmation, failure and 204. Exercise attachment handling and session invalidation in real browsers.

## Selected design

**Selected design.** The owner selected [A · One page](http://127.0.0.1:6049/?path=/story/pages-prototypes-launch--a), `pages-prototypes-launch--a`, revision 1. The left drawer leads to one account page. Legal links open a reader. Registration uses one terms checkbox. Deletion requires separate confirmation.

Source checkout `/Users/Andrii/Code/Pet/tea-taster` at `e1c6671` with local Czech work. Preserve these temporary sources until the combined review.

- `frontend/stories/LaunchPrototype.stories.tsx`
- `frontend/stories/LaunchPrototype/words.ts`
- `frontend/stories/LaunchPrototype/review.module.css`

State | Desktop | Phone
--- | --- | ---
EN account | [1440 px](screenshots/a-en-1440.png) | [390 px](screenshots/a-en-390.png)
UA account | [1440 px](screenshots/a-ua-1440.png) | [390 px](screenshots/a-ua-390.png)
CS account | [1440 px](screenshots/a-cs-1440.png) | [390 px](screenshots/a-cs-390.png)
EN menu | [1440 px](screenshots/a-en-1440-menu.png) | [390 px](screenshots/a-en-390-menu.png)
EN data | [1440 px](screenshots/a-en-1440-data.png) | [390 px](screenshots/a-en-390-data.png)
EN delete | [1440 px](screenshots/a-en-1440-delete.png) | [390 px](screenshots/a-en-390-delete.png)

The preview uses synthetic names, dates, a sample initial and abbreviated documents. Its sign-out action simulates first registration. Its export and deletion buttons have no server effects. Preserve production provider controls, header and language switcher. Never publish preview identity or legal copy.

Use the real paper theme, shared controls and spacing. Match 1440 × 900 and 390 × 844. Reflow long Czech and Ukrainian labels. Maintain keyboard order, focus return and visible errors. Use the existing design system before any feature components. Add permanent typed stories with deterministic local data. Compare against these images before cleanup.

Keep the shared Launch story and its fixtures available for upcoming design changes. The [account review](../implement-account-data-management/tasks.md#prototype-ownership) records the comparison with all three production replacements and the decision to retain the study.

## Risks / Trade-offs

- Session references can survive logout on another device → enforce server invalidation and prove old sessions fail.
- A large export can exceed memory → bound buffers and fail explicitly without truncating records.
- A delayed callback could repeat deletion → require a fresh intent and invalidate proof on completion.

## Migration Plan

Add reads and export before enabling deletion. Exercise deletion against an isolated populated database. Roll back by disabling the action. Never recreate erased records during rollback.
