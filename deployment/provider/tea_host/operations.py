"""Operation allowlists for the two release controllers."""

# Both controllers must be able to close and drain after a failed change.
COMMON_JOBS = {
    "reviewed",
    "allowances",
    "alert",
    "credentials",
    "observe",
    "fenced",
    "drain",
    "setup_receipt",
    "ready",
    "recovery",
}
CONTROLLER_JOBS = {
    "tea-prepare": {
        "backup",
        "empty",
        "verify_backup",
        "provision",
        "migrate",
        "private_start",
    },
    "tea-admission": {"compatible", "authority", "smoke"},
}

# These match the SourceFunctionArn restrictions on the existing IAM roles.
SIDES = {"tea-prepare": "p", "tea-admission": "a"}


def targets():
    for controller, extras in CONTROLLER_JOBS.items():
        side = SIDES[controller]
        for op in sorted(COMMON_JOBS | extras):
            if op in {"recovery", "verify_backup"}:
                role = "recovery"
            elif op == "drain" or op in CONTROLLER_JOBS["tea-prepare"]:
                role = "maintenance"
            else:
                role = "checks" if side == "p" else "admission"
            name = f"tea-job-{side}-{op.replace('_', '-')}"
            yield controller, op, name, f"tea-jobs-{role}", f"{side}/{op}"
