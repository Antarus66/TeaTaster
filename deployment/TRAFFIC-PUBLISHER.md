# Independent traffic closure evidence

Use this publisher for the [drain exchange](PROVIDER-BINDINGS.md#closure-and-independent-evidence).
Keep activation disabled until the separate activity reader, regional probes,
event delivery and denied-access tests work in the installed environment.

## Roles and inputs

Package `traffic_publisher.py`, `relay.py`, `edge_jobs.py`, `source_records.py`,
`costs.py` and `journal.py` at the ZIP root. Use `traffic_publisher.handler`
in numbered functions with separate execution roles for publication and
regional observation. Use side `p` for preparation and `a` for admission
cleanup. Restrict invocation to the trusted event route and the exact
publisher version, respectively. Neither the candidate nor a workflow
role may invoke the observers, select inputs or write evidence.

Route creation of
`maintenance/<service>/<run>/drain/<nonce>/request.json` to the applicable
Frankfurt `tea-traffic-<side>-publisher` version. Pass exactly the strings
`run` and `nonce`. The request selects no code, locations or verdicts.
Configure each function with its own numbered `TEA_PUBLISHER_VERSION_ARN`,
`TEA_RELEASE_BUCKET`, `TEA_SERVICE`, `TEA_REVISION`,
`TEA_CONFIGURATION_SHA256`, `TEA_JOB_OPERATION=drain` and the reviewed
`TEA_JOB_SOURCE_ARN`, `TEA_JOB_SOURCE_VERSION` and `TEA_JOB_SOURCE_SHA256`
for the matching side.

Give the publisher and probes read access to that encrypted source,
the challenge request, release state, current decision and the designated
edge store. Allow only the publisher to create and read the matching
`result.json`. Enforce versioning, AES256, checksums and conditional creation.
Deny overwrites, deletes, traffic changes and database mutation.

## Observations

On the publisher, pin `TEA_TRAFFIC_LOCATIONS` to a JSON object mapping
every reviewed location to a same-account numbered
`tea-traffic-<side>-probe` ARN. Use at least two distinct regions.
Verify their actual routes independently. Each probe checks the locked
request and performs the anonymous [fenced observation](EDGE.md#private-edge-observations)
against the live closed gate. The publisher checks the synchronous
response, executed version, request digest, request version and timing.

Also pin `TEA_ACTIVITY_VERSION_ARN` to an independent Frankfurt
`tea-traffic-<side>-activity` version. This external reader is required.
After all probes pass it receives only the same `run` and `nonce`.
It must reread the protected challenge, verify the writer fence, inspect
the actual database and job supervisor and report exactly these fields.

| Field | Required source |
| --- | --- |
| `request`, `version` | `relay.digest(request)` and immutable request version |
| `observed` | UTC epoch second during this invocation |
| `database` | Verified database fingerprint matching the challenge |
| `active_writers`, `running_jobs` | Independently observed lists, both empty for success |

Never infer empty lists from a failed read, an advisory lock, an accepted
gate change or missing jobs. Keep identifiers, credentials and request
bodies out of logs. Any uncertain observation must fail.

## Delivery and verification

Complete observations after the request second and within the original
60-second window. The publisher rechecks source, request, lock, decision
and gate around conditional creation and reads back the result version.
A timeout can follow a committed write. Reconcile the original request
through the relay. Never overwrite evidence or extend the deadline.
Use a fresh challenge for a later closure.

Run `python3 -B -m unittest discover -s testing/deployment -p test_traffic_publisher.py`.
The tests use the real relay and edge response validator with synthetic
AWS clients, HTTPS responses and activity reports. They do not establish
live propagation, writer exclusion or delivery times.
