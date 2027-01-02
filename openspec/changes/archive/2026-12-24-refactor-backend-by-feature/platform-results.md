# Platform and deployment results

Candidate `d1d9487db1b1863a473c152e2708b994e1e17c5d`.
The original revision is `4e25840`. Production release remains blocked pending external verification and approval.

## Local environments

Export the tracked sources from the candidate into a new directory for each case.
Use a distinct project name, loopback port and synthetic settings. Start from `compose.yaml` with the indicated override.
Check the home page, readiness and initial wheel through each gateway. Compare the wheel digest after each test.
Change only the temporary export. Check a temporary attribute on the home heading and a unique log marker in the readiness handler.

| Configuration | Port | Observation |
| --- | ---: | --- |
| Base only | 8773 | The seeded wheel survived project recreation on the same volume. Stopping PostgreSQL gave 503. Restarting it restored 200. Reverting the disposable tea schema to 0008 gave 503 until migration. Neither source edit affected the built images. No mock module or development mount was present. |
| Development override | 8774 | The open page and API both reloaded. Readiness stayed 200 and wheel data matched. |
| Test override | 8775 | The mock module was present, only the loopback gateway accepted traffic and the separate callback listener was absent. Both edits reloaded. |
| GitHub override | 8777 | The callback listener used local port 8787 with the original Host header. A denied callback redirected to the original retry location. The path without the query returned 404. Both edits reloaded. |

The original readiness view lived in `config/urls.py`. The first original-only isolation probe used the new file name and stopped.
Repeating the control with the original path passed. The candidate uses `config/views.py`.
Both copies preserved the readiness contract. The dedicated callback test avoided the occupied port 3000.

## Production-shaped tests

Use [the runbook](../../../../deployment/README.md) with local Docker, Node 24, Chromium and OpenSSL.
Run these commands separately at the repository root. They use local fixtures.

```sh
python3 -B -m unittest discover -s testing/deployment
python3 -B testing/deployment/rehearse.py
python3 -B testing/deployment/privacy.py
```

All eight unit tests, the deployment rehearsal and the privacy rehearsal passed on both revisions.
The candidate exercised 30 distinct documents in each policy step.
Report-only, enforcement and rollback each produced zero application violations and zero page errors.
The isolated negative controls worked. Existing tabs continued to work through rollback.

## Active deployment scenarios

The following mapping uses the order in the [account delta](../2027-01-01-harden-production-deployment/specs/account-access/spec.md)
and [platform delta](../2027-01-01-harden-production-deployment/specs/application-platform/spec.md).
Each local check passed. The table identifies the boundary of each result.

| Scenario numbers | Local evidence | External scope |
| --- | --- | --- |
| Account 1–3 | Check the admin boundary, read-only inspection and ownership in the Django suite and deployment application fixture. | No real account data used. |
| Account 4–5 | The gateway checked local verifier admission. Django independently required staff and superuser status. | Real staff admission, MFA and recovery remain pending. |
| Account 6–7 | Local provider tests checked callback URLs, identity reuse, failed state and retry. The edge rehearsal checked redirects. | Actual provider registrations and code exchange remain pending. |
| Account 8–9 | The TLS fixture checked cookies, session invalidation, allowed writes and rejected origins or missing CSRF proof. | Repeat on the intended host. |
| Platform 1–3 | Check database failure, missing migration and domain-only exposure through the probe and gateway. | Actual private origins and external routing remain pending. |
| Platform 4–5 | Check image isolation, fresh installation and the production web build. | No deployment to a remote host. |
| Platform 6–7 | Run preflight, input rejection, secret file and Compose configuration tests. | Only synthetic inputs used. |
| Platform 8–10 | Check fresh grants, recovery, retries, incomplete import, unsafe grants, restore and role separation. | No changes to existing databases. |
| Platform 11–12 | Test canonical host, forwarded headers, proxy trust, HTTPS and redirects on loopback. | Actual DNS, TLS and HSTS decisions remain pending. |
| Platform 13–14 | Test throttle thresholds, recovery and ordinary application journeys. The separate privacy run uses a larger test budget. | Tune and check final limits on the intended edge. |
| Platform 15–16 | Check bounded event categories and sensitive values in disposable logs. | Delivery to the real alert destination remains pending. |
| Platform 17–18 | Release tests reject incomplete evidence and a different candidate. A synthetic complete record tests eligibility. | No live eligibility or approval follows from this fixture. |

Leave [staging tasks 5.3 and 5.4](../2027-01-01-harden-production-deployment/tasks.md) with the deployment owner.
No real provider, staff service, alert collector or production credentials participated.

## Cleanup

All temporary projects used separate volumes. The integrator compared the final volume list with the initial inventory.
The names matched. Both developer databases kept their original volume creation times.
During preparation the existing development API lost its mock mount on reload.
The integrator restarted the same container. All eight original developer containers retained their IDs.
The local readiness check on port 8736 returned 200. The batch left no temporary containers or volumes running.
