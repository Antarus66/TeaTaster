# Independent candidate inspector

`provider/inspector_publisher.py` provides a bounded inspector for the
`recovery_identity` and `ready` readers. A numbered, independently controlled
worker receives only a run ID. It reads a pinned inspector source and reviewed
manifest, the owner decision and closed edge, protected GitHub CI, the image
archive and contract, a separate image association, actual Lightsail service
and registry, setup receipts and a separate private probe. It reconstructs the
full candidate and compares its digest to the inspection request. The request
is correlation data, not an attestation. Missing, stale, inconsistent or
inaccessible input blocks publication.

The worker downloads and checks the exact CI archives again with
`builds.stage_archives`, including their hashes and image IDs. It compares
current service configuration and secrets against the reviewed configuration
through `cloud.inspect_service`. The code rereads the live service, CI, source
pins and input versions and reads both generated objects through the existing
readers. Output is conditional, encrypted, checksummed and versioned. The
private probe and image association must be produced by separate trusted roles:
the inspector cannot create its own upstream inputs. IAM must enforce this
separation; this code cannot infer the identity of an S3 writer.

## Required independent inputs

The pinned inspector SecureString is at `/teawheel/jobs/inspector`. It follows
the standard source record schema with operation `inspector` and data fields
`config`, `secrets`, `github`, `workflow_pins`, `reviewers_unavailable`,
`release_bucket`, `inspection_bucket`, `input_bucket`, `edge` and `review`.
The configuration must hash to the reviewed manifest. `secrets` contains only
versioned `origin`, `api` and `journal` parameter references. `github` is a
versioned, read-only token reference. `review` pins the separate prepare-side
reviewed source at `/teawheel/jobs/p/reviewed` by `arn`, `version` and `sha256`.
The inspector rereads these pins and latest secret versions; never log source
values, service environments, credentials, CI archive contents or provider
errors. The review source and role must be independently controlled.

A separately authorized writer must put two immutable objects in the pinned
input bucket, under `inspector-inputs/<service>/association/<run>.json` and
`inspector-inputs/<service>/probe/<run>.json`. Each has exactly `scope`,
`service`, `revision`, `configuration`, `run`, `request_version`, `observed`,
`expires` and `data`. Scope is `host`; times are UTC epoch seconds. Expiry is
at most five minutes after observation and no later than the inspector source.
Both must match the current request version and pinned revision and
configuration. Only the matching independent writer may create each prefix.

- Association `data` contains exactly `build`, `ids`, `names` and `digests`.
  The separate verifier must establish the CI artifact-to-image-ID-to-registry
  association from actual bytes and the registration process, including the
  exact registry digest. `build` must equal the independent GitHub CI readback.
  The inspector downloads the CI archive and independently rechecks its image
  IDs; a Lightsail registry digest alone is not an image ID.
- Probe `data` contains exactly `candidate`, `service_version`, `image`,
  `database`, `probe`, `exit_code` and `pending_migrations`. The independent
  private worker must run `config.probe` against the exact deployed image and
  database, without exposing readiness publicly. It supplies the actual result,
  not a caller verdict. Its identity and role must be verified before trusting
  its record.

Both setup receipts must already exist and pass the existing
`inspection.setup_receipt` reader. Independently verified identity is written
to the `recovery_identity` prefix and readiness to the `ready` prefix under
the pinned inspection bucket. Consumers must retain their own live candidate,
recovery and readiness checks. Writes are separate, not a transaction. If a
write succeeds and a later write or readback fails, preserve the objects and
reconcile the run; do not retry an uncertain create or treat the partial output
as a completed inspection.

## Installation prerequisites and limits

The package needs the existing provider, release, backend configuration and
GitHub reader dependencies, the SDK and enough temporary disk for the complete
CI image archive and its extracted images. The execution role needs narrowly
scoped read-only access to the exact parameters, release and input records,
Lightsail service and registry and edge; it can conditionally create only its
two inspection prefixes. The association writer, probe worker, setup writers,
controller, candidate and GitHub caller must not be able to write each other's
records. Define, review and test the actual effective IAM policies, bucket
versioning/encryption, event routing and expiry before enabling the inspector.

This component does not implement the independently authenticated association
writer, private probe transport, its supervisor or those IAM policies. The
real work cannot pass while those sources are absent. Rehearse end to end on
isolated inputs and measure archive transfer, disk usage, worker lifecycle,
readiness duration and the controller's 180-second wait. A timeout or missing
source must block rather than extend a lease or synthesize success. Synthetic
unit tests do not establish live permissions, availability or cost.
