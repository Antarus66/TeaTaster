# Production runbook

See [managed hosting and CI](HOSTING.md) for the cloud profile and decision gates.

## Czech language activation

Keep the candidate private through the [catalog upgrade and release checks](../backend/CZECH.md).
The launcher migrates and seeds. An existing installation also needs a reviewed
import for its own publications. Verify `wheel_translations check` against the target,
including retired rows and old links. Record the Czech tea review of the exact
client and wheel revisions before opening ingress. Keep the prior client available
for rollback. A local rehearsal supplies no production approval.

## Configure a private candidate

Use a dedicated Linux host, Docker Compose, Python 3.10+ and OpenSSL 3. Keep the candidate behind a closed firewall through verification. Use one operator-controlled directory outside the checkout per project. Copy [config.example.json](config.example.json) to `/secure/tea/config.json` and replace both domains. The reference edge terminates TLS directly on the selected IPv4 address. Use loopback for local rehearsal. Production requires ports 80 and 443 or equivalent port forwarding preserving the original client address. The HTTPS origin has one DNS host without a path or port.

Supply one file per name from a secret manager, using single-line text for credentials. Protect the parent directory (0700). Compose mounts files with host permissions. Allow the PostgreSQL user to read its bootstrap password, backend UID 65534 to read its assigned files and the gateway master to read TLS material. Confirm permissions on the target host before rollout. Avoid secrets in shell arguments, Dockerfiles and version control. [Compose secret handling](https://docs.docker.com/compose/how-tos/use-secrets/)

| Files | Recipients and purpose |
| --- | --- |
| `BOOTSTRAP_PASSWORD` | PostgreSQL initializer and role provisioning |
| `MIGRATE_PASSWORD`, `RUNTIME_PASSWORD` | Provisioner plus each corresponding job only. Use three unique random database passwords of at least 32 characters. |
| `DJANGO_SECRET_KEY` | API only. Generate at least 50 random characters. |
| `GITHUB_ID`, `GITHUB_SECRET`, `FACEBOOK_ID`, `FACEBOOK_SECRET` | API only. Use real registered pairs, with distinct secrets of at least 16 characters. |
| `LAUNCHDARKLY_SDK_KEY` (optional) | API only. Use the LaunchDarkly Production server SDK key for [release flags](../docs/feature-flags.md). Omit the file to keep flags off. |
| `TLS_CERT`, `TLS_KEY`, `STAFF_CA` | Gateway only. PEM chain for the application domain, matching unencrypted private key and trusted CA bundle for the staff verifier. |

Run these commands from the repository root, using one project name beginning with `tea-release-`. Preflight validates configuration, local certificate matching, secret presence and the effective Compose model. A failed check exits nonzero before creating containers. A build may use a separate isolated set of fixture inputs. The build context excludes those files.

```sh
python3 deployment/launch.py /secure/tea tea-release-main check
python3 deployment/launch.py /secure/tea tea-release-main build
python3 deployment/launch.py /secure/tea tea-release-main up
python3 deployment/launch.py /secure/tea tea-release-main deploy-check
```

The launcher selects [compose.production.yaml](../compose.production.yaml) explicitly.
When the SDK key file exists, it adds [the API secret mount](compose.launchdarkly.yaml).
It drains application services on upgrade, recreates containers, provisions roles, migrates, seeds, checks runtime authority and waits for readiness before serving TLS. Plan downtime. Run `stop` with the same arguments to stop the stack and retain volumes. For emergency isolation close ingress first, even if inputs are unavailable.

Rotate credentials during a drained maintenance window. Back up first. Change the bootstrap password in PostgreSQL through a protected administrative connection and update its file together. Replacing the initializer file alone cannot rotate an existing database password. Update the migration and runtime files before rerunning provisioning. Update OAuth pairs together with the provider registrations. Changing the signing key can invalidate sessions. Recreate services, verify and retire superseded credentials. Rerun the release checks after any change.

Local verification starts with `python3 -B -m unittest discover -s testing/deployment -v`. The real edge, provider logins, staff MFA and alert destination require separate staging evidence.

## Database transition and recovery

Use a dedicated PostgreSQL 17 cluster for Tea Taster. Keep the bootstrap administrator in the setup channel. The migrator owns the application tables and sequences. Provision and migrate take the same database advisory lock and the launcher serializes the whole rollout per input directory. Use one directory and one deployment controller per project. The API checks effective privileges before starting Gunicorn. Its probe connects to loopback with the canonical domain as Host and accepts only HTTP 200 with a positive readiness result. Use service health externally to remove unhealthy backends after startup.

1. Drain writes, close ingress and record the current build, schema version, owners, grants, memberships and counts of users, tasting records, links and wheel versions in protected storage. Keep a separate administrator recovery channel. Never attach the shared development volume to this stack.
2. Take a private custom-format logical backup. On a legacy installation use the existing protected administrator connection with `pg_dump -Fc --no-owner --no-acl` for the application database only. Do not copy cluster roles or credentials. Verify the backup's integrity, encrypt it at rest and restrict access. [PostgreSQL backup](https://www.postgresql.org/docs/17/app-pgdump.html)
3. Rehearse on an empty isolated project with new credentials. Use the same candidate images for rehearsal and rollout. For an existing hardened installation these example commands use two different projects and input directories.

```sh
umask 077
python3 deployment/launch.py /secure/tea tea-release-main backup > /secure/backups/tea.dump
python3 deployment/launch.py /secure/restore tea-release-restore check
python3 deployment/launch.py /secure/restore tea-release-restore build
python3 deployment/launch.py /secure/restore tea-release-restore restore < /secure/backups/tea.dump
python3 deployment/launch.py /secure/restore tea-release-restore up
```

4. Import only trusted dumps into a fresh application database. The importer refuses an existing public schema with relations. It applies the dump as the new migration role in one transaction. Retry an interrupted empty import with the intact backup. After successful import rerun `up` for interrupted setup. Unexpected ownership or extra authority blocks admission. Check the inventory, sequence-backed inserts, old account access, historical tasting contents and the same public links privately. Prove a second restore before cutover.
5. Rotate and revoke legacy shared access on the old cluster, terminate old sessions and isolate that cluster. Confirm old credentials fail and the runtime cannot create schema objects or change migration history. Never use a bootstrap login for application recovery.
6. On failure keep writes closed. Retain the failed installation for investigation. Switch back only to a previously verified build and a compatible restricted database, restoring to a new project if needed. If writes resumed, preserve and reconcile them before switching. Repeat validation and approval before opening traffic.

## HTTPS and staff admission

The reference deployment combines the edge and gateway in a single Nginx process. There is no separate forwarding listener. Terminate TLS here and preserve the TCP peer address. Keep the Docker host and networks dedicated and block direct routing to all container addresses. An upstream proxy or multiple replicas require an equivalent verified client identity and shared limits before use. HTTP redirects known hosts to the configured HTTPS domain except for the denied v1 API namespace. Unknown hosts are refused. The gateway replaces forwarding, staff and request ID headers. The API trusts this path only. The internal probe and debug documentation have no public route.

Register `https://<public-host>/accounts/<provider>/login/callback/` for each
[enabled provider](../docs/feature-flags.md#sign-in-providers). The first release
uses GitHub and Facebook. Omit Google credentials. Verify the disabled login
and callback routes before admission. Test authorization and exchange, retry, cancellation, repeat login, safe return destinations and sign-out. Verify Secure session and CSRF cookies, HttpOnly sessions, same-origin writes and rejection of missing or foreign CSRF proof.

Provision an independent staff access service before rollout. It must issue a short-lived, revocable Secure HttpOnly `tea_staff` cookie for the application host, scoped to `/admin`, after verified membership and MFA. Provide a separate authenticated enrollment and recovery path. Nginx calls `https://<STAFF_HOST>/verify` with that cookie and a generated ID, verifies the server certificate against `STAFF_CA` and requires a 2xx response. The service must return 403 for missing, expired, revoked or insufficient sessions. Do not return an HTML login page with status 200. No staff credential goes to the app. A successful decision still requires Django's active staff superuser for privileged actions. If the verifier is down, restore its service or trust bundle through an independently MFA-protected operator account. Revoke lost factors, re-enroll, retest nested paths and check the audit trail before resuming staff access. Never bypass either check.

| Budget | Included paths |
| --- | --- |
| `LOGIN` | Provider starts and admin login |
| `CALLBACK` | Provider callbacks |
| `SHARE` | Share pages and public tasting reads, including focus revalidation |
| `DATA` | Teas, tastings, share issuance, history and trash |

Each positive integer `*_RATE` is requests per minute per peer. `*_BURST` is the additional immediate burst before a 429. Example values are starting points only. Test concurrent logins, saves, focus changes, independent clients and shared networks before selecting staging values. Assets and probes are excluded. The 2 MiB body cap and share privacy headers remain in force.

### API version matrix

Use the v2 API with its matching gateway, browser and generated pair.
Both gateways reject retired routes locally with a private, non-cacheable
JSON 404. The production HTTP listener denies the v1 namespace before any
HTTPS redirect. An old tab must reload and confirm its own pending work.
Never forward a failed write to another version. To revert, restore the
[protected dual release](../testing/recovery/RELEASE.md) as a unit and
verify the populated database and pending work before reopening ingress.

| Request | Development gateway | Production HTTPS |
| --- | --- | --- |
| `/api/v1/` product routes, including slash variants | 404 | 404 |
| `/api/v2/` product routes | Django, including public reads | Same service |
| `/api/v1/ready/` | Development probe | 404 at ingress. Use a fresh private probe on demand. Only the worker liveness check repeats. |
| `/api/v1/schema/`, `swagger/`, `redoc/` | DEBUG schema for v2 and the retained probe, plus the two readers | 404 at ingress |
| v2 readiness or reader aliases, unregistered versions | 404 at ingress | 404 at ingress |

The same peer consumes one `DATA` budget across teas, tastings and trash
and one `SHARE` budget across share pages and v2 public tasting reads. Login
and callback budgets remain independent. Preserve encoded queries, CSRF,
If-Match, ETag, Link, Vary and same-origin locations across the proxy.
Keep personal data and redirects private and non-cacheable. Django supplies
cookie variance. The production gateway sets private, no-store for API
responses without an upstream cache policy, including local errors.
Static frontend assets keep their own cache lifetime.

The [ingress rehearsal](../testing/deployment/rehearse.py) checks workload
limits and bounded event logs. Its [denial checks](../testing/deployment/version_routes.py)
cover GET, HEAD, OPTIONS, POST, PUT, PATCH and DELETE on each of the 15
retired paths, including all 22 former operations. Check both slash forms and
encoded query strings over development HTTP and production HTTP and HTTPS. Its final forwarding check places
a temporary upstream behind both gateway configurations on an isolated
container network. This tests routing separately from route availability.
Use strict API verification for published operations on the candidate.

## Monitoring and release decision

Send the gateway's JSON events from container stdout to a restricted collector. Allow only `event` (denied, authentication_failed, throttled or server_error), `class`, numeric `status` and the generated `request_id`. Drop non-event lines. Django signals failed login redirects and application denials through a private response header that the gateway removes. The gateway emits one record for each matching request. Deduplicate by request ID before alerting. Alert on individual server errors, staff policy failures and sustained denials or throttling. Supervise container exits and unhealthy services independently. Raw web and request diagnostics are suppressed. Keep body, header, URL, database parameter and traceback capture disabled in all external agents. Restrict retention and test the actual paging destination with controlled failures, including one share error. Confirm one receipt and no fixture values across logs, traces and alerts.

Run these checks locally with Docker and the same host prerequisites. The rehearsal builds from this checkout, generates temporary TLS and provider inputs, uses random loopback ports, then removes only its disposable projects, volumes and image tags.

```sh
python3 -B -m unittest discover -s testing/deployment -v
python3 -B testing/deployment/rehearse.py
```

For staging use a clean, immutable revision, real registrations, trusted TLS, actual staff verifier, final rate limits and the intended collector. Use a protected, audited approval record outside the repository. Supply non-secret version IDs for the combined external policy (edge, providers, access, limits and monitoring) and credential rotation. Never put credentials or sensitive evidence in the record. Use unique filenames for each candidate.

```sh
python3 deployment/release.py /secure/tea tea-release-main policy-v1 rotation-v1 template > /secure/records/candidate.json
python3 deployment/release.py /secure/tea tea-release-main policy-v1 rotation-v1 check < /secure/records/candidate.json
```

The template records Git revision, running image IDs, configuration fingerprint, project and versions. The checker verifies the active Compose service hashes, job results and health. Regenerate and reverify after changes, including certificate renewal, service replacement and policy changes. Advance version IDs on external changes. Keep the candidate fingerprints intact and fill each row with a verifier, timestamp including time zone, protected evidence reference and result `pass` or `failed`. Include verified rollback and alert receipts.

For `deploy-warnings`, attach the result of `deploy-check`. Justify W008 by observing the edge's HTTP redirect and HTTPS application behavior on the intended domain. W004 remains pending until the operator records the HTTPS and certificate checks, HSTS owner, domain scope, duration and rollout or deferral decision. This template leaves HSTS off. Verify any subsequent header policy at the edge. Resolve all other warnings before approval.

Missing, failed or mismatched checks block release. After every control passes, an operator must record a later approval with owner, timestamp, decision reference and result `approved`. Restrict edits to authorized reviewers in the approval system. The checker validates the record, it cannot authenticate the signer. Require exit status zero from `check` immediately before enabling public routing. This is a gate for the external traffic switch. The launcher can start a private candidate without approval and does not manage firewall rules. Keep the firewall closed on any error or if no external gate is in place.

## Browser response policy

The gateway applies [browser.conf](gateway/browser.conf) to redirects, frontend pages and the separate share location. Include the whole file when a location sets its own headers. [Nginx inheritance](https://nginx.org/en/docs/http/ngx_http_headers_module.html#add_header) can otherwise drop parent headers. Preserve the enforced framing ban, nosniff, share no-referrer and private, no-store headers through every edge. Check for duplicate headers on successes, errors and redirects. Static assets keep their own cache lifetime.

The optional `CSP_MODE` field in the protected config accepts `report-only` (default) or `enforce`. Preflight and gateway startup reject unknown values. [The gateway renderer](gateway/render-policy.sh) changes only the resource header name. Framing stays blocked in both modes. Keep gateway and frontend images together. Never enable enforcement on a legacy renderer.

Each [Next document](../frontend/src/pages/_document.tsx) generates 16 random bytes as standard base64. Only the trusted HTML response header X-Tea-Style-Nonce supplies the gateway. The gateway strips incoming overrides, suppresses the private response field and permits a single valid value for style elements. Other responses fall back to same-origin stylesheets. Style attributes are prohibited. The [local contract](../testing/deployment/CSP.md) describes the checks. The browser reuses the initial document marker across navigations. Bypass shared caches for HTML, keep it private and no-store without validators and preserve immutable static assets for active tabs.

Run `python3 -B testing/deployment/privacy.py` from the root with Node 24, frontend dependencies and Playwright Chromium installed. It exercises report-only, enforcement and rollback on a disposable TLS gateway, including open documents, isolated negative controls and simulated providers. Run `python3 -B testing/deployment/rehearse.py` separately for the original rate limits, gateway, application and recovery checks. Collect only bounded event categories and counts. Keep URLs, nonces, headers, samples, bodies and credentials out of diagnostics.

### Promotion and rollback

1. Keep public ingress closed. Start with report-only and verify the actual intended edge. Check independent frame denial, the single resource policy, fresh matching document values, no cache reuse, no leaked private headers and unchanged share privacy on successes and errors. Stop on any missing observation or unexpected event.
2. On the approved private candidate only, select `"CSP_MODE": "enforce"` in config.json, then repeat `check`, `up` and `deploy-check` as above. Plan for the launcher's maintenance window. Recheck headers and confirm isolated controls report and block unauthorized styles. Verify desktop and phone sign-in, each enabled provider callback, denial of disabled providers and avatar destinations, fonts, overlays, hydration, navigation, drafts, wheel, profiles, canvas, anonymous results and errors in English and Ukrainian. Require zero unexpected events and page errors.
3. Generate a fresh release record for the exact mode and policy. The checker includes the mode and policy template digest in the candidate fingerprint and compares the deployed browser configuration with the expected rendering. Record intended-host observations and rollback evidence under `staging-browser-policy`. Require all existing staging checks and operator approval before opening traffic. Local fixtures cannot satisfy these controls.
4. To roll back, close ingress, restore `"CSP_MODE": "report-only"` and repeat the same launcher and verification steps with the compatible images. Leave nonce support, framing, MIME, referrer and cache protections in place. Existing documents retain their original policy until reload. Check open-tab navigation and a fresh page. Regenerate evidence and approval after the change before reopening ingress.
