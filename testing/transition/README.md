# Verify a product API transition

Use a disposable checkout, a loopback-only gateway, temporary databases
and synthetic accounts. The release owner decides if all supported
consumers can change versions. Check each release independently.

The [protected release evidence](protected-release.md) records the dual
candidate and the local decision that preceded removal. The current
application serves the 20 original v2 operations, five subsequent account
operations and the operational probe. The initial gate below uses the
scripts at the protected revision.
For a release after removal run the [cross-release rehearsal](../recovery/README.md)
from the candidate checkout. Compare its deployment counts with the
[appropriate version inventory](../deployment/AGGREGATES.md).

## Evidence required before removing any product operation

1. Reconcile the [consumer map](inventory.md) with the served contract,
   generated pair, first-party browser, scripts and known distributions.
   Run `node --test testing/transition/inventory.test.mjs`.
2. Run `python3 testing/deployment/rehearse.py` with the protected release.
   Check the test counts against the fixed synthetic workload. Keep
   internal probes, staff access, privacy policy and throttling intact.
   A missing result or unidentified product traffic blocks retirement.
3. On the exact dual-version revision run the strict
   [contract checks and browser journeys](../../frontend/verification/README.md).
   Verify the default document selects v2. Check traffic annotations for
   every journey, including owner, guest, admin, offline and public views.
   Repeat the [relocation test](../relocation/README.md) with a single
   strict build. Verify the [recovery rehearsal](../recovery/README.md)
   on another isolated project, with newly populated storage.
4. Save the verified release revision, source digest, generated input
   fingerprint, strict result inventory and a reproducible recovery
   reference. Keep one protected source revision with a matching client,
   server, probes and contract. Never roll back into a release without
   owner-bound receipts and guarded writes.

## Release decision

On 27 December 2026 the Tea Taster release owner confirmed directly
that the app and v1 clients had never been distributed beyond local
development and there were no external consumers. No deployed client
update interval applies. The review covers the controlled development
inventory and local candidate runs. Neither release tags nor a quiet
local network establish absence of deployed traffic.

This decision is specific to those conditions. If a distribution is
discovered, keep the protected version available. Establish its normal
update interval with the release owner, record the basis and observation
dates, check obligations and migration notices, and verify aggregate
coverage across the entire interval. Unclassified requests, unexplained
usage, missing coverage or a failed recovery rehearsal block retirement.
No live rollout, staging approval or credential check follows from local
verification.
