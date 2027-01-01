# Design

## Context

`deploy.yml` already links exact-main CI, preparation, observation and publication in one run. `deployment/DELIVERY.md` and `EDGE.md` instead require a closed public gate and drained writers during preparation. The live installation was previously observed with an open edge and a closed, empty release ledger; refresh and independently reconcile those observations. The numbered provider jobs, workers and independent evidence publishers are not yet established. See the proposal and delta for scope and behavior.

## Goals / Non-Goals

**Goals:** Deliver a repeatable, owner-dispatched release for compatible changes with continuous service during normal preparation and checked promotion. Preserve independent evidence, recovery, authorization and current protected-main checks.

**Non-Goals:** Promise availability during all infrastructure failures; discard recovery evidence; create a staging environment; enable paid overages or increase the existing $25 overall monthly ceiling without owner authorization.

## Decisions

### Serving and candidate isolation

Use one existing Small service, one node and one public endpoint. A second persistent service would exceed the hosting limit. The owner selected in-place replacement with advance preparation. Keep the current release serving through CI, review, archive checks, registration, configuration rendering and comparison of the ledger with the live gate. Recheck authority and remaining time before attempting closure. Preflight errors must never trigger emergency closure.

Close CloudFront conditionally using the checked version. Verify propagation and drain before the fresh backup, setup, migration and private start. Check the exact images and deployment through private ingress, then verify the public journey within the opening window. Measure total runtime and the observed interruption separately. Report unresolved downtime if reopening fails.

### Database and background work

The initial inventory found accounts even though no tastings were recorded. Preserve the source. A source verifier can briefly exclude writes to removal and identity tables under checked database locks while reading the committed history independently. This is only a journal check. It cannot replace the release drain, restore test or the admission checks.

### Manual predecessor

Only a protected setup operator may conditionally replace the original untouched, closed ledger with a distinct manual baseline after checking the live open gate, service version, archived images, database, free coordination records and complete release history. Preserve the original version. Never create an admission, candidate, or recovery receipt from this observation. Accept this state only for owner release preparation. Require fresh matching live observations, a healthy recovery monitor and a real backup. Once replaced, a manual record cannot be used for admission, rollback or any later adoption. Stop on any conflict or unknown outcome.

Drain writers and jobs before database work. Reject incompatible migrations, verify the fresh backup and preserve independent removal journal, restore and monitor evidence. Rollback requires a reviewed compatible reversal. Never restore over newer writes.

### Release authority and fresh evidence

Keep GitHub as a narrow owner dispatch with scoped OIDC; controllers and independent evidence writers retain distinct duties. Reconcile the current first-install recovery exception with real pre-change backup, journal, restore and monitor evidence rather than fabricating proof. Design an independently controlled automated source refresh and pinning process for each revision and expiry. It must not let a candidate or caller assert its own approvals, change protected policies or mint recovery success. Missing, stale, contradictory or unauthorized evidence blocks promotion. Review whether operations with identical authority can share infrastructure only after code and denial tests prove equivalent isolation.

### Lifecycle and failure handling

Use numbered controllers, isolated workers, independent observers and a watchdog. Leave the existing service serving on preflight failure. After closure keep access restricted until admission. Reconcile uncertain locks and writes independently before retrying.

### Independent source refresh

Follow the [source review contract](../../../deployment/PROVIDER-BINDINGS.md#refresh-the-reviewed-source-pins).
Each observer writes one operation source. A separate reviewer verifies
all sources and binds their exact versions and digests to one revision,
configuration and expiry. A read-only process produces the complete pin
set for a separate installer. The caller cannot select its role or source.
Active jobs recheck their own source pins. Candidate-specific launch,
recovery and traffic evidence remain separate mandatory checks.

## Risks / Trade-offs

- Worker and transfer costs may breach the budget → check all charges before maintenance.
- Slow replacement or failed checks may extend downtime → rehearse recovery and measure from independent locations.
- A rollback may encounter newer writes → use compatible schema and explicit recovery; never overwrite newer data.
- Automated refresh could collapse separation of duties → independent writer, narrow immutable pins, negative access tests and real audit evidence are activation prerequisites.

## Migration Plan

1. Inventory live state and budget; classify existing installation versus first-install recovery, reconcile gate and ledger without fabricating records.
2. Verify the one-service configuration and test contracts offline while live prerequisites are checked.
3. Configure and verify real recovery, scoped roles, workers, evidence and pinned controllers with release disabled. Reconcile shared active changes and pass CI, security, latency, cost and failure checks.
4. Once merged, enable the switch only after verified provider readbacks and recovery. Confirm the exact main revision and journeys from independent locations.

## Open Questions

The duration of maintenance and recovery must be measured during rehearsal.
