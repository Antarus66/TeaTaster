# Synthetic version counts

Run `python3 -B -m unittest discover -s testing/deployment` from the root to
check the aggregate reader and its failure cases. Run
`python3 -B testing/deployment/rehearse.py` for the disposable TLS exercise.
Use only its synthetic identities, keys and loopback deployment.

The rehearsal counts completed HTTPS responses at its client boundary.
Candidate B reports 22 responses in 11 aggregate rows on the `Synthetic HTTPS counts` line. Each has
exactly five fields, `interval`, `version`, `operation`, `status` and
`count`. The classifier discards query strings, maps known routes to a
fixed vocabulary and increments counters immediately. It never saves
individual observations. The verifier rejects missing intervals, unknown
or duplicate buckets, unexpected fields and incorrect counts. It reports
only a fixed error on invalid evidence.

| Candidate B interval | Expected HTTPS responses |
| --- | --- |
| sample | 8 responses. Three public reads and one session read succeed. A private read and write return 403. Both external readiness paths return 404. |
| burst | 12 v2 responses. Each workload allows four requests before throttling two, including a changed query. |
| recovery | A v2 public read returns 200 and a private read returns 403. |

The [protected candidate A](../transition/protected-release.md) fixture
retains 25 responses in 17 buckets. Separate tests ensure each candidate
rejects the other candidate's totals.

| Candidate A interval | Expected HTTPS responses |
| --- | --- |
| sample | 11 across both versions. Sessions and anonymous public reads succeed, private reads and writes fail with 403, and external readiness returns 404. |
| burst | 12 across the shared public and data budgets. For each workload four v1 requests precede a throttled v2 and a throttled v1 request. |
| recovery | 2 v1 requests return to the expected public 200 and anonymous private 403. |

Every measured response requires no-store. The TLS driver checks exact
status codes, including 429 within the 4xx class. Readiness denials have
their own reserved bucket. The private deployment probe must succeed from
inside the API container and stays outside product counts. The existing
rehearsal also checks workload separation, a second peer, private values
absent from diagnostics and concealment of schema and documentation routes.
Require the entire rehearsal to finish successfully.

These intervals are consecutive phases of one test. Counts exclude all
other traffic, including other peers, provider and admin checks, browser
pages and internal probes. The exercise samples selected classes and
cannot measure production usage, client update cadence or the duration
of real observation. Do not combine these counts with live usage or
infer inactivity from a missing bucket. Keep the protected dual release
until the release owner has independent evidence covering the planned
interval or verifies that no release was ever distributed.
