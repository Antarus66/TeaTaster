# PostgreSQL 17 maintenance rehearsal

Run from the repository root with Python 3.12 and Docker. Use the PostgreSQL
image pinned in [the recovery drill](DRILL.md#local-rehearsal) and a trusted
local backend build.

```sh
image=$(docker build --quiet backend)
python3 -B testing/deployment/rehearsal.py "$image"
```

The runner creates uniquely named containers in the `tea69rehearsal` project.
They have no network or published ports. The workers share a disposable Unix
socket with the source database. The restore runs on a separate empty cluster.
Record the revision, outcome and times. If interrupted, check only the named
containers and socket volumes of this run.

1. Run the initial migrations and seed. A competing migrator must time out on
   the advisory lock and acquire it after the first connection closes.
2. Prove a runtime writer can still insert under that lock. The fixture
   disables new runtime logins. A new connection must fail and the existing
   transaction must block an exclusive table lock until it commits.
3. Use the activity reader's actual query with a separate metadata-only
   role. Confirm that it detects an extra idle session, an unexpected
   table grant and restored runtime login. Check database sessions and
   the login restriction before and after the
   backup. Use the restricted backup role and one exported snapshot.
4. Apply a temporary nullable column through Django and check a repeat
   finds no pending work. Reject a destructive migration before execution.
5. Reopen synthetic logins and update the row. Restore the earlier backup
   with the drill role in a second cluster. Compare inventory, migration
   history and both row versions to prove the newer source write survived.

The login change is a test fixture only. Production still requires independent
writer exclusion, job and session checks, edge observations and protected
evidence. The test substitutes two closed edge locations and an idle scheduler.
The retry covers database setup only. Never reuse a consumed worker claim.
Run the separate [recovery drill](DRILL.md) for removal replay and monitoring.
These local durations include test setup and do not estimate public downtime.
