# One account page

## Why

The left drawer has only history and tea collection destinations. Members need to see their account and control their data in one place.

## What Changes

- Add Account below My teas in the left drawer. Show details, export and deletion in the approved order.
- Support privacy requests, a portable JSON download and verified account erasure. Invalidate sessions and grants across devices.
- Protect concurrent operations, other owners, shared catalogs and pending local saves. Test recovery from old backups.

**Selected design.** The owner selected [A · One page](http://127.0.0.1:6049/?path=/story/pages-prototypes-launch--a), `pages-prototypes-launch--a`, revision 1. The left drawer leads to one account page. Legal links open a reader. Registration uses one terms checkbox. Deletion requires separate confirmation. See the [design handoff](design.md#selected-design).

## Capabilities

### New Capabilities

- `account-data` — Identity-bound access, portable export and complete erasure.

### Modified Capabilities

- `frontend-compatibility` — Expand the two-destination drawer with the approved third row and retain guest behavior.

## Impact

Account owns `/account`, Header navigation, `frontend/src/features/account/` data services and `backend/tea/features/accounts/` data operations. Add three operations discovered through the member session. Strict `npm run api:verify` must cover GET and DELETE `/api/v2/account/` and GET `/api/v2/account/export/` for account consumers.

**Parallel implementation.** Require `publish-legal-information` for shared layouts and navigation. Use the tested receipt contract from `implement-legal-document-acceptance` and recovery interface from `implement-data-retention` before integration.

Own the final Header edit, account-data handlers and the erasure transaction. Serialize discovery, migrations and generated outputs after acceptance. Reuse sharing revocation and trash locks. Integrate with `complete-production-authentication` for recent identity verification.
