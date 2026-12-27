"""Validate all samples from the restricted five-browser candidate drill."""

from math import ceil, isfinite
import re


def percentile(timings):
    if len(timings) < 20 or any(
        type(t) not in (int, float) or not isfinite(t) or t <= 0 for t in timings
    ):
        raise ValueError("Incomplete interaction timings")
    return sorted(timings)[ceil(len(timings) * 0.75) - 1]


def verify(candidate, bursts, observations):
    """Match independently collected database observations to unique bursts."""
    groups = {f"{screen}-{state}": [] for screen in ("desktop", "phone")
              for state in ("awake", "suspended")}
    used = set()
    for burst in bursts:
        run = burst["run"]
        key = burst["device"] + "-" + burst["state"]
        if (key not in groups or run in used or not re.fullmatch("[a-f0-9]{32}", run)
                or burst["candidate"] != candidate or len(burst["visits"]) != 5
                or not burst["region"] or not burst["browser"]
                or observations.get(run) != (candidate, burst["state"])):
            raise ValueError("Unverified performance burst")
        used.add(run)
        for visit in burst["visits"]:
            if visit.get("selected") is not True or visit.get("errors") != []:
                raise ValueError("Failed visit")
            times = [visit[k] for k in ("response", "visible", "selection")]
            if not all(type(v) in (float, int) and isfinite(v) and v > 0 for v in times):
                raise ValueError("Missing milestone")
            if times != sorted(times):
                raise ValueError("Out of order")
            groups[key].append(times[-1])
    if set(observations) != used:
        raise ValueError("Missing measurements")
    summary = {k: percentile(v) for k, v in groups.items()}
    if max(summary.values()) > 2500:
        raise ValueError("Wheel interaction exceeded 2500 ms")
    return summary
