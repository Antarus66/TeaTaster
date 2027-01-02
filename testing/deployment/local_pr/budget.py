"""Share local verification capacity between worktrees of one user."""

from contextlib import contextmanager
from dataclasses import asdict
import fcntl
import json
import os
from pathlib import Path
import stat
import tempfile
import time

from contracts import Reservation


def default_directory():
    """Use one stable private directory across all checkout paths."""
    return Path.home() / "Library" / "Caches" / "tea-taster" / "local-pr-budget"


class Budget:
    """An atomic FIFO ledger. Only the matching owner can release a claim."""

    def __init__(self, directory=None):
        self.directory = Path(directory) if directory else default_directory()
        self.directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        info = self.directory.lstat()
        if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid():
            raise PermissionError("Budget directory must be owned by this user")
        if info.st_mode & 0o077:
            raise PermissionError("Budget directory must be private")
        self.lock_path = self.directory / "ledger.lock"
        self.state_path = self.directory / "ledger.json"

    @contextmanager
    def _locked(self):
        flags = os.O_CREAT | os.O_RDWR | getattr(os, "O_NOFOLLOW", 0)
        fd = os.open(self.lock_path, flags, 0o600)
        try:
            info = os.fstat(fd)
            if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid():
                raise PermissionError("Invalid ledger lock")
            fcntl.flock(fd, fcntl.LOCK_EX)
            yield
        finally:
            os.close(fd)

    def _read(self):
        if not self.state_path.exists():
            return {"version": 1, "queue": [], "active": []}
        info = self.state_path.lstat()
        if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid():
            raise PermissionError("Invalid ledger file")
        with self.state_path.open(encoding="utf-8") as source:
            state = json.load(source)
        if (
            set(state) != {"version", "queue", "active"}
            or state["version"] != 1
            or not isinstance(state["queue"], list)
            or not isinstance(state["active"], list)
        ):
            raise ValueError("Invalid ledger state")
        return state

    def _write(self, state):
        fd, name = tempfile.mkstemp(prefix=".ledger-", dir=self.directory)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as target:
                json.dump(state, target, sort_keys=True)
                target.flush()
                os.fsync(target.fileno())
            os.replace(name, self.state_path)
        finally:
            if os.path.exists(name):
                os.unlink(name)

    @staticmethod
    def _key(claim):
        return (claim["run_id"], claim["job_id"])

    def request(self, reservation, limits):
        """Queue once and acquire every claim atomically when capacity permits.

        Return True on admission and False while waiting. The caller must pass
        current limits on each attempt and supervise the process it starts.
        """
        if not isinstance(reservation, Reservation):
            raise TypeError("Expected a Reservation")
        claim = asdict(reservation)
        claim["resources"] = list(claim["resources"])
        if (
            not claim["run_id"]
            or not claim["job_id"]
            or not claim["owner_start"]
            or claim["owner_pid"] <= 0
            or claim["slots"] < 1
            or len(set(claim["resources"])) != len(claim["resources"])
        ):
            raise ValueError("Invalid reservation")
        key = self._key(claim)
        with self._locked():
            state = self._read()
            for existing in state["active"] + state["queue"]:
                if self._key(existing) == key and existing != claim:
                    raise ValueError("Reservation identity changed")
            if claim in state["active"]:
                return True
            if claim not in state["queue"]:
                state["queue"].append(claim)
            active = state["active"]
            taken = sum(item["slots"] for item in active)
            resources = {
                name
                for item in active
                for name in item["resources"]
                if not name.startswith("class:")
            }
            tags = {name for name in claim["resources"] if name.startswith("class:")}
            if tags - {"class:storybook", "class:host"} or len(tags) > 1:
                raise ValueError("Invalid resource class")
            story_slots = sum(
                item["slots"]
                for item in active
                if "class:storybook" in item["resources"]
            )
            host_jobs = sum("class:host" in item["resources"] for item in active)
            category_fits = (
                not tags
                or (
                    "class:storybook" in tags
                    and story_slots + claim["slots"] <= limits.storybook
                )
                or ("class:host" in tags and host_jobs < limits.host_jobs)
            )
            # Waiters with an active exclusive conflict cannot use idle slots.
            # As soon as that conflict clears, the oldest waiter reserves its turn.
            index = state["queue"].index(claim)
            earlier = state["queue"][:index]
            turn = not any(
                not resources.intersection(entry["resources"])
                or (set(entry["resources"]) - tags).intersection(claim["resources"])
                for entry in earlier
            )
            ready = (
                turn
                and limits.slots >= taken + claim["slots"]
                and category_fits
                and not resources.intersection(claim["resources"])
            )
            if ready:
                state["queue"].pop(index)
                active.append(claim)
            self._write(state)
            return ready

    def release(self, reservation):
        """Release an exact claim after its children and resources have stopped."""
        claim = asdict(reservation)
        claim["resources"] = list(claim["resources"])
        with self._locked():
            state = self._read()
            for group in ("queue", "active"):
                if claim in state[group]:
                    state[group].remove(claim)
                    self._write(state)
                    return
            raise ValueError("Reservation not owned by caller")

    def reconcile(self, stopped):
        """Remove claims only when stopped(claim) proves all owned work ended.

        A dead PID, PID reuse or expired heartbeat alone cannot provide proof.
        The supervisor must also check descendants and owned Compose resources.
        """
        with self._locked():
            state = self._read()
            removed = []
            for group in ("queue", "active"):
                keep = []
                for claim in state[group]:
                    if stopped(dict(claim)) is True:
                        removed.append(claim)
                    else:
                        keep.append(claim)
                state[group] = keep
            if removed:
                self._write(state)
            return removed


def wait_for_capacity(budget, reservation, limits, timeout=None, interval=1.0):
    """Wait without holding the ledger lock. The caller owns cancellation."""
    started = time.monotonic()
    try:
        while not budget.request(reservation, limits()):
            if timeout is not None and time.monotonic() - started >= timeout:
                raise TimeoutError("Capacity unavailable")
            time.sleep(interval)
    except BaseException:
        # A queued request has no children. If admitted, the caller owns cleanup.
        try:
            budget.release(reservation)
        except ValueError:
            pass
        raise
