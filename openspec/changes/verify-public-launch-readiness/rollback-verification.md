# Local rollback verification

Task 3.3 exercises the [release checker](../../../deployment/release.py) at
`f000a76` with [disposable fixtures](../../../testing/deployment/test_rollback.py).
The drill uses the real template, candidate calculation, protected file
reader, decision and CLI exit paths. It simulates Compose, image inspection,
Git and the generated API input report. It starts no services and performs no
database writes or routing changes. The coordinator's separate task 3.2
covers the database restore and journal replay.

## Sequence and results

1. Keep ingress, sign-in, writes and scheduled jobs closed. Preserve the
   failed project and any later writes for investigation and reconciliation.
   In the drill a private upgrade names the prior bundle by digest. A failed
   probe blocks the check. A failed migration, unhealthy database, API or
   gateway, or mismatched migration image prevents even template generation.
   Errors disclose no probe output.
2. Follow the [isolated recovery procedure](../../../docs/privacy/recovery.md#restore-offline)
   with a fresh project and restricted credentials. Verify the migration
   state, backup lineage, independent removal journal and any intervening
   writes. A failed replay, restored session, stale grant or incomplete
   evidence keeps access closed. Preserve the original installation.
3. Return to the compatible API, provisioner, migrator, web and gateway as
   one unit. The drill compares the recovered revision, all inspected image
   IDs, source, document digest and API input to the upgrade's fallback
   digest. A separate project gives the recovered candidate a fresh
   fingerprint even with the previous images. Missing evidence, a copied
   old checklist and old check rows with a new candidate header all fail.
4. Repeat the [launch checks](../../../testing/deployment/LAUNCH.md#prepare-a-protected-record)
   on that candidate. Missing, local, expired, failed or mismatched recovery
   evidence blocks approval. The drill also rejects failed readiness and
   strict account export checks even when the approval file matches.
5. The checker returns exit 1 after successful verification with a missing,
   old, expired or simultaneous approval. Only a separate, matching, later operator
   decision returns `Approved` and exit 0. Changing the fallback digest or
   substituting the upgrade's web image invalidates that decision. The
   checker never opens traffic. The operator controls the external switch.

## Scope of the evidence

The fixture models compatible builds with a common document set and v2
input. An independent source comparison of `d2df94c` and `f000a76` found
no changes to migration files, generated schema and validators, notice
manifests or gateway files. The revisions differ in account terms handling.
This comparison does not certify either as a safe production target.

The checker binds a digest. It cannot infer database compatibility or
identify a new recovery event when every candidate input is reused.
Use a fresh isolated project for each recovery and retire prior approvals
in the protected evidence system. That system authenticates reviewers and
the operator. Task 5.2 still requires the actual protected backup, isolated
restore, independently tested and approved target and conditional decisions.
No local result authorizes publication.

## Reproduction

Python 3.12.2 passed all 17 tests across the following three runs, including
four rollback tests. No Docker engine, secrets or production endpoint were used.

```sh
python3 -B -m unittest discover -s testing/deployment -p 'test_rollback*.py' -v
python3 -B -m unittest discover -s testing/deployment -p 'test_launch*.py' -v
python3 -B -m unittest discover -s testing/deployment -p 'test_release.py' -v
```
