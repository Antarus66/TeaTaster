"""Offline preflight only. No credentials, network calls or transfer submission."""
from datetime import datetime, timedelta, timezone
import json
import re
import sys
from zoneinfo import ZoneInfo


EARLIEST = datetime(2027, 2, 27, tzinfo=ZoneInfo("Europe/Prague"))
REGISTERED = datetime.fromisoformat("2026-12-28T14:12:04+00:00")
CHECKS = (
    "registry_clear", "contact_lock_clear", "prior_transfer_clear", "recovery_verified",
    "renewal_protected", "dnssec_unchanged", "web_verified", "mail_verified",
    "aws_eligible", "price_approved", "transfer_authorized",
)


def servers(values):
    if not isinstance(values, list) or len(values) != 4:
        raise ValueError
    names = set()
    for value in values:
        if not isinstance(value, str) or not re.fullmatch(
            r"ns-[0-9]+\.awsdns-[0-9]+\.(com|net|org|co\.uk)\.?", value, re.I | re.ASCII
        ):
            raise ValueError
        names.add(value.lower().removesuffix("."))
    if len(names) != 4:
        raise ValueError
    return names


def blockers(snapshot, now):
    if snapshot["domain"] != "teawheel.com":
        raise ValueError
    reasons = []
    if now < EARLIEST:
        reasons.append("before 27 February 2027 in Prague")
    registered = datetime.fromisoformat(snapshot["registered"])
    if registered != REGISTERED or now < registered + timedelta(days=60):
        reasons.append("registration changed or too recent")
    if now >= datetime.fromisoformat(snapshot["expires"]):
        reasons.append("registration expired")
    if snapshot["operation"] != "none":
        reasons.append("reconcile existing attempt before proceeding")
    if servers(snapshot["assigned_ns"]) != servers(snapshot["serving_ns"]):
        reasons.append("delegation mismatch")
    return reasons + [key for key in CHECKS if snapshot.get(key) is not True]


def main():
    try:
        reasons = blockers(json.load(sys.stdin), datetime.now(timezone.utc))
    except (ValueError, KeyError, TypeError, OverflowError):
        print("STOP: invalid or incomplete private snapshot")
        return 1
    if reasons:
        print("STOP:", ", ".join(reasons))
        return 1
    print("Preflight passed. Recheck live state under the coordinator lock before unlock.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
