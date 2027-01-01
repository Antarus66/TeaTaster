"""Synthetic public observations. No requests or waiting."""

from contextlib import redirect_stdout
from io import StringIO
import json
import sys
import unittest
from unittest.mock import patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import availability
from test_edge_jobs import page, response


class Availability(unittest.TestCase):
    def test_only_valid_public_homepage_counts(self):
        with patch("provider.edge_jobs.HTTPSConnection") as https:
            conn = https.return_value
            conn.getresponse.side_effect = [
                page(), response(), response(302), page(b"maintenance"),
                TimeoutError("private diagnostic"),
            ]
            self.assertEqual(availability.sample(), "up")
            for _ in range(3):
                self.assertEqual(availability.sample(), "invalid_response")
            self.assertEqual(availability.sample(), "connection_error")
            conn.request.assert_called_with("GET", "/", headers={"Accept": "text/html"})
            self.assertEqual(conn.close.call_count, 5)

    def measure(self, *samples):
        duration = 5 * (len(samples) - 1)
        output = StringIO()
        with (
            patch.object(sys, "argv", ["availability", "--seconds", str(duration)]),
            patch.object(availability, "sample", side_effect=samples),
            patch.object(availability, "time") as clock,
            redirect_stdout(output),
        ):
            clock.monotonic.side_effect = [0, *range(0, duration + 1, 5), duration]
            code = availability.main()
        report = json.loads(output.getvalue())
        self.assertEqual(code, int(report["observed_downtime_seconds"] is None))
        return report

    def test_healthy_throughout_preparation(self):
        report = self.measure("up", "up", "up")
        self.assertEqual(report["elapsed_seconds"], 10)
        self.assertEqual(report["observed_downtime_seconds"], 0)

    def test_multiple_interruptions(self):
        report = self.measure("up", "invalid_response", "connection_error", "up",
                              "invalid_response", "up")
        self.assertEqual(report["elapsed_seconds"], 25)
        self.assertEqual(report["observed_downtime_seconds"], 15)
        self.assertEqual(report["outages"], [
            {"failed": 5, "recovered": 15}, {"failed": 20, "recovered": 25}
        ])

    def test_failed_reopening(self):
        report = self.measure("up", "invalid_response", "up", "connection_error")
        self.assertTrue(report["unresolved"])
        self.assertIsNone(report["outages"][-1]["recovered"])
        self.assertIsNone(report["observed_downtime_seconds"])

    def test_incomplete_measurements(self):
        late = self.measure("invalid_response", "up")
        self.assertFalse(late["healthy_baseline"])
        self.assertIsNone(late["observed_downtime_seconds"])
        stopped = self.measure("up", KeyboardInterrupt())
        self.assertTrue(stopped["interrupted"])
        self.assertIsNone(stopped["observed_downtime_seconds"])
