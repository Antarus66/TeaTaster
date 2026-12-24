# Tasks

Use the [design](design.md) for file contracts. Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for shared checks. Start from the passing preparation revision. Run alongside collection and wheels. Keep the provider configuration independent of both.

Run the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Separate provider integration

Wait for `prepare-backend-feature-boundaries`. Own `backend/tea/features/accounts/`, `backend/tea/identity.py` and the adapter setting in `backend/config/settings.py`.

- [x] 1.1 Check the starting callbacks for each provider. Record redirect destinations, cancellation behavior and the local GitHub exception without tokens.
- [x] 1.2 Move both adapters into `accounts/adapters.py`. Update the dotted setting and callback imports together. Test fresh startup and reverse resolution.
- [x] 1.3 Move provider login into `accounts/views.py`. Check POST, the provider allowlist, permitted return paths, missing credentials and retry redirects.
- [x] 1.4 Exercise callback success, denial, invalid state and repeat sign-in with simulated providers. Check stable user identity and absence of an unauthorized session.

## 2. Move session handling

After group 1, keep all endpoint edits inside accounts. Leave the common user filter and shared fixtures unchanged.

- [x] 2.1 Move account and session output to `serializers.py`. Compare guest and member fields, nullability, role values, image handling and schema names.
- [x] 2.2 Move session and logout views. Check repeated identity lookup, CSRF, cookie variance, no-store, failed logout and session invalidation.
- [x] 2.3 Switch the remaining URL imports. Remove `identity.py` after checking all dotted and direct imports. Test superuser and ordinary staff access.
- [x] 2.4 Document provider and session boundaries in the feature package. Check that the examples agree with both API operations and all provider routes.

## 3. Check the accounts branch

Wait for group 2. Record results in this change only. The coordinator owns integration and allowance removal.

- [x] 3.1 Run the accounts, admin and private API tests. Run `auth.spec.js` and the sign-in cases in `drafts.spec.js`. Exercise all three provider buttons.
- [x] 3.2 Run the backend command. Compare callbacks and page destinations with the original. Record the branch commit, affected paths, findings and skips in `verification.md`.
- [x] 3.3 Check the incoming diff for settings conflicts. Repeat the provider smoke tests and harness after the coordinator merges this branch.
