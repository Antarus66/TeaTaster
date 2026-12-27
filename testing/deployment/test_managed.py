import os
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "backend"))
from config.liveness import admit, live
from config.managed import configure_database, connection_options


class ManagedTests(unittest.TestCase):
    def test_idle_traffic_never_checks_postgres(self):
        ready, app, respond = Mock(return_value=True), Mock(), Mock()
        handle = admit(app, ready)
        request = dict(
            PATH_INFO="/healthz", REMOTE_ADDR="127.0.0.1", REQUEST_METHOD="GET"
        )
        for _ in range(100):
            self.assertEqual(handle(request, respond), [b""])
            self.assertEqual(respond.call_args.args[0], "200 OK")
        handle(request | {"REMOTE_ADDR": "192.0.2.1"}, respond)
        self.assertEqual(respond.call_args.args[0], "404 Not Found")
        ready.assert_called_once_with()
        app.assert_not_called()
        handle(request | {"PATH_INFO": "/api/v1/ready/"}, respond)
        app.assert_called_once()

    @patch("config.liveness.time.sleep")
    def test_readiness_resets_and_fails_closed(self, sleep):
        admit(Mock(), Mock(side_effect=[False, True]))
        with self.assertRaises(RuntimeError):
            admit(Mock(), Mock(return_value=False))
        self.assertEqual(sleep.call_count, 3)

    @patch("config.liveness.http.client.HTTPConnection")
    def test_dead_worker(self, connection):
        connection.return_value.request.side_effect = TimeoutError
        self.assertFalse(live())
        connection.return_value.close.assert_called_once()

    def test_managed_transport(self):
        direct = "ep-synthetic-d27.eu-central-1.aws.neon.tech"
        db = {}
        configure_database(db, dict(TEA_DATABASE="neon", TEA_NEON_HOST=direct))
        self.assertEqual(db["HOST"], direct)
        self.assertEqual(db["OPTIONS"]["sslmode"], "verify-full")
        self.assertIn("sslrootcert", db["OPTIONS"])
        self.assertEqual(connection_options({}), {"host": "db"})
        for value in (
            "",
            "db",
            direct + "/",
            direct + ".example",
            direct.replace("d27", "d27-pooler"),
        ):
            with self.assertRaises(ValueError):
                connection_options(dict(TEA_DATABASE="neon", TEA_NEON_HOST=value))
        with self.assertRaises(ValueError):
            connection_options(dict(TEA_NEON_HOST=direct))
