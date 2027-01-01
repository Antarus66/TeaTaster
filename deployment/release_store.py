"""Versioned release records. The workflow token cannot read or write this store."""

from contextlib import contextmanager
import json
import re
from uuid import uuid4

from journal import unique
from monitor import checksum
from recovery import storage


class Store:
    def __init__(self, client, bucket, target, *, owner=None):
        if not re.fullmatch("[a-z][a-z0-9-]{0,50}", target):
            raise ValueError("Invalid release target")
        self.owner = {} if owner is None else {"ExpectedBucketOwner": owner}
        storage(client, bucket, **self.owner)
        self.client, self.bucket, self.target = client, bucket, target

    def path(self, key):
        if not re.fullmatch("[a-z0-9-]+(?:/[a-z0-9-]+)*", key):
            raise ValueError("Invalid storage key")
        return f"releases/{self.target}/{key}.json"

    def read(self, key):
        row = self.client.get_object(
            Bucket=self.bucket, Key=self.path(key), ChecksumMode="ENABLED", **self.owner
        )
        with row["Body"] as stream:
            raw = stream.read(2**20 + 1)
        if (
            len(raw) > 2**20
            or row["ContentLength"] != len(raw)
            or row.get("VersionId") in (None, "", "null")
            or not row.get("ETag")
            or row.get("ServerSideEncryption") != "AES256"
            or row.get("ChecksumSHA256") != checksum(raw)
        ):
            raise ValueError("Unverified release evidence")
        return json.loads(raw, object_pairs_hook=unique), row["ETag"], row["VersionId"]

    def write(self, key, value, *, etag=None):
        data = json.dumps(
            value, allow_nan=False, sort_keys=True, separators=(",", ":")
        ).encode()
        if len(data) > 2**20 or (etag is not None and (not etag or etag == "*")):
            raise ValueError("Invalid release write")
        condition = {"IfNoneMatch": "*"} if etag is None else {"IfMatch": etag}
        row = self.client.put_object(
            Bucket=self.bucket,
            Key=self.path(key),
            Body=data,
            ChecksumSHA256=checksum(data),
            ServerSideEncryption="AES256",
            **self.owner,
            **condition,
        )
        if (
            not row.get("ETag")
            or row.get("VersionId") in (None, "", "null")
            or row.get("ChecksumSHA256") != checksum(data)
            or row.get("ServerSideEncryption") != "AES256"
        ):
            raise ValueError("Unverified release write")
        return row["ETag"]

    def initialize(self):
        """One-time protected setup only. Never auto-create an unknown state."""
        return self.write(
            "state", dict(mode="closed", candidate="", generation=uuid4().hex)
        )


class Lease:
    def __init__(self, store, event):
        self.store, self.event = store, event
        self.outcome = None
        self.consumed = False

    def consume(self):
        event = self.event
        run = event["run"]
        # A one-click release uses one Actions run for both stages.
        self.decision = run + (
            "-publish"
            if event.get("release") and event["action"] == "publish"
            else ""
        )
        # A failed or overlapping attempt also consumes the dispatch.
        self.store.write(
            "decisions/" + self.decision,
            dict(
                run=run,
                action=event["action"],
                revision=event["revision"],
                candidate=event["candidate"],
                issued=event["issued"],
                owner=event["actor"],
                authorization="release" if event.get("release") else "manual",
            ),
        )
        self.consumed = True

    @contextmanager
    def hold(self):
        if not self.consumed:
            raise ValueError("Missing or reused dispatch")
        self.consumed = False
        event = self.event
        run = event["run"]
        self.previous, etag, _ = self.store.read("state")
        if self.previous["mode"] == "manual":
            if not (
                event.get("release") is True
                and event["action"] == "prepare"
                and self.previous["candidate"] == ""
                and re.fullmatch("[a-f0-9]{64}", self.previous["baseline"])
                and self.previous["baseline_version"] not in ("", "null", None)
            ):
                raise ValueError("Manual predecessor requires a new owner release")
        elif self.previous["mode"] not in ("private", "public", "closed"):
            raise ValueError("Target is busy or requires reconciliation")
        if event["action"] != "prepare" and (
            self.previous["mode"] != "private"
            or self.previous["candidate"] != event["candidate"]
        ):
            raise ValueError("Superseded private candidate")
        locked = dict(mode="locked", run=run, previous=self.previous)
        if self.decision != run:
            locked["decision"] = self.decision
        self.etag = self.store.write("state", locked, etag=etag)
        # A crash leaves a durable lock. No timer is allowed to break it.
        try:
            yield
        finally:
            if self.outcome is not None:
                self.store.write(
                    "state", self.outcome | {"generation": uuid4().hex}, etag=self.etag
                )

    def verify(self):
        state, etag, _ = self.store.read("state")
        if (
            etag != self.etag
            or state.get("mode") != "locked"
            or state.get("run") != self.event["run"]
        ):
            raise ValueError("Lock no longer held")


class Coordination(Store):
    """Claim one role-owned object before checking the other writers."""

    SLOTS = ("release", "backup", "drill")

    def __init__(self, client, bucket, target, account):
        if not re.fullmatch(r"[0-9]{12}", account) or not re.fullmatch(
            r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket
        ):
            raise ValueError("Invalid coordination target")
        super().__init__(client, bucket, target, owner=account)

    def path(self, key):
        if key not in self.SLOTS:
            raise ValueError("Unknown maintenance operation")
        return f"coordination/{self.target}/{key}.json"

    def initialize(self):
        for slot in self.SLOTS:
            self.write(slot, self.free(slot))

    def free(self, slot):
        return dict(slot=slot, run="", generation=uuid4().hex)

    def available(self, slot):
        value, etag, _ = self.read(slot)
        if (
            set(value) != {"slot", "run", "generation"}
            or value["slot"] != slot
            or value["run"] != ""
            or not re.fullmatch("[0-9a-f]{32}", value["generation"])
        ):
            raise ValueError("Maintenance busy or unreconciled")
        return etag

    @contextmanager
    def hold(self, slot, run):
        if not re.fullmatch("[1-9][0-9]{0,19}", run):
            raise ValueError("Invalid workflow run")
        held = self.write(
            slot, self.free(slot) | {"run": run}, etag=self.available(slot)
        )
        # S3 reads after the successful write see any earlier claim. A
        # concurrent claimant must also check this slot before it can enter.
        try:
            for other in self.SLOTS:
                if other != slot:
                    self.available(other)
        except BaseException:
            # Work has not started. Only relinquish this exact claim.
            self.write(slot, self.free(slot), etag=held)
            raise
        yield
        # No finally. Cancelled or uncertain operations need reconciliation.
        self.write(slot, self.free(slot), etag=held)
