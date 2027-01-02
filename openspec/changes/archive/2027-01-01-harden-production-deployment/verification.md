# Local verification · 23 December 2026

**Public rollout remains blocked.** Codex ran these checks on disposable infrastructure. The checkout included concurrent frontend work, with the combined snapshot based on `614d405`. No production credentials, registered provider, staff MFA system or external alert destination participated. Issue a fresh [release record](../../../../deployment/README.md#monitoring-and-release-decision) for the actual candidate.

## Security review findings 1–3

| Control | Observed locally |
| --- | --- |
| Configuration and isolation | Seven deployment tests passed. Rejected missing, sample, weak and reused inputs, debug mode, local callback settings and invalid origins. Verified the production service model separately from base, default, legacy GitHub and mock stacks. The default stack warned about both override filenames and selected `compose.override.yml`. Production used the explicit file. |
| Database and readiness | Repeated PostgreSQL 17 initialization and migration through `0008` preserved one seeded catalog. Only the API role's secrets were visible to the API. Extra role membership, database creation, object ownership, schema creation, migration-history updates and sequence updates failed the runtime check. Unsafe schema permissions kept the gateway down. Loopback with the canonical domain recovered after pending migrations and database downtime. The probe rejected a redirect. |
| Restore | A truncated import failed. A complete logical restore to a separate project preserved accounts, a published share, a historical tasting and its original wheel. A second import into the initialized database was refused. The previous application password no longer authenticated. Real data migration and recovery remain operator responsibilities. |
| HTTPS and identity | Only Nginx published ports. TLS, canonical redirect, unknown host rejection, forwarding header replacement, blocked readiness and debug docs, cookies, CSRF, local return rules, cancellation, bad state, repeat sign-in and logout passed with fixtures. Checked GitHub, Google and Facebook callback URLs at authorization and simulated exchange. |
| Staff | The TLS test verifier enforced admission for root, login and nested admin routes. An ordinary member remained unauthorized. An admitted superuser read admin data and added a tea type with CSRF proof. A verifier outage denied access while public and member requests succeeded. |
| Budgets and diagnostics | All four classes returned 429 independently, accepted subsequent traffic and preserved a second peer's budget. Assets, internal readiness, share revalidation, private headers and the 2 MiB limit were checked. The local event stream reported denials, retry redirects, throttles and one correlated share failure. The captured output contained no tested sensitive markers. |
| Release gate | Missing evidence, failed controls, stale records, a mock service override and absent approval were blocked. A synthetic complete record became eligible and only passed after simulated approval. No actual release was approved. |

The [rehearsal](../../../../testing/deployment/rehearse.py) passed end to end using loopback, disposable certificates and private input directories. The local rate fixture uses 60 requests per minute and a burst of three per class. These values have no staging sign-off. The gateway and TLS edge share one process. No additional proxy hop is trusted.

The final local run used these Docker image IDs. Provisioning, migration and the API used the same backend image. Both databases ran on disposable volumes. The rehearsal removed its containers, volumes and image tags after verification.

| Service | Image ID |
| --- | --- |
| PostgreSQL | `sha256:3ad001d39dd71a345308556d144cc818fd2c208cc734de66563d3853069616a2` |
| Backend | `sha256:12e15513d3f4ac68d0ddb167d25caaf17c8f550e94a6d7af08b1fdefac34e2df` |
| Gateway | `sha256:cdc3dfe4eaee46d2b5ca904e3bf3cc370e80334bbf7ccf8d2b8cc02862dc202b` |
| Web | `sha256:3a2f5a0cfca588b7415c7aada6151b567faa40bf82eabd4c254f1973d73ac804` |

## Regression checks

- The isolated mock stack passed 31 Django tests and `spectacular --validate --fail-on-warn`. The legacy localhost GitHub callback test passed separately. A temporary copy confirmed both Next.js guest Fast Refresh and Gunicorn reload with a changed readiness response.
- The combined snapshot passed 25 Playwright journeys across auth, drafts, profile review, publication and review, including admin access and public revocation. No skips. An additional temporary browser harness exercised eight sign-in tests over the candidate HTTPS listener using a test-only API override. Both the header and tasting details worked for all providers. The harness adapted the Lemon fixture label after the catalog publication check. The override is excluded from production.
- `npm run verify:design` passed lint, type checks, 136 unit tests, 263 Storybook checks and 19 board comparisons. Inspected `Pages/History/Guest` and `Pages/Review/Public` with `npm run storybook` in English and Ukrainian at 1440 × 900 and 390 × 844. The existing design-system compositions fit both widths without page errors. No component, story or baseline changes were needed for this work. Phone checks used browser emulation.

## Pending staging evidence

- **5.3** Local `check --deploy` reported only W008 and W004. The test edge performed the HTTP redirect. Verify the actual edge and record the HSTS policy decision, certificate and host checks, cookie and CSRF results, private readiness, real provider callbacks and logout.
- **5.4** Verify real staff MFA and recovery, role boundaries, private origins, tuned budgets, one redacted alert receipt and recovery on the intended infrastructure. Complete the candidate record and obtain operator approval before opening traffic.
