"""Conditional admission for a locked, image-only service replacement."""

from hashlib import sha256
import json
import re
import time

from cloud import edge_transition
from config.deployment import domain
from deployment.edge.policy import stage_tester
from provider import edge_jobs as edge
from provider.edge_jobs import HOST, require


def observe(probe, **kwargs):
    """Allow edge propagation within the 120 second grant. Never retry writes."""
    deadline = time.monotonic() + 85
    for attempt in range(40):
        try:
            return probe(**kwargs)
        except edge.PendingPropagation:
            if attempt == 39 or time.monotonic() + 2 >= deadline:
                raise
            time.sleep(2)


def private_journey(cookie, private_check, password_mode):
    try:
        observe(edge.public_journey, cookie=cookie, password_mode=password_mode)
        edge.observe_denial()
        if private_check is not None:
            require(private_check(cookie) is not False)
    except Exception:
        # Never expose credentials from a transport or verifier diagnostic.
        raise ValueError("Private readiness failed") from None


def origin_denied(endpoint):
    headers, body = edge.get("/", 403, "application/json", 2, host=endpoint)
    require(body == b"{}" and "set-cookie" not in headers)


class Gate:
    def __init__(self, kvs, arn):
        self.kvs = kvs
        self.arn = arn

    def verify(self, mode, deployment, etag=None):
        require(mode in ("closed", "open") and re.fullmatch(edge.HEX, deployment))
        before = edge.gate(self.kvs, self.arn, deployment, mode)
        require(etag is None or before[1] == etag)
        if mode == "closed":
            observe(edge.observe_denial)
            require(edge.gate(self.kvs, self.arn, deployment, mode) == before)
        return before[1]

    def _close(self, deployment, etag):
        require(isinstance(etag, str) and etag.strip() not in ("", "*"))
        state = dict(version=1, host=HOST, deployment=deployment, mode="closed")
        tag = self.kvs.put_key(
            KvsARN=self.arn, Key="admission", IfMatch=etag, Value=json.dumps(state)
        )["ETag"]
        require(tag and tag != etag)
        return self.verify("closed", deployment, tag)

    def close(self, deployment, etag):
        self.verify("open", deployment, etag)
        return self._close(deployment, etag)

    def admit(
        self, previous_deployment, new_deployment, closed_etag, endpoint, check,
        *, private_check=None, restoring=False, password_mode="disabled",
    ):
        """check() must raise on lost authority or drift. Retain the lock on errors."""
        require(domain(endpoint, "endpoint").endswith(".cs.amazonlightsail.com"))
        require(
            (restoring or new_deployment != previous_deployment)
            and re.fullmatch(edge.HEX, new_deployment)
            and closed_etag
        )
        self.verify("closed", previous_deployment, closed_etag)
        require(check() is not False)
        tag = closed_etag if previous_deployment == new_deployment else self._close(new_deployment, closed_etag)
        require(check() is not False)
        state = dict(version=1, host=HOST, deployment=new_deployment, mode="closed")
        grant = stage_tester(
            self.kvs, self.arn, tag, state, host=HOST, deployment=new_deployment, ttl=120
        )
        require(grant.etag and grant.etag != tag)
        tag = grant.etag
        try:
            cookie = grant.cookie.split(";", 1)[0]
            tester = sha256(cookie.split("=", 1)[1].encode("ascii")).hexdigest()
            for mode, target in (("test", "opening"), ("opening", "open")):
                before = edge.gate(
                    self.kvs, self.arn, new_deployment, mode, tester_digest=tester
                )
                require(before[1] == tag)
                if mode == "test":
                    private_journey(cookie, private_check, password_mode)
                else:
                    observe(edge.public_journey, password_mode=password_mode)
                origin_denied(endpoint)
                require(check() is not False)
                after = edge.gate(
                    self.kvs, self.arn, new_deployment, mode, tester_digest=tester
                )
                require(after == before)
                tag = edge_transition(
                    self.kvs, self.arn, tag, before[0], new_deployment, target,
                    admission=True, epoch=int(time.time()),
                )
                require(tag and tag != before[1])
            require(check() is not False)
            return self.verify("open", new_deployment, tag)
        except BaseException:
            # Close only our last acknowledged version. A lost write response
            # or concurrent change requires reconciliation, never a fresh ETag.
            self._close(new_deployment, tag)
            raise
