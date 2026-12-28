# Registration and protected writes

The Accounts owner reviewed tasks 2.1 and 2.2 on `bc6c1a8` with the changes
in this commit. All code and tests are under
[`backend/tea/features/accounts/terms/`](../../../../backend/tea/features/accounts/terms/).
The provider exchange uses synthetic credentials. Django, allauth, CSRF,
sessions, transactions and row locks run against disposable PostgreSQL.

## Findings and retests

Four of seven new regression tests failed on the original code.

| Caller and finding | Change and observed result |
| --- | --- |
| Session and terms discovery retained expired registration data. | `adapters.pending_registration` discards expired or rebound attempts. At 899 seconds the guest can review terms. At 900 seconds submission returns 403 and the continuation is gone. Moving the continuation to a different guest session also fails. |
| The request serializer coerced numbers to strings. | `TermsAcceptanceSerializer` rejects numeric versions and digests with 400. A valid but superseded release returns 409. `services.accept_terms` checks the release before invoking provider persistence. |
| A later informational notice could let an account skip an intervening mandatory renewal. | `queries.decision` uses `snapshots.renewal_required` for all decisions. A member who missed the mandatory release remains blocked until accepting the current release. A notice alone still permits access without a new receipt. Unknown previous releases require review. |
| Revocation after authentication could leave a request authorized to insert a receipt. | `services.accept_terms` locks an active member and checks the session owner and expiry under a database lock. Deleting the session before the transaction returns 403 and writes no receipt. |

## Access and design review

- **Ownership.** The provider adapter controls session continuity. The
  transaction controls registration and receipts. Validation handles request
  types. A decision about renewal belongs to the release history reader.
- **Policy.** The current and historical documents use one immutable manifest.
  The synthetic three-release test changes only that manifest and exercises
  discovery, writing and acceptance. No synthetic evidence is backfilled.
- **Provider behavior.** GitHub, Google and Facebook all returned guests to
  the requested home, collection and tasting routes. A pending session could
  not save a tasting. CSRF-protected cancellation destroyed the attempt.
  Replacing the callback rotated both the session key and the CSRF proof.
- **Least authority.** Terms discovery still returns the reviewed documents.
  Logout succeeds during renewal. Direct requests with current CSRF and
  conditional tags fail for tea creation and editing, tasting save and
  correction, sharing, trash, restore and purge. Denials contain no private
  response data. The test checks private cache headers and unchanged counts.
- **Boundaries.** No new HTTP route, model, migration, administrator,
  discovery or schema definition was needed. Member acceptance adds one
  session-row lock, independent of collection size. The existing conditional
  tasting correction still checks ownership and terms in its lock query.
- **Shared checks.** Both acceptance paths lock the session and check its
  actual expiry after waiting. New registration additionally checks the
  verified session binding. The member path requires the current account ID.
  The release decision also gates ordinary member writes.
- **Transactions.** Two simultaneous attempts with one pending cookie
  produced 200 and 403. Only one user, social account and receipt survived.
  A retry in the new authenticated session returned the original locale.
  Existing tests cover concurrent member acceptance, rollback and erasure
  of the receipt. No new exception or permission was added.

## Verification scope

The focused Django run passed all 18 tests across
`tea.features.accounts.terms.tests`, `tea.features.accounts.tests.test_terms`
and `tea.features.accounts.tests.test_reauthentication`.
The pending-session concurrency test passed three additional isolated runs.

On the source committed as `d838e0e`, `python3 testing/backend/verify.py` and
its `--strict` form each passed all 17 stages. Each run covered 111 harness
tests, 307 application tests and 21 tests without historical adapters. Neither
run reported failed, skipped, missing or duplicate tests. The checks included
16 migrations, 181 historical requests, 111 routes and 23 schema operations.
The inventory of 635 scenarios measures declared coverage only.
Strict validation of `implement-legal-document-acceptance` also passed.

The coordinator retains tasks 2.1 and 2.2 until the real browser journeys
cover both provider entry points, guest draft preservation, public legal
pages and access to rights, export and erasure during a pending decision.
The last two resources are absent from this checkout. Repeat generated-pair
and strict live API verification on the integrated candidate under task 3.4.
Provider fixtures and the preview document manifest confer no production
approval. No frontend or temporary prototype files changed.
