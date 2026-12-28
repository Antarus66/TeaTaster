# Terms acceptance

## Context

Current social authentication can create a user before a consent screen appears. V2 discovery returns identity and CSRF with controls negotiated by the browser. The data rights flow must remain accessible to people who decline revised terms.

## Goals / Non-Goals

Bind an affirmative decision to verified identity. Preserve direct OAuth and explicit save. Do not equate opening privacy text with consent, purchasing or account creation.

## Decisions

Extend negotiated session discovery with a `terms` link for verified pending registrations and members. Pending applicants remain guests without member authority. Offer `accept-terms` on the terms representation only while a decision is required. Register both controls in the shared reader and both proposed operations in OpenAPI. Bind POST to the exact reviewed release. On 409 fetch the new representation and require fresh consent. Rediscover the session after success. Keep ordinary guest, logout and account-rights access independent.

### Registration boundary

After a successful provider callback for a new identity, hold a short-lived, session-bound pending registration. Reuse the allauth signup continuation. Retain the safe return location and minimum provider state on the server. Create no active member or transferred draft until the verified acceptance completes. Avoid storing provider secrets in URLs or local storage.

Use the selected registration card with public legal links, informational privacy text, one initially unchecked checkbox and a disabled Create account action. Keep the provider chooser and order intact. Cancellation or timeout destroys pending state and preserves guest work. A returning member with current terms resumes directly. Show existing members a clear change notice when due. Missing historical evidence requires a first recorded agreement without backdating.

Keep required reacceptance separate from rights, export, erasure, logout and document access. Apply a server check to ordinary member writes during a pending decision. Deny bypasses without deleting content, downgrading entitlements or treating a new commercial offer as accepted.

### Operations and transaction

The proposed GET /api/v2/account/terms/ returns 200 with state, available notice metadata, required version and an optional existing receipt for a verified pending identity or signed-in member. A read never creates evidence. POST the offered type, language, version, digest and literal true with CSRF. Resolve identity and effective release server-side. Never accept a client user identifier or timestamp. Return 200 with the recorded receipt, 400 on malformed input, 403 on invalid session or CSRF and 409 on stale versions.

Lock the principal or pending attempt. Atomically complete registration and insert an immutable receipt with the resolved document key, language, digest and UTC timestamp. Enforce uniqueness per account and terms release. Idempotent retries return the original receipt. Stale versions must reset the checkbox. On failure roll back both records. Keep identity-bound receipts eligible for erasure unless a specific lawful retention requirement applies. Expose one read function to Account for the accepted date and version.

Represent optional purposes with distinct identifiers and no implicit positive value. Actual optional processing stays disabled. Distinguish notification-only updates from mandatory changes in the approved manifest. Future payment requires its own separate action.

### Frontend and verification

Readability comes from named pending, current, stale and unavailable states. Predictability requires explicit submit, no automatic acceptance and stable retries. Cohesion keeps receipt handling in account. Coupling stays low through public document links and an immutable manifest. Keep signed-in refresh and pending identity effects out of the reader.

Use the [v2 contract](../../../../backend/PRIVATE_API.md) for all product requests. Start at GET `/api/v2/session/` with `Accept: application/vnd.tea-taster+json`. Keep the validated envelope bound to the current account generation. Follow only offered relations and pass the original observation as `from`. In account feature types derive full responses from generated operations by method, status and media. Use `navigate<ResponseAlias>` with a literal operation ID, then extract data. Use `command` for empty 204. Keep direct plain JSON probes separate. Keep controls, CSRF and credentials out of drafts. Reject missing controls, unsafe targets and owner changes without guessing a URL or retrying a write.

Regenerate both schema and validators from the updated development gateway. Supply independent valid, invalid and forbidden examples. Exercise strict runtime checks against real responses during implementation and again before completion. Check server denials separately when the generator covers only success bodies. Never weaken the verification harness.

Document plain JSON and negotiated responses, bodyless HEAD for reads and the exact success and error variants. Validate `application/problem+json` by type and HTTP status. Keep private responses no-store with Cookie and Accept variance. Retain the operational readiness probe and development readers under v1. Reject retired product requests without fallback. Extend the closed control inventory, generated pair and independent live cases together before relying on new operations.

Check both provider entry points, each language, cancellation, duplicate submit, stale documents, retry and CSRF. Verify GET and POST with a fresh provider fixture, existing member and rights-only access.

## Selected design

**Selected design.** The owner selected [A · One page](http://127.0.0.1:6049/?path=/story/pages-prototypes-launch--a), `pages-prototypes-launch--a`, revision 1. The left drawer leads to one account page. Legal links open a reader. Registration uses one terms checkbox. Deletion requires separate confirmation.

Source checkout `/Users/Andrii/Code/Pet/tea-taster` at `e1c6671` with local Czech work. Preserve these temporary sources until the combined review.

- `frontend/stories/LaunchPrototype.stories.tsx`
- `frontend/stories/LaunchPrototype/words.ts`
- `frontend/stories/LaunchPrototype/review.module.css`

State | Desktop | Phone
--- | --- | ---
EN join | [1440 px](screenshots/a-en-1440-join.png) | [390 px](screenshots/a-en-390-join.png)
UA join | [1440 px](screenshots/a-ua-1440-join.png) | [390 px](screenshots/a-ua-390-join.png)
CS join | [1440 px](screenshots/a-cs-1440-join.png) | [390 px](screenshots/a-cs-390-join.png)

The preview uses synthetic names, dates, a sample initial and abbreviated documents. Its sign-out action simulates first registration. Its export and deletion buttons have no server effects. Preserve production provider controls, header and language switcher. Never publish preview identity or legal copy.

Use the real paper theme, shared controls and spacing. Match 1440 × 900 and 390 × 844. Reflow long Czech and Ukrainian labels. Maintain keyboard order, focus return and visible errors. Use the existing design system before any feature components. Add permanent typed stories with deterministic local data. Compare against these images before cleanup.

Keep the shared Launch story and its fixtures available for upcoming design changes. The [account review](../2026-12-28-implement-account-data-management/tasks.md#prototype-ownership) records the comparison with all three production replacements and the decision to retain the study.

## Risks / Trade-offs

- Two callbacks race → lock the attempt, enforce identity uniqueness and consume the verified continuation once.
- Mismatched release and browser → refuse the stale acceptance and present the effective version.

## Migration Plan

Apply additive migrations on the current leaf. Publish the exact manifest before enabling enforcement. Test old and new users. Roll back the enforcing release together with its client and retain all evidence. Never manufacture acceptance.
