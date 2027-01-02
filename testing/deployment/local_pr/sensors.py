"""Sample host resources and select conservative admission limits."""

from dataclasses import dataclass
import os
import shutil
import subprocess
import time


@dataclass(frozen=True)
class Sample:
    idle: float | None
    memory_pressure: int | None
    swap_bytes: int | None
    disk_free: int | None


@dataclass(frozen=True)
class Limits:
    name: str
    slots: int
    storybook: int
    host_jobs: int


PROFILES = {
    "blocked": Limits("blocked", 0, 0, 0),
    "fallback": Limits("fallback", 1, 1, 1),
    "heavy": Limits("heavy", 3, 2, 1),
    "normal": Limits("normal", 6, 4, 2),
    "light": Limits("light", 8, 6, 3),
}


def _read_cpu():
    # macOS top reports system-wide CPU use. No user process data is read.
    output = subprocess.run(
        ["top", "-l", "1", "-n", "0"], check=True, capture_output=True, text=True
    ).stdout
    for line in output.splitlines():
        if line.startswith("CPU usage:"):
            return float(line.split("idle")[0].split(",")[-1].strip().rstrip("%"))
    raise ValueError("CPU idle value unavailable")


def _read_sysctl(name):
    return subprocess.run(
        ["sysctl", "-n", name], check=True, capture_output=True, text=True
    ).stdout.strip()


def _read_swap():
    # vm.swapusage prints a used value with a K, M or G suffix.
    import re

    value = _read_sysctl("vm.swapusage")
    match = re.search(r"used\s*=\s*([0-9.]+)([KMG])", value)
    if not match:
        raise ValueError("Swap value unavailable")
    return int(float(match[1]) * {"K": 1024, "M": 1024**2, "G": 1024**3}[match[2]])


def sample(path):
    """Return missing readings as None so admission can fail conservatively."""

    def read(fn):
        try:
            return fn()
        except (OSError, ValueError, subprocess.SubprocessError):
            return None

    return Sample(
        read(_read_cpu),
        read(lambda: int(_read_sysctl("kern.memorystatus_vm_pressure_level"))),
        read(_read_swap),
        read(lambda: shutil.disk_usage(os.fspath(path)).free),
    )


def select(current, previous=None, elapsed=None):
    """Return a tentative profile. Thresholds require measurement in integration."""
    if current.disk_free is None or current.disk_free < 3 * 1024**3:
        return PROFILES["blocked"]
    if None in (current.idle, current.memory_pressure, current.swap_bytes):
        return PROFILES["fallback"]
    growth = 0
    if previous and previous.swap_bytes is not None and elapsed and elapsed > 0:
        growth = max(0, current.swap_bytes - previous.swap_bytes) / elapsed
    if current.memory_pressure >= 4 or current.idle < 5 or growth > 32 * 1024**2:
        return PROFILES["blocked"]
    if current.memory_pressure >= 2 or current.idle < 20 or growth > 4 * 1024**2:
        return PROFILES["heavy"]
    if current.idle >= 60 and growth < 1024**2:
        return PROFILES["light"]
    return PROFILES["normal"]


class AdaptiveLimits:
    """Reduce immediately and increase only after three healthy samples."""

    def __init__(self):
        self.current = PROFILES["normal"]
        self.previous = None
        self.sample_time = None
        self.healthy = 0

    def update(self, observation, now=None):
        now = time.monotonic() if now is None else now
        elapsed = None if self.sample_time is None else now - self.sample_time
        candidate = select(observation, self.previous, elapsed)
        self.previous, self.sample_time = observation, now
        if candidate.slots < self.current.slots:
            self.current, self.healthy = candidate, 0
        elif candidate.slots > self.current.slots:
            self.healthy += 1
            if self.healthy >= 3:
                # Never jump more than one normal load level per recovery.
                levels = ["blocked", "fallback", "heavy", "normal", "light"]
                index = levels.index(self.current.name)
                self.current = PROFILES[levels[index + 1]]
                self.healthy = 0
        else:
            self.healthy = 0
        return self.current
