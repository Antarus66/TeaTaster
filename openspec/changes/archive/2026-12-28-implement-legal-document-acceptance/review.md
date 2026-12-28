# Registration implementation review

The account feature owns the terms review, decision and registration.
The initial deployment still requires approved legal documents and real
provider verification. The local gateway used the reviewed preview manifest
and simulated provider exchanges.

## Boundaries and decisions

- **Readability.** RegistrationGate coordinates discovery, a pending
  decision and a refreshed session. Registration renders the card.
  The longer view functions keep each small screen and its state transitions
  together. They received architecture warnings for length.
- **Predictability.** A verified guest or member explicitly checks the terms
  control and submits. Changed versions and languages clear the decision.
  Retry only reads. Cancel ends the pending session without member cleanup.
- **Cohesion.** The account services use the original session observation
  and terms response. Types, services, tests and registration components
  stay under `frontend/src/features/account`. The shell Layout uses the
  account entry point. Shared translations stay under `shared/i18n/locales`.
- **Coupling.** LegalLinks and LegalFooter own document reading and focus
  return. The shared notice model supplies the digest. The registration
  feature uses the existing checkbox, button, heading and landscape.
  Public documents and shared results bypass the private session.
- **TypeScript.** GET and POST response aliases use generated operations,
  status and negotiated media. The request uses the generated JSON body
  with literal true. Services check ownership, controls and version before
  writes. The architecture scan found no dependency or seven-file violations.
  The account extension requires no edits to unrelated product operations.

## Local evidence

The permanent Storybook IDs use `account-registration--` followed by
`unchecked`, `checked`, `unavailable`, `stale`, `submitted`, `renewal`
and `notice`. All 42 combinations of those seven states, three languages
and two viewports rendered in the live catalog. Keyboard selection and reader
focus return passed. The full shell uses the real language switcher, Cancel
and configured rights holder in place of the simulated identity.

The panel fill spanned the same vertical pixel rows in the selected A
revision 1 join images and local shell captures. The 366 px phone card began
at x=12 and the 520 px desktop card at x=460. No references changed.

| Locale | 390 × 844 | 1440 × 900 |
| --- | --- | --- |
| English | 116–361 | 146–395 |
| Ukrainian | 136–449 | 153–451 |
| Czech | 116–430 | 146–395 |

The implementation run verified both API representations, all 130 examples,
228 live responses and 210 retired denials. The API inventory expands to
22 v2 operations, 107 independent resource cases and 21 negotiated examples.
The UI branch's original inventory assertions blocked `verify:frontend`.
The architecture stage passed with local count updates, left for the
account API coordinator to reconcile. Typecheck, formatting, 362 unit tests
and the production build passed. Across the original browser run and focused
reruns, 62 distinct cases passed, including provider return, renewal,
notice-only access, retries, draft retention and public routes. Cold route
timeouts passed on rerun. Two responsive fixtures required a current terms
response. A separate fresh registration check confirmed cancellation revoked
the pending session and the same guest draft survived a fresh explicit
agreement. The name-collision regression initially failed with 403 and passed
with 17 focused authentication tests after the repair.

## Handoff

Keep final account rights, final paired API verification, the integrated
frontend and design run, and the shared prototype cleanup pending until
the coordinator supplies results on the combined candidate.
