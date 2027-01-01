# Design

## Context

`deploy.yml` already links exact-main CI, preparation, observation and publication in one run. `deployment/DELIVERY.md` and `EDGE.md` instead require a closed public gate and drained writers during preparation. The live installation was previously observed with an open edge and a closed, empty release ledger; refresh and independently reconcile those observations. The numbered provider jobs, workers and independent evidence publishers are not yet established. See the proposal and delta for scope and behavior.

## Goals / Non-Goals

**Goals:** Deliver a repeatable, owner-dispatched release for compatible changes with continuous service during normal preparation and checked promotion. Preserve independent evidence, recovery, authorization and current protected-main checks.

**Non-Goals:** Promise availability during all infrastructure failures; discard recovery evidence; create a staging environment; enable paid overages or increase the existing $25 overall monthly ceiling without owner authorization.

## Decisions

### Serving and candidate isolation

Keep a verified serving target and a separately addressable private candidate, with a controlled promotion and independently verified readback. A second Lightsail service and controlled edge routing is a candidate design, not an already proven capability: compare it with a managed deployment platform and any simpler supported alternative using current Frankfurt prices, propagation, health, sessions, in-flight requests and least privilege. One Lightsail service's existing single active deployment and the current edge pin cannot be assumed to provide two independently verifiable targets. Prefer the least complex option that passes all checks within the approved budget; if none does, stop before provisioning and report the concrete decision required.

Protect candidate ingress and secrets, pin artifact and serving identity, prevent access through provider endpoints and preserve www as canonical. Do not equate an HTTP response with proof of the serving image. Promotion must be conditional, serialized and observed from independent locations. Document and test mixed routing, propagation delay, interrupted promotion, health failures and failback. A security incident or unsafe state may require closure; availability cannot override data safety.

### Database and background work

Both versions share the production database only when schema and behavior are compatible in both directions for the overlap and rollback period. Gate migrations with expand, migrate and contract checks; reject a destructive or unverified change before traffic moves. Preserve independent backup, removal journal and restore evidence, current database isolation and least privilege. Do not restore an old snapshot over newer writes. Ensure scheduled jobs and writers have a single fenced owner and that active requests, retries and sessions work across transition. Backend data changes require backend instructions, architecture and verification; this proposal makes no API contract change.

### Release authority and fresh evidence

Keep GitHub as a narrow owner dispatch with scoped OIDC; controllers and independent evidence writers retain distinct duties. Reconcile the current first-install recovery exception with real pre-change backup, journal, restore and monitor evidence rather than fabricating proof. Design an independently controlled automated source refresh and pinning process for each revision and expiry. It must not let a candidate or caller assert its own approvals, change protected policies or mint recovery success. Missing, stale, contradictory or unauthorized evidence blocks promotion. Review whether operations with identical authority can share infrastructure only after code and denial tests prove equivalent isolation.

### Lifecycle and failure handling

Provision reviewed, versioned controllers, isolated registration and maintenance execution, a supervisor/watchdog and independent observers as required by the selected architecture. Verify actual effective permissions, scoped network paths, timeout handling, idempotency, durable locks, cleanup and alert delivery. Failure before promotion leaves the old target serving where safe; failure after promotion uses tested compatible failback or stops for reconciliation. Never clear a lock merely due to elapsed time. The CI and production release switch stay required.

## Risks / Trade-offs

- Additional simultaneous capacity or managed routing may exceed the current budget → measure recurring and per-release costs, including taxes and rollback retention, before provisioning; stop when no authorized option fits.
- Provider routing, cached state or long requests can produce mixed versions → validate observed propagation, compatible overlap and in-flight behavior with multi-location tests.
- A rollback may encounter newer writes → use compatible schema and explicit recovery; never overwrite newer data.
- Automated refresh could collapse separation of duties → independent writer, narrow immutable pins, negative access tests and real audit evidence are activation prerequisites.

## Migration Plan

1. Inventory live state and budget; classify existing installation versus first-install recovery, reconcile gate and ledger without fabricating records.
2. Select a verified topology and define interfaces, proof writers and migration compatibility. Implement and rehearse in isolated resources with synthetic data; prepare provider policies and reversions.
3. Configure and verify real recovery, scoped roles, workers, evidence and pinned controllers with release disabled. Reconcile shared active changes and pass CI, security, latency, cost and failure checks.
4. Commission private candidate and serving-route transition without changing public traffic until readbacks agree. Enable the switch only after prerequisites pass, run one owner dispatch, and verify exact main and user journeys from independent locations. Retain the verified fallback per the selected and budgeted policy.

## Open Questions

None deferred: the topology and cost evaluation is an implementation decision gate; no paid resources are authorized by this proposal.
