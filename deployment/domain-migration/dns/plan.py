"""Compare a private Tea Wheel DNS plan with one zone snapshot, offline."""
import argparse
import json
from pathlib import Path

ZONE = "teawheel.com."


def require(condition, message):
    if not condition:
        raise ValueError(message)


def fqdn(value):
    require(isinstance(value, str) and value.endswith(".") and
            all(value[:-1].split(".")), "expected a fully qualified name")
    return value.lower()


def key(row):
    name = fqdn(row["name"])
    kind = row["type"].upper()
    identifier = row.get("identifier", "")
    require(name == ZONE or name.endswith("." + ZONE), "foreign owner")
    require(kind and isinstance(identifier, str), "invalid record key")
    require(name != ZONE or kind not in {"NS", "SOA", "CNAME"},
            "reserve apex provider metadata and prohibit apex CNAME")
    return name, kind, identifier


def normalized(kind, data):
    if data is None:
        return None
    if "alias" in data:
        require(kind in {"A", "AAAA"}, "unsupported alias type")
        target = data["alias"]
        require(set(data) == {"alias"} and
                set(target) == {"name", "zone_id", "evaluate_target_health"} and
                isinstance(target["zone_id"], str) and target["zone_id"] and
                isinstance(target["evaluate_target_health"], bool), "invalid alias")
        return {"alias": dict(target, name=fqdn(target["name"]))}

    require(set(data) == {"ttl", "values"} and type(data["ttl"]) is int and
            0 <= data["ttl"] <= 2147483647 and isinstance(data["values"], list)
            and data["values"], "invalid TTL or record set")
    values = []
    for value in data["values"]:
        if kind == "TXT" and isinstance(value, list):
            require(value and all(isinstance(part, str) for part in value),
                    "invalid TXT segments")
            value = "".join(value)
        require(isinstance(value, str), "invalid value")
        if kind in {"NS", "CNAME"}:
            value = fqdn(value)
        values.append(value)
    require(kind != "CNAME" or len(values) == 1, "invalid CNAME set")
    require(len(set(values)) == len(values), "duplicate record value")
    if kind == "TXT":
        require(sum(is_spf(v) for v in values) <= 1, "duplicate SPF policy")
    return {"ttl": data["ttl"], "values": sorted(values)}


def is_spf(value):
    return value.lower().split()[:1] == ["v=spf1"]


def check_target(target):
    def values(name, kind):
        return target.get((name, kind, ""), {}).get("values", [])

    types = {}
    for name, kind, identifier in target:
        types.setdefault(name, set()).add(kind)
        if name == ZONE and kind == "TXT" and identifier:
            require(not any(is_spf(v) for v in target[name, kind, identifier]["values"]),
                    "routed root SPF policy")
    require(all("CNAME" not in kinds or len(kinds) == 1 for kinds in types.values()),
            "CNAME conflicts with another type")
    require(values(ZONE, "MX"), "missing mailbox MX")
    require(sum(is_spf(v) for v in values(ZONE, "TXT")) == 1, "missing root SPF")
    require(len(values("www." + ZONE, "CNAME")) == 1, "missing www CNAME")
    require(any(name.startswith("_") and kind == "CNAME" and
                any(v.endswith(".acm-validations.aws.") for v in data.get("values", []))
                for (name, kind, _), data in target.items()), "missing ACM validation")


def compare(plan, snapshot, rollback=False):
    for document in (plan, snapshot):
        require(document["version"] == 1 and fqdn(document["zone"]) == ZONE and
                isinstance(document["zone_id"], str) and document["zone_id"].strip(),
                "invalid inventory identity")
        require(document["ds"] == [], "parent DS requires separate DNSSEC review")
        require(isinstance(document["records"], list), "expected record list")
    require(plan["zone_id"] == snapshot["zone_id"], "stale zone ID")

    observed = {}
    for row in snapshot["records"]:
        record = key(row)
        require(record not in observed, "duplicate observed record set")
        observed[record] = {k: v for k, v in row.items()
                            if k not in {"name", "type", "identifier"}}

    changes = []
    target = {}
    seen = set()
    for row in plan["records"]:
        require(set(row) <= {"name", "type", "identifier", "purpose", "writer", "before", "after"},
                "unexpected plan fields")
        record = key(row)
        name, kind, identifier = record
        require(record not in seen, "conflicting record owners")
        seen.add(record)
        require(row["writer"].strip() and row["purpose"].strip(), "missing ownership")
        before = normalized(kind, row["before"])
        after = normalized(kind, row["after"])
        require(not identifier or before == after, "routed records must stay unchanged")
        require(before or after, "empty plan entry")
        if after:
            target[record] = after
        actual = observed.pop(record, None)
        current = normalized(kind, actual)
        require(current in (before, after), f"unexpected state for {name} {kind}")
        if current != (before if rollback else after):
            changes.append(dict(name=name, type=kind, identifier=identifier,
                                writer=row["writer"], purpose=row["purpose"],
                                before=actual, after=row["before" if rollback else "after"]))
    require(not observed, "unplanned records in zone")
    check_target(target)
    return changes


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("--rollback", action="store_true")
    args = parser.parse_args()
    try:
        result = compare(json.loads(args.plan.read_text()), json.loads(args.snapshot.read_text()),
                         args.rollback)
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2))
