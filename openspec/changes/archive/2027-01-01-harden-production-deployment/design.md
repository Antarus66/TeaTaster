# Design

## Context

Run repeatable tests locally. Verify live controls on the same production host, ingress and configuration that will serve users. Restrict access to authorized testers until the owner approves publication. Use dedicated test identities and isolate restore drills from live data.

See the [proposal](proposal.md) and the [platform](specs/application-platform/spec.md) and [account](specs/account-access/spec.md) deltas. The [roadmap](../../../roadmap.md) leaves hosting open. The [base Compose file](../../../../compose.yaml) shares its database environment across services, runs migrations and wheel initialization, then gates the gateway on an HTTP probe. [Nginx](../../../../gateway.conf) forwards its local scheme. [Django](../../../../backend/config/settings.py) derives cookie security from debug mode. The report tested local defaults. The real edge and existing production grants are unknown.

## Goals / Non-Goals

**Goals**

Provide one reproducible production launch and upgrade path, and distinguish what can be proven with disposable infrastructure from what operators must demonstrate on the final ingress path.

**Non-goals**

Provider procurement, a new sign-in or admin UI, domain model changes, live deployment and the separate remediation work in findings 4–9 are outside this change. Preserve permanent public links and existing owner checks.

## Decisions

### Production verification contract

Use the [integrated API](../../../../backend/PRIVATE_API.md) for production verification. The canonical HTTP redirect excludes retired API traffic, which must receive a non-cacheable 404 before redirect. Forward v2 negotiation and proof headers without modification, keep session discovery read-only and use CSRF-protected session DELETE for logout. Verify v2 rate classes, conditional writes and anonymous sharing through the actual gateway. Keep the existing private readiness probe and hide operational and development paths publicly.

### 1. Validate a standalone production configuration

Use a documented launcher under `deployment/` that selects only `compose.production.yaml` and an explicit production project and environment. A production overlay would inherit the base file's shared environment and defaults. A standalone file makes the credential recipients and published ports reviewable. Reuse the production Dockerfile targets. Test the effective service definitions for drift against the base build, local reload, GitHub compatibility and disposable mock stacks.

Before creating services, validate inputs and the resolved configuration without printing values. Check the same service-specific constraints at production process startup so restarts also fail closed. Keep build-time `collectstatic` independent of runtime secrets. Grant secret files only to consumers and keep values out of build arguments, command lines, rendered reports and version control. [Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/)

| Contract | Producer and consumer | Verification before integration |
| --- | --- | --- |
| Single `PUBLIC_ORIGIN` | Operator supplies one HTTPS domain origin. Derive the edge host, Django host and probe Host from it. | Reject wildcards, local names, user info, paths, query strings, fragments and conflicting host overrides. |
| Process settings | Production selects debug off, real WSGI, fixed production images, a generated Django secret and a complete credential pair for each enabled API provider only. | Reject debug or local callback flags, blank values, sample keys including the build key and Django deployment key warnings. Verify sanitized errors. |
| Database credentials | Bootstrap, migration and runtime jobs each authenticate separately. The API receives only the runtime database credential. | Reject repeated roles, reused credentials and sample passwords. Check secret mounts and effective grants. |
| Trusted ingress | The private gateway accepts only requests forwarded by the TLS edge. The edge supplies the verified client address and a generated correlation ID. | Validate the trusted source, canonical host, scheme and address with a disposable proxy before integration. |

### 2. Grant database privileges by duty

Use distinct bootstrap, migration and runtime logins. Changing `POSTGRES_USER` alone leaves existing volumes and object ownership unresolved. A one-shot provisioning job with administrative authority establishes roles, limits public schema creation and reconciles ownership for the application database only. Provision secrets through a restricted setup channel. Serialize setup per database and stop on unexpected ownership or failed checks. Keep bootstrap credentials out of the migrator and application.

