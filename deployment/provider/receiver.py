"""Single-use worker ingress. Run only on a disposable worker, never Lambda."""

from contextlib import ExitStack, closing
import hashlib
import hmac
from ipaddress import ip_address, ip_network
import json
from pathlib import Path
import re
import ssl
from tempfile import TemporaryDirectory
import time

from image_worker import ImageWorker
from journal import unique


def _private(host):
    address = ip_address(host)
    return address.is_loopback or any(
        address in ip_network(network)
        for network in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "fc00::/7")
    )


def serve_once(listener, context, service, ticket, destroy):
    """Own a private listening socket. The launcher enforces the hard lifetime."""
    with ExitStack() as cleanup:
        cleanup.callback(destroy)
        with closing(listener):
            if (
                not _private(listener.getsockname()[0])
                or context.protocol != ssl.PROTOCOL_TLS_SERVER
                or context.minimum_version < ssl.TLSVersion.TLSv1_2
            ):
                raise ValueError("Require private worker ingress and server TLS")
            listener.settimeout(120)
            raw, peer = listener.accept()
            cleanup.callback(raw.close)
        if not _private(peer[0]):
            raise ValueError("Require a private registration peer")
        raw.settimeout(10)
        session = context.wrap_socket(raw, server_side=True)
        # receive owns the TLS session. Closing the stack consumes each callback once.
        receive(session, service, ticket, cleanup.close)


def receive(session, service, ticket, destroy):
    """Own one accepted TLS socket and destroy its daemon on every exit."""
    end = time.monotonic() + 480

    def limit():
        remaining = end - time.monotonic()
        if remaining <= 0:
            raise TimeoutError("Registration expired")
        session.settimeout(min(remaining, 120))

    try:
        limit()
        with session.makefile("rb") as source, TemporaryDirectory() as folder:
            if not re.fullmatch("[0-9a-f]{64}", ticket) or not hmac.compare_digest(
                source.read(64), ticket.encode()
            ):
                raise ValueError("Invalid worker ticket")
            worker = ImageWorker("eu-central-1", service)
            for op in ("load", "push"):
                for name in ("api", "gateway", "web"):
                    limit()
                    msg = json.loads(source.readline(2049), object_pairs_hook=unique)
                    image = msg["image"]
                    expected = dict(
                        service=service, operation=op, name=name, image=image
                    )
                    if op == "load":
                        expected.update(size=msg["size"], checksum=msg["checksum"])
                    if msg != expected or not re.fullmatch(
                        "sha256:[a-f0-9]{64}", image
                    ):
                        raise ValueError("Unexpected transfer")
                    if op == "load":
                        remaining = msg["size"]
                        if type(remaining) is not int or not 0 < remaining <= 2**31:
                            raise ValueError("Invalid image length")
                        path = Path(folder) / (name + ".tar")
                        checksum = hashlib.sha256()
                        with path.open("xb") as target:
                            while remaining:
                                limit()
                                data = source.read(min(remaining, 1024**2))
                                if not data:
                                    raise EOFError("Incomplete transfer")
                                remaining -= len(data)
                                checksum.update(data)
                                target.write(data)
                        if checksum.hexdigest() != msg["checksum"]:
                            raise ValueError("Transfer mismatch")
                        worker.load_verified(path, image)
                        path.unlink()
                    else:
                        worker.push(service, name, image)
                    limit()
                    session.sendall(
                        json.dumps(dict(msg, verified=True)).encode() + b"\n"
                    )
    finally:
        try:
            session.close()
        finally:
            destroy()
