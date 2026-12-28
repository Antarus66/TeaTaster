# Terms acceptance

## Why

A provider login cannot prove which terms a person accepted. Record the exact document without treating the privacy notice as consent.

## What Changes

- Require an affirmative choice on registration. Distinguish new accounts from returning members, including existing users without evidence.
- Record version, language, content digest and server time. Explain material changes and request fresh agreement only when necessary.
- Protect guest work, legal information, logout and data rights during a pending decision. Leave optional purposes inactive.

**Selected design.** The owner selected [A · One page](http://127.0.0.1:6049/?path=/story/pages-prototypes-launch--a), `pages-prototypes-launch--a`, revision 1. The left drawer leads to one account page. Legal links open a reader. Registration uses one terms checkbox. Deletion requires separate confirmation. See the [design handoff](design.md#selected-design).

## Capabilities

### New Capabilities

- `terms-acceptance` — Server enforcement, registration, terms history and independent optional purposes.

### Modified Capabilities

None.

## Impact

Accounts owns `backend/tea/features/accounts/terms/`, registration checks, migration and `frontend/src/features/account/` acceptance services and view. Add two v2 operations for GET and POST `/api/v2/account/terms/`. Discover the terms link from the session and submit the offered acceptance action. Test both with strict `npm run api:verify`.

**Parallel implementation.** Require `publish-legal-information` with tested version lookup and registration links. Verify the provider entry contract before binding new sign-ins.

Coordinate provider callbacks with `complete-production-authentication`. Own acceptance writes and the terms migration. Supply the immutable receipt reader to `implement-account-data-management`. Serialize backend discovery, schema and generated files with that worker and the active REST changes.
