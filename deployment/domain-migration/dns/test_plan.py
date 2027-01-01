"""Synthetic inventories only. No account or network access."""
from copy import deepcopy
import unittest

from plan import ZONE, compare


def record(prefix, kind, *values):
    return dict(name=prefix + ZONE, type=kind, ttl=300, values=list(values))


def entry(row):
    data = dict(ttl=row["ttl"], values=row["values"])
    return dict(name=row["name"], type=row["type"], writer="dns",
                purpose="preserve service", before=data, after=data)


class DnsPlanTests(unittest.TestCase):
    def setUp(self):
        rows = [
            record("", "MX", "10 mail.example."),
            record("", "TXT", ["v=spf", "1 -all"], "other"),
            record("www.", "CNAME", "site.example."),
            record("_cert.", "CNAME", "_token.acm-validations.aws."),
            record("*.", "A", "192.0.2.1"),
            record("child.", "NS", "ns1.example.", "ns2.example."),
            record("child.", "DS", "42 13 2 " + "AB" * 32),
            record("key._domainkey.", "TXT", ["v=DKIM1; p=", "test"]),
        ]
        self.snapshot = dict(version=1, zone=ZONE, zone_id="ZEXAMPLE", ds=[], records=rows)
        self.plan = dict(self.snapshot, records=deepcopy(list(map(entry, rows))))

    def test_equivalent_and_split_txt(self):
        self.snapshot["records"][1]["values"] = ["other", "v=spf1 -all"]
        self.snapshot["records"][2]["values"] = ["SITE.EXAMPLE."]
        self.snapshot["records"][5]["values"].reverse()
        self.assertEqual(compare(self.plan, self.snapshot), [])
        self.snapshot["records"][1]["values"] = ["other", "v=spf", "1 -all"]
        with self.assertRaisesRegex(ValueError, "unexpected state"):
            compare(self.plan, self.snapshot)

    def test_missing_preserved_records(self):
        for row in self.snapshot["records"]:
            with self.subTest(row=row), self.assertRaisesRegex(ValueError, "unexpected state"):
                remaining = [other for other in self.snapshot["records"] if other != row]
                compare(self.plan, dict(self.snapshot, records=remaining))

    def test_omissions_on_both_sides(self):
        for i in range(4):
            plan, snapshot = deepcopy((self.plan, self.snapshot))
            plan["records"].pop(i)
            snapshot["records"].pop(i)
            with self.subTest(i=i), self.assertRaisesRegex(ValueError, "missing"):
                compare(plan, snapshot)

    def test_spf_conflicts(self):
        self.snapshot["records"][1]["values"].append("V=SPF1 +all")
        with self.assertRaisesRegex(ValueError, "duplicate SPF"):
            compare(self.plan, self.snapshot)

    def test_wrong_zone_and_parent_ds(self):
        for changed in [dict(zone_id="ZOTHER"), dict(ds=["unexpected"]), dict(zone="other.")]:
            with self.subTest(changed=changed), self.assertRaises(ValueError):
                compare(self.plan, dict(self.snapshot, **changed))

    def test_unknown_record_and_conflicting_writer(self):
        self.plan["records"].append(dict(self.plan["records"][0], writer="other"))
        with self.assertRaisesRegex(ValueError, "conflicting"):
            compare(self.plan, self.snapshot)
        self.plan["records"].pop()
        self.snapshot["records"].append(record("_new.", "TXT", "unplanned"))
        with self.assertRaisesRegex(ValueError, "unplanned"):
            compare(self.plan, self.snapshot)

    def test_resume_and_restore_alias_switch(self):
        for kind, address in [("A", "192.0.2.2"), ("AAAA", "2001:db8::1")]:
            row = record("", kind, address)
            self.snapshot["records"].append(row)
            self.plan["records"].append(dict(entry(row), after={"alias": {
                "name": "edge.example.", "zone_id": "ZEDGE", "evaluate_target_health": False}}))
        changes = compare(self.plan, self.snapshot)
        self.assertEqual(len(changes), 2)
        for i, change in enumerate(changes):
            self.snapshot["records"][i - 2] = dict(name=ZONE, type=change["type"], **change["after"])
            self.assertEqual(compare(self.plan, self.snapshot), changes[i + 1:])
        reverse = compare(self.plan, self.snapshot, rollback=True)
        self.assertEqual(reverse, [dict(c, before=c["after"], after=c["before"]) for c in changes])

    def test_explicit_addition_and_deletion(self):
        stale = record("stale.", "A", "192.0.2.3")
        self.snapshot["records"].append(stale)
        self.plan["records"].append(dict(entry(stale), after=None))
        self.plan["records"][0]["before"] = None
        self.snapshot["records"].pop(0)
        new, removal = compare(self.plan, self.snapshot)
        self.assertIsNone(new["before"])
        self.assertIsNone(removal["after"])
        self.assertEqual(compare(self.plan, self.snapshot, rollback=True), [])

    def test_routing_identifiers_and_cname_conflict(self):
        for region in ("one", "two"):
            row = record("route.", "A", "192.0.2.3")
            self.plan["records"].append(dict(entry(row), identifier=region))
            self.snapshot["records"].append(dict(row, identifier=region))
        self.assertEqual(compare(self.plan, self.snapshot), [])
        extra = record("www.", "TXT", "conflict")
        self.plan["records"].append(dict(entry(extra), before=None))
        with self.assertRaisesRegex(ValueError, "CNAME conflicts"):
            compare(self.plan, self.snapshot)
