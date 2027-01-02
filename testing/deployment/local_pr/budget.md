# Shared verification budget

Each coordinator uses `Budget()` and the same private per-user directory.
The ledger uses a file lock and atomic replacement. A request reserves all
slots and exclusive resources together. Queue order is FIFO.

Use the shared `Reservation` contract. Resource names identify exclusive
claims. For example, use the same `image:<revision>` name for image tags.
Use `class:storybook` or `class:host` for category limits. A `docker-heavy`
resource name limits heavy Docker jobs to one. Count nested workers in slots.
Account for running services until the services stop.

Call `request` with the latest `Limits`. Retry queued requests without holding
the lock. Call `release` only after all children and owned resources stop.
The scheduler owns child supervision and Compose cleanup. It must not infer
cleanup from a missing process ID. Use `reconcile` only with independent
proof that the owner, descendants and owned Compose resources stopped.
An inconclusive result retains the reservation. PID reuse retains it too.
Release queued requests on cancellation. Never release another run's claim.

`AdaptiveLimits` starts at normal capacity. Sample before admission and at
each scheduling interval. A lower limit applies at once. Three healthy
samples raise the limit one level. Active jobs continue during pressure.
Cleanup must remain possible when no slots are available.

The initial trial thresholds are provisional. Below 3 GiB free disk blocks
admission. Missing disk data also blocks admission. Missing optional sensors
limit admission to one slot. Critical memory pressure, less than 5% idle CPU,
or swap growth above 32 MiB/s blocks admission. Warning memory pressure, less
than 20% idle CPU, or swap growth above 4 MiB/s selects the heavy profile.
At least 60% idle CPU and swap growth below 1 MiB/s selects the light profile.
Other valid samples select normal. Compare samples at a fixed one-second or
longer interval. Calibrate these thresholds with full integrated runs.

These modules provide admission primitives only. The scheduler must supply
accurate resource claims, process start identities, current samples and safe
recovery proof. It must enforce disk and service resource reservations. It must
report missing sensor data. A standalone reservation is not a completed check.
