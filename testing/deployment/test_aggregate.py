"""Negative controls for disposable transition evidence."""

import json
import unittest

from aggregate import Usage, verify


def samples():
    usage = Usage()
    for version in ("v1", "v2"):
        root = "/api/" + version + "/"
        usage.observe("sample", root + "session/", "GET", 200)
        usage.observe("sample", root + "ready/", "GET", 404)
        usage.observe("sample", root + "teas/?cursor=private-query", "GET", 403)
        usage.observe("sample", root + "tastings/", "POST", 403)
        public = root + "public/tastings/private-token/"
        usage.observe("sample", public, "GET", 200)
        usage.observe("burst", public, "GET", 429)
        usage.observe("burst", root + "teas/", "GET", 429)
    usage.observe("sample", "/api/v1/public/tastings/private-token/", "GET", 200)
    for _ in range(4):
        usage.observe("burst", "/api/v1/public/tastings/private-token/", "GET", 200)
        usage.observe("burst", "/api/v1/teas/", "GET", 403)
    usage.observe("recovery", "/api/v1/public/tastings/private-token/", "GET", 200)
    usage.observe("recovery", "/api/v1/teas/", "GET", 403)
    return usage


class AggregateTests(unittest.TestCase):
    def test_only_bounded_dimensions_survive(self):
        usage = samples()
        rows = usage.rows()
        verify(rows)
        self.assertEqual(sum(row["count"] for row in rows), 25)
        for row in rows:
            self.assertEqual(
                set(row), {"interval", "version", "operation", "status", "count"}
            )
        for value in (json.dumps(rows), repr(vars(usage))):
            self.assertNotIn("private", value)
            self.assertNotIn("/", value)

    def test_gaps_duplicates_and_invalid_counts_never_mean_zero(self):
        rows = samples().rows()
        for altered in (
            [],
            rows[1:],
            [row for row in rows if row["interval"] != "burst"],
            [row for row in rows if row["version"] != "v1"],
            rows + [rows[0]],
            [rows[0], rows[0], *rows[2:]],
            *(
                [rows[0] | change, *rows[1:]]
                for change in (
                    {"count": 0},
                    {"count": True},
                    {"count": 2.5},
                    {"count": 99},
                    {"status": "403"},
                    {"version": "private-token"},
                    {"path": "private-token"},
                )
            ),
        ):
            with self.assertRaisesRegex(ValueError, "^Invalid synthetic coverage$"):
                verify(altered)

    def test_unclassified_traffic_and_invalid_intervals_stop_the_check(self):
        usage = samples()
        for interval, path, status in (
            ("sample", "/api/v3/teas/", 200),
            ("sample", "/api/v1/not-mapped/", 200),
            ("sample", "/api/v2/teas/", 0),
            ("private-token", "/api/v2/teas/", 200),
        ):
            with self.assertRaisesRegex(ValueError, "^Invalid synthetic coverage$"):
                usage.observe(interval, path, "GET", status)
        self.assertNotIn("private", repr(vars(usage)))
