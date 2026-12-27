# Prepare Tea Taster for managed hosting

## Setup checkpoint

On 27 December 2026 read-only inspection found public repository
Antarus66/TeaTaster, ID 451509933, owner 7629380. The main branch at
d48bb5f693fe5c3a4cfe6f7b9e0415d40643406e had no branch protection.
These local changes have no remote CI result. Before applying anything
read the repository and main branch APIs again. Inspect actual writers,
rules, environment restrictions, billed minutes and available reviewers.
Stop if either numeric ID changes or trusted workflow protection is missing.

The [operator record](operator.json) contains the approved public fields.
Verify any required registered address separately. Never substitute a
residential address inferred from the registry. Confirm an available domain
with its renewal price and taxes. Verify both support and privacy aliases
inbound and outbound. A null field blocks use as a public profile. Use
synthetic inputs for rehearsal.

The agent checks the signed-in AWS, Neon and DNS identities and the common
EU region, existing resource tags, previous configuration and effective
quotas. Save this evidence outside the checkout. No AWS resource, Neon
project, identity provider, alert destination or DNS authority is verified
yet. Ask the owner only for provider challenges, legal decisions or specific
cost and access authorization. Retry read-only inspection after a challenge.
Reuse exact matches, stop on a conflicting name, preserve unrelated records
and do not create or resize anything when scope or cost is unresolved.

Budget one Lightsail Small, 0.5 shared vCPU and 1 GB, at the planned $15 per
month, with Neon Free PostgreSQL 17. Check offers, regional availability,
CloudFront, S3, DNS, domain renewal, staff verification, monitoring, Actions
storage and taxes before any purchase. The approximate total ceiling is $20.
Do not enable paid overages. Roll back only changes recorded in the protected
checkpoint. Close admission before restoring an earlier configuration and
preserve every database and recovery object.

## Continuous verification

Require **Tea Taster CI**, retaining **Frontend architecture** during migration.
The required check examines six independent results including browser journeys,
live v2 contracts, both backend modes, upgrades, deployment drills, hosted
Linux boards and workflow policy. All changes run on PRs, merge groups and
main. Only newer PR runs cancel earlier runs. CI uses read-only ephemeral
Ubuntu 24.04 hosts with full history. It cannot request OIDC. Diagnostic
uploads contain synthetic board PNGs for two days. The three amd64 image
archives from main expire after three days. Trust only a completed push run
with all checks passing. Compare the billing dashboard against job durations,
artifact sizes and retention after the first real PR. No CI success opens access.

## Database and worker checks

Compose uses the local database. A managed job needs TEA_DATABASE=neon and
a direct TEA_NEON_HOST with a verified CA and hostname. The backend refuses
a pooler or an incomplete profile. Each worker checks pending migrations
and connectivity on boot with three bounded attempts. The API container
tests GET /healthz on loopback every five seconds. The worker serves this
path outside Django without a query. It does not assert database health.
Keep operational routes private. For a fresh internal readiness check run
`python -m config.probe` inside the API container on demand and during
release inspection. A failed check blocks admission. Never replay a write
in response to a failed health check.

The production API owns /var/lib/tea-removals in a separate named volume
with mode 0700. Preserve this across database recovery and never delete
production volumes with Compose down -v. Keep the independent journal in
restricted S3 for Neon. Disposable local tests use their own volumes.

Review found no change to product serializers, owner isolation, access
checks, API media, CSRF or callback behavior. The startup check only reads
migration metadata and closes connections. Setup still holds the existing
advisory lock. Transactional writes and their retry policy are unchanged.
The failure path reports setting names only. Test database outage, TLS
rotation, real wake and idle behavior on the intended service before launch.

## Owner decisions

Only the owner may dispatch **Prepare release** for a reviewed main revision.
This begins a maintenance window, potentially covering the entire private
verification period. Verify a fresh pre-change recovery point before migration.
Keep the candidate private until the owner separately starts **Deploy production**
for that exact candidate. Reject stale, missing or different evidence. Rollback
requires another owner decision, validated compatibility and reconciliation
of newer writes. Never replace the database in place.

## Interaction evidence

Use testing/deployment/burst.cjs with a restricted JSON input on stdin
on the private HTTPS origin. Set origin, candidate (SHA-256), region, run
(unique 32 lowercase hex), device (desktop or phone), state (awake or
suspended) and storageState containing only the short-lived tester cookie.
Keep the tester cookie outside source and logs. Independently confirm the
database state for each run, waiting beyond the idle window before every
cold burst. Do not warm the origin with probes. Each burst creates five
fresh contexts. Collect at least four bursts per group and keep every result,
including errors. Match run IDs to protected observations in performance.py.
The nearest-rank p75 must be at most 2500 ms in each group with zero errors.
Record separate synthetic save latency, cleanup, CPU, RSS, errors, restarts,
region and transfer against the same candidate. A local run grants no approval.
