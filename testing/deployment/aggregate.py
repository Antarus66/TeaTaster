"""Count controlled TLS responses in memory for the disposable rehearsal."""

import re
from collections import Counter

INVALID = "Invalid synthetic coverage"
FIELDS = ("interval", "version", "operation", "status")
ROUTES = {
    ("GET", "session/"): "session",
    ("GET", "ready/"): "reserved",
    ("GET", "teas/"): "collection-read",
    ("POST", "tastings/"): "tasting-write",
}

# Independent expected totals. Both versions consume a shared budget.
# During the burst, four v1 reads precede one refusal for each version.
EXPECTED = {
    ("sample", "v1", "public", "2xx"): 2,
    ("sample", "v2", "public", "2xx"): 1,
    ("burst", "v1", "public", "2xx"): 4,
    ("burst", "v1", "public", "4xx"): 1,
    ("burst", "v2", "public", "4xx"): 1,
    ("burst", "v1", "collection-read", "4xx"): 5,
    ("burst", "v2", "collection-read", "4xx"): 1,
    ("recovery", "v1", "public", "2xx"): 1,
    ("recovery", "v1", "collection-read", "4xx"): 1,
}
for version in ("v1", "v2"):
    EXPECTED["sample", version, "session", "2xx"] = 1
    EXPECTED["sample", version, "reserved", "4xx"] = 1
    EXPECTED["sample", version, "collection-read", "4xx"] = 1
    EXPECTED["sample", version, "tasting-write", "4xx"] = 1


class Usage:
    def __init__(self):
        self.counts = Counter()

    def observe(self, interval, path, method, status):
        # Never pass headers, response data or request bodies here.
        match = re.fullmatch(r"/api/(v[12])/(.+)", path.partition("?")[0])
        if not match or interval not in ("sample", "burst", "recovery"):
            raise ValueError(INVALID)
        version, resource = match.groups()
        operation = ROUTES.get((method, resource))
        if method == "GET" and re.fullmatch(r"public/tastings/[^/]+/", resource):
            operation = "public"
        if not operation or type(status) is not int or not 100 <= status < 600:
            raise ValueError(INVALID)
        self.counts[interval, version, operation, f"{status // 100}xx"] += 1

    def rows(self):
        return [
            dict(zip(FIELDS, key, strict=True), count=count)
            for key, count in sorted(self.counts.items())
        ]


def verify(rows):
    """Reject missing intervals, extra traffic or unbounded dimensions."""
    if not isinstance(rows, list) or len(rows) != len(EXPECTED):
        raise ValueError(INVALID)
    remaining = EXPECTED.copy()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {*FIELDS, "count"}:
            raise ValueError(INVALID)
        key = tuple(row[name] for name in FIELDS)
        if not all(type(value) is str for value in key):
            raise ValueError(INVALID)
        if type(row["count"]) is not int or remaining.pop(key, None) != row["count"]:
            raise ValueError(INVALID)
