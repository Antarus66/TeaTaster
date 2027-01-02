# Local verification contracts

`inventory.json` records the existing local command and its checks. The group
field identifies the six reported groups. Preparation belongs to workflow.
The order in the file records the original command. The scheduler uses explicit
`requires` edges and resource reservations to permit safe overlap.

`Job` names the command, working directory, environment, dependencies,
resources and outputs. A resource name is an exclusive claim. The reservation
owner can also request worker slots. `Reservation` records the owning run,
job, process identity, slots and exclusive claims.

`BrowserBatch` records the run, original shard, batch, occurrence IDs,
exclusive-state requirement and report path. Each attempt needs its own
fixture identity. A report must preserve repeated test occurrences.

`Result` records the run and revision, job ID, status, queue and execution
durations, worker count and evidence. `validate_results` requires a passed
result and all expected outputs for each job. The scheduler must also check
ordering, actual file contents, source identity and cleanup.

`validate_plan` rejects missing or duplicate jobs, unknown dependencies,
dependency cycles and duplicate output producers. The caller supplies the
independent expected ID set. Inventory IDs alone cannot prove completeness.

Paths with `#on`, `#off` or `#shardN` identify distinct logical evidence.
The original commands write shared physical files. Preserve each result before
the next writer starts. `{backend_image}`, `{browser_image}` and `{root}` are
run-specific values. The runner must expand the workflow glob. It must not pass
these placeholders directly to the subprocess.

The `details` field describes nested checks. The invoked scripts remain the
source of their commands. Do not treat this inventory as a tested scheduler.
Protect the shared browser report, API report and image tags with reservations.
The initial and final clean-worktree checks and temporary-directory cleanup
remain the coordinator's responsibilities.
