"""Cross-check protected receiver receipts without sending a notification."""

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "deployment"))
from release import _protected, digest


def verify(record, destination, receipts):
    if not re.fullmatch(r"ref-[A-Za-z0-9_-]{1,72}", destination):
        return False
    if not isinstance(receipts, list) or len(receipts) != 2:
        return False
    expected = []
    for kind in ("security", "availability"):
        row = record["checks"][f"staging-{kind}-alert"]
        if row["scope"] != "staging" or row["result"] != "pass":
            return False
        expected.append(
            dict(
                candidate=digest(record["candidate"]),
                event=kind,
                destination=destination,
                restricted=True,
                evidence=row["evidence"],
                received=row["timestamp"],
            )
        )
    return (
        expected[0]["evidence"] != expected[1]["evidence"]
        and all(
            isinstance(row, dict) and row.get("restricted") is True and row in expected
            for row in receipts
        )
        and all(item in receipts for item in expected)
    )


def main():
    try:
        # Approval stays in release.py. This only checks delivery.
        _, record, sink, receipts = sys.argv
        valid = verify(
            _protected(Path(record).absolute()),
            sink,
            _protected(Path(receipts).absolute()),
        )
    except (OSError, ValueError, TypeError, KeyError):
        valid = False
    if not valid:
        sys.exit("Blocked by missing or invalid alert receipts")
    print("Both restricted alert deliveries verified")


if __name__ == "__main__":
    main()
