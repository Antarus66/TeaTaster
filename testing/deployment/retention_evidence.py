"""Compare protected inventory with read-only storage exports."""

import re
import sys
from datetime import UTC, datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "deployment"))
from release import _protected

from tea.features.retention import COPIES, LOGS, SECURITY


def require(condition):
    if not condition:
        raise ValueError


def reference(value):
    require(re.fullmatch(r"ref-[A-Za-z0-9_-]{1,72}", value))
    return value


def instant(value):
    result = datetime.fromisoformat(value)
    require(result.utcoffset() == timedelta(0))
    return result


def check_logs(expected, observed, period, captured, now):
    require(isinstance(expected, list) and len(expected) == len(set(expected)))
    require(observed.keys() == set(expected))
    for name in expected:
        row = observed[reference(name)]
        require(row.keys() == {"complete", "control", "days", "count", "oldest"})
        reference(row["control"])
        require(row["complete"] is True)
        require(type(row["days"]) is int and row["days"] == period.days)
        require(type(row["count"]) is int and row["count"] >= 0)
        if row["count"]:
            require(now - period < instant(row["oldest"]) <= captured)
        else:
            require(row["oldest"] is None)


def active_copies(receipts, captured):
    require(isinstance(receipts, list))
    retained = {}
    seen = set()
    for row in receipts:
        require(row.keys() == {"id", "kind", "created", "disposal"})
        key = reference(row["id"])
        require(key not in seen)
        seen.add(key)
        require(row["kind"] in ("current", "noncurrent", "duplicate", "snapshot"))
        created = instant(row["created"])
        require(created <= captured)
        disposal = row["disposal"]
        if disposal is None:
            retained[key] = (row["kind"], created)
        else:
            require(disposal.keys() == {"time", "receipt"})
            reference(disposal["receipt"])
            require(
                created <= instant(disposal["time"]) <= min(captured, created + COPIES)
            )
    return retained


def check_backups(expected, observed, captured, now):
    require(expected and observed.keys() == expected.keys())
    count = 0
    for name, receipts in expected.items():
        store = observed[reference(name)]
        require(store.keys() == {"control", "complete", "copies"})
        reference(store["control"])
        require(store["complete"] is True and isinstance(store["copies"], list))
        retained = active_copies(receipts, captured)
        for copy in store["copies"]:
            require(copy.keys() == {"id", "kind", "created", "expires"})
            kind, created = retained.pop(copy["id"])
            require(kind == copy["kind"] and created == instant(copy["created"]))
            # A version change cannot reset the original clock.
            require(now < instant(copy["expires"]) <= created + COPIES)
            count += 1
        require(not retained)
    require(count > 0)
    return count


def verify(candidate, inventory, readback, now):
    stage = "inventory"
    try:
        fields = {"candidate", "captured", "ordinary", "security", "backups"}
        require(re.fullmatch(r"[a-f0-9]{64}", candidate))
        require(inventory.keys() == readback.keys() == fields)
        require(inventory["candidate"] == readback["candidate"] == candidate)
        start = instant(inventory["captured"])
        end = instant(readback["captured"])
        require(now - timedelta(days=1) < start <= end <= now)
        for stage, period in (("ordinary", LOGS), ("security", SECURITY)):
            check_logs(inventory[stage], readback[stage], period, end, now)
        stage = "backups"
        return check_backups(inventory[stage], readback[stage], start, now)
    except (ValueError, KeyError, TypeError, AttributeError, OverflowError):
        raise ValueError(stage) from None


def main():
    try:
        _, candidate, inventory, readback = sys.argv
        scope, current = [_protected(Path(p).absolute()) for p in (inventory, readback)]
    except (OSError, ValueError, RecursionError):
        sys.exit("Blocked by missing or invalid retention inputs")
    try:
        count = verify(candidate, scope, current, datetime.now(UTC))
    except ValueError as error:
        sys.exit(f"Blocked by retention check ({error})")
    print(f"Log expiry checked. Verified retained copies: {count}")


if __name__ == "__main__":
    main()
