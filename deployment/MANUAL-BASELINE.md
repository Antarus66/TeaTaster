# Adopt a manually published service once

Use this procedure only when the public service predates automation and
the entire release history contains exactly the original closed state.
Keep release, recovery and scheduled jobs disabled during adoption.
Confirm no dispatches, workers or other operators are active. A protected
setup operator runs this from an independently reviewed checkout. Never
take the review, code or credentials from a pull request or candidate.
This records the serving deployment without changing traffic, the
database, images, recovery evidence or approval history.

## Review the predecessor

Verify the previous protected push, CI artifact checksum, archive inventory,
registration audit events and manual change history independently. Trace
each archive to the corresponding Lightsail image. Confirm the direct
Neon source against the protected backup fingerprint. Check the CloudFront
association, public journey and denial on alternate hosts. Stop on any gap.
A registry digest identifies the registered image. The tar digest identifies
the bytes delivered for registration. Record both.

Create a private JSON file outside the checkout, mode `0600`. Use only these
fields. Supply the actual values from the independent review.

| Field | Required value |
| --- | --- |
| `account`, `bucket` | Twelve-digit AWS account string and versioned release evidence bucket |
| `original_version` | S3 version ID of the initial `releases/<project>/state.json` |
| `edge` | CloudFront key value store ARN in the same account |
| `identity.project`, `identity.host` | Lightsail service name and `www.teawheel.com` |
| `identity.revision` | Full historical Git commit, 40 lowercase hex digits |
| `identity.service_version` | Active Lightsail deployment version as an integer |
| `identity.deployment` | Gateway deployment ID, 64 lowercase hex digits |
| `identity.database` | SHA-256 of UTF-8 `tea@` followed by the direct Neon hostname |
| `identity.images` | Object with `api`, `web`, `gateway` registry digests including `sha256:` |
| `registered` | Same three keys with versioned names such as `:teawheel.api.7` |
| `archives` | Same three keys with lowercase SHA-256 hex of the CI tar files |

## Read back and record

Use Python 3.12 with the reviewed AWS SDK and SigV4a support in Frankfurt.
Provide the absolute private file path in `REVIEW`. Render the optional
S3 grants separately from the ordinary [release policies](DELIVERY.md).

```sh
python3 -B deployment/evidence_policy.py --bucket "$BUCKET" --service "$SERVICE" \
  --manual-revision "$HISTORICAL_SHA"
python3 -B deployment/manual_baseline.py "$REVIEW"
```

Only setup receives `manual-setup`. It also needs read access to that
Lightsail service and image registry and the exact edge store. Ensure its
session has no traffic or database write permissions. Grant `manual-reader`
to the prepare controller and the registration supervisor, watchdog,
inventory and cleanup roles that check the predecessor. Verify that none of them can write the marker.
The read-only command verifies all archived tar files in
`release-input/<revision>/`, the target account, complete release history,
free coordination slots, service, registry, source and open gate. It prints
a digest binding the review to the observed edge ETag and archive versions.

After verifying the result, supply that exact digest in `REVIEWED_SHA256`
under setup authority. This is a one-time infrastructure operation. It adds
no approval or input to the owner release workflow.

```sh
python3 -B deployment/manual_baseline.py "$REVIEW" --apply "$REVIEWED_SHA256"
```

The importer repeats the checks, conditionally claims the release slot,
creates `manual-baseline.json` once under the service release prefix and
updates the original state with `If-Match`. It verifies both ledger versions,
the new immutable baseline and live observations before releasing the slot.
Verify `mode=manual`, an empty candidate, the matching marker version and
digest, all three free slots and unchanged public traffic. Remove the setup
grant. An interruption can leave the slot claimed or a partial record.
Stop, keep dispatches disabled and [reconcile](DRILL.md#interrupted-preparation)
the exact versions, gate and workers. Never delete or recreate the marker,
reinitialize the ledger or clear a claim based on age.

## First automated replacement

Complete commissioning and the independent recovery checks. Only a fresh
owner release may prepare against the manual state. The supervisor checks
the marker and gate before registration. The controller rechecks them,
the service, registry, database and recovery monitor before closure.
A preflight error preserves the manual baseline and traffic. Reconcile
any retained coordination claim before a new attempt. A real current
backup and all normal admission evidence remain mandatory. After confirmed
closure the manual state cannot authorize reentry, publication or rollback.
Retire the temporary marker read grants after the first verified replacement.
