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
