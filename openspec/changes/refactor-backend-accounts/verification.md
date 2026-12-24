# Account verification

## Before the move

The branch `codex/tt26b9/accounts` starts at the passing preparation commit `f4dd86a`.
The original revision is `4e258406b4abc115227e2259398ab947a5edc74b`.

I used `compatibility.original` and `fresh_stack` to run four original Django tests on PostgreSQL.
The social, access and session tests passed. I also sent requests with Django's client and the original simulated providers.

| Provider | Callback | Callback with local mode at localhost:8080 |
| --- | --- | --- |
| GitHub | `/accounts/github/login/callback/` | `http://localhost:3000/api/auth/callback/github` |
| Google | `/accounts/google/login/callback/` | Same path at the incoming origin |
| Facebook | `/accounts/facebook/login/callback/` | Same path at the incoming origin |

For all three providers, GET on the login path returned 405. A POST without credentials redirected to `/?signin=retry`.
A denied callback returned the same redirect without a session. An invalid state returned the retry redirect.
Success returned to `/new-degustation`. A second login reused the user.
The session OPTIONS response named the view `Session` with an empty description.

## Pre-merge evidence

The implementation commit is `31ace2826b87856518184c74732e87ca8f70052c`.
It replaces `backend/tea/identity.py` with adapters, views and serializers in `backend/tea/features/accounts/`.
It also updates that feature's URLs, tests, README and the social adapter path in `backend/config/settings.py`.
The original test IDs and assertions remain. No test map, reference, migration or client changed.

| Check | Result |
| --- | --- |
| Focused PostgreSQL tests | All 15 passed in a fresh stack. Django checked `tea.features.accounts`, `tea.tests.test_admin` and `tea.tests.test_private_api`. |
| Additional contract tests against the original | All seven tests from `test_providers.py` and `test_session.py` passed. Only the fixture import used the original location. |
| Local GitHub mode | Fresh processes on both revisions used the same callback URL for authorization and simulated token exchange. Both hosts returned to `/collection`. |
| `python3 testing/backend/verify.py` | All 44 harness tests and 50 Django tests passed. No missing, duplicate, skipped or failed tests. |
| API and database | The original and candidate matched on 180 requests, 23 operations, 112 routes and ten model snapshots. The schema matched. Nine migrations and two seeds passed with 170 stable IDs. |
| `npm ci --no-fund --no-audit` and `npm run browser -- auth.spec.js drafts.spec.js` | All 20 Playwright tests passed with Node 24 and simulated providers. The project `tt26b9acct` used loopback port 8762. Cleanup removed the project and its volume. |
| Source and instructions | Ruff lint and format passed on the accounts package. The instruction check found no violations in its README. OpenSpec strict validation passed for this change and all 27 items. |

### Scenario evidence

- `SocialTests.test_callbacks` checked denial, invalid state and repeat sign-in for each provider. Both user IDs and account UUIDs remained stable.
- `ProviderTests` checked login methods, callback names, missing credentials and the return paths. Other paths and external destinations returned to `/`.
- `SessionContractTests` checked guest and member fields, the first social image, role flags, caching and OPTIONS. The original names remained `Session` and `Sign Out`.
- `SessionTests.test_csrf_logout` checked failed logout, successful logout and invalidation of the old session.
- `AccessTests` and `PrivateAPI` checked owner scope and denied access. `SessionContractTests` also checked both administrator flags independently.
- `auth.spec.js` exercised all three provider buttons from the header and tasting details. It also checked cancellation and session retry.
- `drafts.spec.js` exercised local recovery, account changes, draft conflicts and sign-out across tabs.

### Remaining work

The branch resolved six legacy findings in `backend/tea/identity.py`. The integrator removes one APP_ROOT and five DEFINITION records.
The harness reported 58 remaining boundary findings, 75 lint findings and eight formatting findings across the backend.
No new findings appeared. The existing E501 at `backend/config/settings.py:92` concerns an unrelated password validator.
The final integration owner retains that correction. This branch changed only the adapter setting.
The tests used simulated providers. They establish local behavior only. The coordinator owns the post-merge checks.

## Integration

The coordinator reviewed worker 084eb5d and tested the combined tree at 574c9bd.
The default backend command passed. The original reference remains unchanged.
The integrator removed resolved allowances. The combined report lists 128 original occurrences.

~~~text
PASS harness 44 tests.
PASS http 180 requests, 23 operations, 112 routes and 10 model snapshots match the original.
PASS migrations 9 application migrations.
PASS schema 23 operations.
PASS seed Two seeds, 170 stable IDs.
PASS tests 59 tests, 0 failed, 0 skipped, 0 missing, 0 duplicate IDs.
  20 passed (23.1s)
~~~
