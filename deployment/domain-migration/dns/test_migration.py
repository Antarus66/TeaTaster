"""Rehearse independent phases against synthetic snapshots only."""
from copy import deepcopy
import json
from pathlib import Path
import unittest

from plan import compare, ZONE


def snapshot(plan, side):
    rows = [dict(name=r["name"], type=r["type"], **r[side])
            for r in plan["records"] if r[side]]
    return dict(plan, records=rows)


class MigrationTest(unittest.TestCase):
    def setUp(self):
        fixture = Path(__file__).resolve().parents[1] / "mail" / "synthetic-delta.json"
        self.mail = json.loads(fixture.read_text())
        for label, kind, value in [
            ("www.", "CNAME", "site.cloudfront.net."),
            ("_a.", "CNAME", "_first.acm-validations.aws."),
            ("_b.www.", "CNAME", "_second.acm-validations.aws."),
            ("_dmarc.", "TXT", "v=DMARC1; p=none"),
            ("old._domainkey.", "TXT", "v=DKIM1; p=test"),
            ("sender._domainkey.notify.", "CNAME", "test.dkim.amazonses.com."),
            ("", "A", "192.0.2.1"), ("", "AAAA", "2001:db8::1"),
        ]:
            data = dict(ttl=3600, values=[value])
            self.mail["records"].append(dict(name=label + ZONE, type=kind, before=data,
                                              after=data, purpose="preserve", writer="dns"))

    def test_resume_and_restore(self):
        source = snapshot(self.mail, "before")
        switched = snapshot(self.mail, "after")
        staged = deepcopy(source)
        staged["records"].append(switched["records"][2])
        self.assertEqual([r["type"] for r in compare(self.mail, staged)], ["MX", "TXT"])
        self.assertEqual(compare(self.mail, switched), [])
        self.assertEqual(len(compare(self.mail, switched, rollback=True)), 3)

        # Both authorities must agree on service records before and after reverting NS.
        target = deepcopy(self.mail)
        target["zone_id"] = "ZTARGET"
        for row in target["records"]:
            row["before"] = row["after"]
        aws = dict(switched, zone_id="ZTARGET")
        self.assertEqual(compare(target, aws), [])
        self.assertEqual(compare(self.mail, switched), [])
        for row in target["records"]:
            if row["type"] in ("A", "AAAA"):
                row.update(writer="edge", after={"alias": dict(
                    name="candidate.cloudfront.net.", zone_id="Z2FDTNDATAQYW2",
                    evaluate_target_health=False)})
        live = snapshot(target, "after")
        self.assertEqual(compare(target, live), [])
        reverse = compare(target, live, rollback=True)
        self.assertEqual([r["type"] for r in reverse], ["A", "AAAA"])
        self.assertEqual(snapshot(target, "before"), aws)
        self.assertEqual(compare(target, aws, rollback=True), [])

    def test_writer_collision_and_lost_validation(self):
        source = snapshot(self.mail, "before")
        duplicate = dict(self.mail["records"][0], writer="edge")
        with self.assertRaisesRegex(ValueError, "conflicting"):
            compare(dict(self.mail, records=self.mail["records"] + [duplicate]), source)
        for label in ("_a.", "_b.www.", "sender._domainkey.notify."):
            rows = [row for row in source["records"] if row["name"] != label + ZONE]
            with self.assertRaisesRegex(ValueError, "unexpected state"):
                compare(self.mail, dict(source, records=rows))
