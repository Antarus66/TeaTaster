# Single-service verification

## Production observations on 1 January 2027

Frankfurt had one Lightsail Small service. Version 8 matched the three image records and deployment ID for `008d8cb2`.
The independent comparison identified the manual release twice. The versioned ledger retains its original state.
The manual record identifies the previous release. It cannot authorize publication or rollback.

The guest journey passed at www.teawheel.com. Both alternate hosts returned HTTP 403.
[Main CI](https://github.com/Antarus66/TeaTaster/actions/runs/53148383655) passed for `4c9e708d`.
The local compatibility check accepted the change from `008d8cb2` to that revision.

The [backup](https://github.com/Antarus66/TeaTaster/actions/runs/53163844523) produced an encrypted archive at 16:11 UTC.
The source contained accounts. The verifier checked the empty removal history under a database lock.
A timestamp difference of 0.67 seconds prevented immediate confirmation of the first journal record.
A separate verifier checked that exact version between two source checks. Cleanup removed the temporary functions and roles.

The [restore test](https://github.com/Antarus66/TeaTaster/actions/runs/53164579075) took 7.135 seconds.
The test restored the archive in isolation and replayed the journal twice. No restored session survived.
A manual monitor check produced Fresh=1 at 16:18 UTC. The alarm passed at the time of the check.
The hourly schedule and release switches remained off. This result expires.

## Replacement tests

| Test | Replacement | Reversal | Observed interruption |
| --- | --- | --- | --- |
| Local application with cached images | 19.031 s | 16.847 s | 10.984 s and 10.625 s |
| Temporary Frankfurt Nano with synthetic HTTPS data | 158.310 s | 158.943 s | No failed sample in 153 requests per transition |

The largest gaps between Nano samples were 1.199 and 1.309 seconds.
Cleanup removed the Nano after 461.641 seconds. The owner authorized up to USD 0.05 for this test.
These results do not measure production downtime with the CloudFront gate.

## Hosted release

The local tests used synthetic data for all four jobs. They tested the release lock, evidence expiry and failure after traffic changes.
The workflow policy tests rejected changes to the owner check, role, checkout, code check and job order.

The previous design required 31 numbered functions and 32 parameters. The hosted release uses neither.
This code change leaves the staged AWS resources untouched.

Complete the [access and rehearsal checks](../../../deployment/HOSTED.md) before activation.
Check independent readiness, drain, private tests, launch evidence and rollback on the complete path.
The earlier Nano test did not cover those steps.

## Pull request checks

All seven [GitHub checks](https://github.com/Antarus66/TeaTaster/actions/runs/53172565988) passed for `c467738a`.
The local run passed 403 deployment tests, 48 OpenSpec checks, workflow policy, actionlint, Ruff and the secret and dependency audits.
The compatibility check accepted the change from `008d8cb2` to `c467738a`.
The public guest test passed again. Both alternate hosts returned HTTP 403.
These checks did not change production or exercise the new AWS permissions.
