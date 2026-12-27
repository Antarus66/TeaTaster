"""Validate all samples from the restricted five-browser candidate drill."""

from math import ceil, isfinite
import re


GROUPS = tuple(
    f"{screen}-{state}"
    for screen in ("desktop", "phone")
    for state in ("awake", "suspended")
)


class PerformanceFailure(ValueError):
    """Only these fixed labels and numeric timings may enter the public summary."""

    def __init__(self, group=None, measured=None):
        self.group = group if group in GROUPS else "all"
        self.measured = measured
        super().__init__("Incomplete or slow wheel interaction")


def percentile(timings):
    if len(timings) < 20 or any(
        type(t) not in (int, float) or not isfinite(t) or t <= 0 for t in timings
    ):
        raise ValueError("Incomplete interaction timings")
    return sorted(timings)[ceil(len(timings) * 0.75) - 1]


def verify(candidate, bursts, observations):
    """Match independently collected database observations to unique bursts."""
    groups = {group: [] for group in GROUPS}
    used = set()
    for burst in bursts:
        run = burst["run"]
        key = burst["device"] + "-" + burst["state"]
        if (
            key not in groups
            or run in used
            or not re.fullmatch("[a-f0-9]{32}", run)
            or burst["candidate"] != candidate
            or len(burst["visits"]) != 5
            or not burst["region"]
            or not burst["browser"]
            or observations.get(run) != (candidate, burst["state"])
        ):
            raise PerformanceFailure(key)
        used.add(run)
        for visit in burst["visits"]:
            if visit.get("selected") is not True or visit.get("errors") != []:
                raise PerformanceFailure(key)
            times = [visit[k] for k in ("response", "visible", "selection")]
            if not all(
                type(v) in (float, int) and isfinite(v) and v > 0 for v in times
            ):
                raise PerformanceFailure(key)
            if times != sorted(times):
                raise PerformanceFailure(key)
            groups[key].append(times[-1])
    for group, timings in groups.items():
        if len(timings) < 20:
            raise PerformanceFailure(group)
    if set(observations) != used:
        raise PerformanceFailure()
    summary = {k: percentile(v) for k, v in groups.items()}
    slowest = max(summary, key=summary.get)
    if summary[slowest] > 2500:
        raise PerformanceFailure(slowest, ceil(summary[slowest]))
    return summary