The migration identity owns application objects, runs `migrate` and `seed_wheel`, and reconciles explicit grants after each migration. Give runtime connect, schema usage, necessary application data operations and sequence usage, plus read access to migration metadata for readiness. Check the grant list against newly created objects. Avoid broad default write grants over migration history. Verify effective ownership, inherited privileges and assumable roles as well as direct grants before Gunicorn starts. [PostgreSQL privileges](https://www.postgresql.org/docs/17/ddl-priv.html) · [Default privileges](https://www.postgresql.org/docs/17/sql-alterdefaultprivileges.html)

Use the existing readiness endpoint over container loopback with an explicit canonical Host. Require HTTP 200 and `ready: true`, with no redirect following. Keep the existing database and pending-migration checks. Restrict the probe to internal traffic at ingress. This avoids weakening the host allowlist or depending on the gateway during its own startup.

### 3. Establish one trusted path for HTTPS and staff admission

The edge owns certificates, canonical host validation, HTTP redirect and the HSTS rollout decision. Reject unknown hosts before redirects. Keep the gateway reachable only by the trusted edge using a private binding and access rules. Give the API, web and database services no public listeners. Require protected transport between hosts. For the reference deployment, the edge forwards accepted HTTPS traffic only and strips client-supplied forwarding, staff and correlation headers. The gateway sets the canonical Host and verified HTTPS scheme consistently for all upstream locations. Configure Django proxy SSL trust only on this restricted path. Relaying the local HTTP scheme would reproduce the current callback and origin mismatch. [Django proxy settings](https://docs.djangoproject.com/en/5.2/ref/settings/#secure-proxy-ssl-header)

Use a staff policy at the edge for the entire normalized admin path, including the bare root, login and nested routes. Require verified staff membership and MFA. Deny access when the policy is unavailable or unconfigured. Enforce routing parity between the edge and gateway so only the protected admin path can reach Django admin. A private MFA-gated access service can satisfy this contract. Keep authorization with [TeaAdmin](../../../../backend/tea/site.py) and ordinary owner scope with [Django identity handling](../../../../backend/tea/features/accounts/services.py). Edge identity alone cannot grant Django privileges. This keeps MFA outside the application and preserves social login for members.

The two same-origin staff challenge routes do not require a separate
CloudFront signing key. Keep the production admission gate on both routes.
The viewer rejects malformed requests. The broker checks a separate origin
secret, the deployment, a single-use attempt and proof, staff membership,
password and authenticator MFA. Treat browser headers as untrusted.
The shared per-minute limit can temporarily block staff entry during abuse.
Test the upstream throttles and independent revocation while the site is closed.


### 4. Bound traffic and retain safe monitoring signals

Apply separate request budgets at the production gateway using only the verified client address. Use one shared counter zone per class across workers. An installation with multiple gateways must enforce equivalent aggregate limits at a shared edge. Application-only throttling would still consume backend workers. Require a finite rate and burst per class in the deployment configuration, exercise small deterministic values in tests, and record values verified on the production gateway before release. [Nginx request limits](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html)

| Class | Coverage |
| --- | --- |
| Login | Provider starts and admitted admin sign-in requests |
| Callback | Provider return paths, independently budgeted so a start cannot consume its callback |
| Sharing | Public share HTML and public tasting reads |
| Data operations | Collection and history lists, tasting writes including share issuance, trash listing and mutations |

Return 429 for excess traffic before proxying. Use explicit route precedence, preserve private share headers and the body cap, and exclude internal probes and static assets. Check that normal browser bursts work, including focus revalidation.

Keep [existing path suppression](../../../../backend/config/redaction.py). Emit allowlisted events from the layer that decides the outcome, including application authentication failures that return redirects. The edge owns staff denials, the gateway owns throttling and upstream HTTP failures, and Django owns application authentication and permission decisions. Use a generated request ID, fixed route class, outcome and status. Deduplicate correlated failures. Exclude raw request lines, exception payloads, cookies, tokens, OAuth values and notes from access logs, error logs, traces and alerts. Exercise synthetic events through the actual collection path. Blanket request logging risks recording bearer URLs. [OWASP logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

### 5. Separate repeatable tests from production evidence

Use an isolated Compose project, temporary secrets, a disposable PostgreSQL 17 volume and test TLS ingress to verify the contracts. Keep test access decisions and provider substitutes confined to fixtures. Regression-check existing design-system surfaces with the [Storybook catalog](../../../../frontend/stories/README.md) and browser journeys. Only real production callbacks and staff admission can establish external integration.

Record the revision, image digests, non-secret configuration and policy versions, timestamp, verifier, results and redacted evidence in a release checklist. Bind each check to its relevant inputs. Mark missing, failed or stale checks as blocked. Review `manage.py check --deploy` against effective settings. For W008 record the verified edge redirect. For W004 document HSTS ownership, scope and rollout decision after HTTPS validation. Require resolution of other warnings. Local test results alone cannot authorize release. [Django deployment checklist](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/)

## Risks / Trade-offs

- **Production configuration drift** → Compare resolved configurations in tests and maintain a single documented launch command.
- **Overly restrictive grants or interrupted upgrades** → Rehearse on restored data, verify sequences and catalog publication, and rerun provisioning before admission.
- **Staff lockout or shared client budgets** → Verify independently authenticated staff recovery, denial during policy outages and ordinary traffic from shared networks on the production service with public access closed.
- **Diagnostic data loss** → Validate safe event delivery and correlation end to end, including failures on share routes.

## Migration Plan

1. Build the candidate and run the local matrix. For fresh installs provision dedicated roles before migrations. For upgrades rehearse the following steps on a private restored copy.
2. Before converting an existing database, drain writers, capture ownership and grants, take a protected backup and prove restore. Reconcile only the intended application objects. Rotate legacy shared credentials and remove old runtime access. Keep administrative recovery access separate.
3. Apply migrations and idempotent seeding, reconcile grants, verify privileges, compare existing records and wheel versions, and exercise reads and writes. Admit the gateway only after internal readiness passes.
4. Verify the candidate behind the intended edge on the production service with public access closed. Record evidence for every required check. Keep public traffic closed until release approval.
5. On failure keep traffic closed. Roll back to a previously verified build and compatible restricted configuration. For partial ownership changes, reconcile from the saved inventory or restore to a fresh isolated database before reopening writes. If writes have resumed, preserve and reconcile subsequent changes before any restore. Never grant the API bootstrap privileges to recover service.

## Open Questions

Which host, access provider, monitoring destination and client budgets will the operator select? Supply these environment-specific values before production verification. The admission and evidence requirements apply to every selection.
