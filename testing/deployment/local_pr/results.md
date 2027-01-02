# Scheduler and result checks

The scheduler consumes a validated tuple of `Job` values. The caller supplies
an independent expected ID set. It also supplies a worktree root and a private
log directory. It supplies the run ID, revision, environment and worker count.

The budget adapter provides nonblocking `acquire(job)` and `release(job)`.
It must account for nested workers. It must release claims only after child
processes stop. It must raise an error if ownership is uncertain. A denied
claim returns `False` and leaves no partial reservation.

The `collect(job)` callback checks evidence after a job exits. It returns the
logical evidence names for that job. It must reject missing, stale or foreign
files. It must preserve outputs before another job writes the same path.
It must not trust logical names as proof of physical files.

`run_jobs` starts independent jobs concurrently. It waits for each prerequisite.
A failure stops dispatch and terminates the owned process groups. Interrupts
also start cleanup. Cleanup failures prevent success. Results include queue and
execution times, run ID, revision, worker count and evidence names.

`check_api_pair` checks mode order, age and candidate identity. The existing
strict API verifier checks response coverage and retired routes. The existing
receipt writer remains required. Neither check is replaced by this module.

`elapsed_report` separates the 300-second target from correctness. The caller
must measure from entry through all cleanup and the final Git check. The report
writer accepts only timing and boolean fields. It writes one private file.

Job logs are private and can contain test output. Do not copy them to a public
report. The coordinator must sanitize diagnostics before sharing them.

The integration must still supply the real shared budget adapter, resolve
inventory placeholders and serialize image and report producers. It must test
Git checks, cleanup, API evidence and the full inventory through the entry point.
The scheduler is not connected to the entry point in this packet.
