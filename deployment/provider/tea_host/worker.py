"""One private TLS session per disposable image registration worker."""

from base64 import b64decode
import hashlib
import json
import os
import re
import socket
import ssl
import time

from journal import unique
from .authority_checks import require


class Worker:
    def __init__(self, service, profile, read, check=None):
        self.service = service
        self.profile = profile
        self.read = read
        self.check = check
        self.session = None
        self.loaded = {}
        self.pushed = set()
        self.closed = False
        self.deadline = time.monotonic() + 480

    def remaining(self):
        left = self.deadline - time.monotonic()
        if self.check is not None:
            left = min(left, self.check())
        if left <= 0:
            raise TimeoutError("Registration expired")
        return min(left, 120)

    def connect(self):
        host = self.profile["host"]
        require(re.fullmatch(r"[a-z0-9][a-z0-9.-]{1,252}", host) is not None)
        der = b64decode(os.environ["TEA_WORKER_CERTIFICATE"], validate=True)
        require(hashlib.sha256(der).hexdigest() == self.profile["certificate_sha256"])
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
        context.load_verify_locations(cadata=der)
        raw = socket.create_connection((host, 443), timeout=self.remaining())
        try:
            raw.settimeout(self.remaining())
            self.session = context.wrap_socket(raw, server_hostname=host)
        except BaseException:
            raw.close()
            raise
        require(self.session.getpeercert(binary_form=True) == der)
        expiry = ssl.cert_time_to_seconds(self.session.getpeercert()["notAfter"])
        require(time.time() < int(os.environ["TEA_BINDING_EXPIRES"]) < expiry)
        ticket = self.read(self.profile["ticket"])
        require(re.fullmatch("[a-f0-9]{64}", ticket) is not None)
        self.send(ticket.encode())

    def send(self, data):
        self.session.settimeout(self.remaining())
        self.session.sendall(data)

    def close(self):
        self.closed = True
        if self.session is not None:
            self.session.close()

    def exchange(self, operation, name, image_id, path=None):
        require(not self.closed)
        if self.session is None:
            self.connect()
        msg = dict(operation=operation, service=self.service, name=name, image=image_id)
        if path is not None:
            require(path.is_file() and not path.is_symlink())
            size = path.stat().st_size
            require(0 < size <= 2**31)
            with path.open("rb") as stream:
                checksum = hashlib.sha256()
                while chunk := stream.read(1024**2):
                    self.remaining()
                    checksum.update(chunk)
                msg.update(size=size, checksum=checksum.hexdigest())
                stream.seek(0)
                self.send(json.dumps(msg).encode() + b"\n")
                while chunk := stream.read(1024**2):
                    self.send(chunk)
        else:
            self.send(json.dumps(msg).encode() + b"\n")
        data = bytearray()
        while not data.endswith(b"\n"):
            self.session.settimeout(self.remaining())
            chunk = self.session.recv(1024)
            require(bool(chunk) and len(data) + len(chunk) <= 2048)
            data.extend(chunk)
        self.remaining()
        require(json.loads(data, object_pairs_hook=unique) == dict(msg, verified=True))

    def load_verified(self, path, image_id):
        try:
            name = path.stem
            require(path.suffix == ".tar" and name in {"api", "gateway", "web"})
            require(
                name not in self.loaded
                and re.fullmatch("sha256:[0-9a-f]{64}", image_id) is not None
            )
            self.exchange("load", name, image_id, path)
            self.loaded[name] = image_id
            return "linux", "amd64", image_id
        except BaseException:
            self.close()
            raise

    def push(self, service, name, image_id):
        try:
            require(service == self.service and len(self.loaded) == 3)
            require(self.loaded.get(name) == image_id and name not in self.pushed)
            self.exchange("push", name, image_id)
            self.pushed.add(name)
            if len(self.pushed) == 3:
                self.close()
        except BaseException:
            self.close()
            raise
