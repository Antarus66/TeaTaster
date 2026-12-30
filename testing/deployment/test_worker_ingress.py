"""One disposable registration session on loopback with a temporary TLS identity."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
from pathlib import Path
import socket
import ssl
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT, inputs

sys.path.insert(0, str(ROOT / "deployment"))
from provider.receiver import serve_once
from provider.tea_host.worker import Worker


class WorkerIngress(unittest.TestCase):
    def setUp(self):
        self.destroy = Mock()
        self.ticket = "d" * 64
        self.listener = Mock()
        self.listener.getsockname.return_value = ("10.0.0.1", 443)
        self.raw = Mock()
        self.listener.accept.return_value = (self.raw, ("10.0.0.2", 50000))
        self.context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)

    def serve(self):
        serve_once(self.listener, self.context, "tea", self.ticket, self.destroy)

    def test_denies_nonprivate_listener_or_peer(self):
        for address in ("0.0.0.0", "::", "8.8.8.8", "255.255.255.255"):
            with self.subTest(address=address):
                self.listener.getsockname.return_value = (address, 443)
                with self.assertRaises(ValueError):
                    self.serve()
                self.listener.accept.assert_not_called()
                self.listener.close.assert_called_once_with()
                self.destroy.assert_called_once_with()
                self.listener.reset_mock()
                self.destroy.reset_mock()
        self.listener.getsockname.return_value = ("10.0.0.1", 443)
        self.listener.accept.return_value = (self.raw, ("8.8.8.8", 50000))
        with self.assertRaises(ValueError):
            self.serve()
        self.raw.close.assert_called_once_with()
        self.destroy.assert_called_once_with()

    def test_denies_client_context_before_accept(self):
        self.context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
        with self.assertRaises(ValueError):
            self.serve()
        self.listener.accept.assert_not_called()
        self.listener.close.assert_called_once_with()
        self.destroy.assert_called_once_with()

    def test_accept_timeout_destroys_once(self):
        self.listener.accept.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.serve()
        self.listener.settimeout.assert_called_once_with(120)
        self.listener.accept.assert_called_once_with()
        self.listener.close.assert_called_once_with()
        self.destroy.assert_called_once_with()

    def test_tls_failure_destroys_once_without_reading_ticket(self):
        def fail(connection, *, server_side):
            self.assertTrue(server_side)
            self.listener.close.assert_called_once_with()
            connection.settimeout.assert_called_once_with(10)
            raise ssl.SSLError("handshake failed")

        with (
            patch.object(self.context, "wrap_socket", side_effect=fail),
            patch("provider.receiver.receive") as receive,
            self.assertRaises(ssl.SSLError),
        ):
            self.serve()
        receive.assert_not_called()
        self.listener.accept.assert_called_once_with()
        self.raw.close.assert_called_once_with()
        self.destroy.assert_called_once_with()

    def test_tls_round_trip_and_rejected_ticket(self):
        with TemporaryDirectory() as temp:
            folder = Path(temp)
            inputs(folder)
            cert = folder / "TLS_CERT"
            self.context.load_cert_chain(cert, folder / "TLS_KEY")
            client = ssl.create_default_context(cafile=cert)
            der = ssl.PEM_cert_to_DER_cert(cert.read_text())
            profile = dict(
                host="tea.example.test",
                certificate_sha256=hashlib.sha256(der).hexdigest(),
                ticket="temporary",
            )
            for valid in (True, False):
                with self.subTest(valid=valid):
                    self.destroy.reset_mock()
                    self.exchange(folder, client, profile, valid)
                    self.destroy.assert_called_once_with()
                    self.assertEqual(self.listener.fileno(), -1)

    def exchange(self, folder, client, profile, valid):
        self.listener = socket.create_server(("127.0.0.1", 0))
        self.addCleanup(self.listener.close)
        address = self.listener.getsockname()
        ticket = self.ticket if valid else "c" * 64
        worker = Worker("tea", profile, lambda ref: ticket)
        image = "sha256:" + "a" * 64
        names = ("api", "gateway", "web")
        with (
            patch("provider.receiver.ImageWorker") as daemon,
            ThreadPoolExecutor(1) as pool,
        ):
            future = pool.submit(self.serve)
            try:
                raw = socket.create_connection(address, timeout=5)
                with (
                    patch.object(socket, "create_connection", return_value=raw),
                    patch.object(ssl, "create_default_context", return_value=client),
                ):
                    worker.connect()
                if not valid:
                    with self.assertRaisesRegex(ValueError, "Invalid worker ticket"):
                        future.result(timeout=5)
                    daemon.assert_not_called()
                    return
                for name in names:
                    path = folder / (name + ".tar")
                    path.write_bytes(b"fixture")
                    worker.load_verified(path, image)
                for name in names:
                    worker.push("tea", name, image)
                future.result(timeout=5)
                daemon.assert_called_once_with("eu-central-1", "tea")
                self.assertEqual(daemon.return_value.load_verified.call_count, 3)
                self.assertEqual(daemon.return_value.push.call_count, 3)
            finally:
                worker.close()
