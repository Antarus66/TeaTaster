"""One-time adoption of an open, manually deployed service under a closed ledger."""

import json
import unittest
from unittest.mock import Mock

import test_controller as fixture
import test_worker_lifecycle as workers
from evidence_policy import render
from manual_baseline import setup
from provider.edge_jobs import HOST
from release import digest
from release_store import Coordination

ACCOUNT = "123456789012"
EDGE = f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/test"
REVISION = "3" * 40


class Baseline(unittest.TestCase):
    def setUp(self):
        c = self.c = fixture.Controller()
        c.setUp()
        self.addCleanup(c.doCleanups)
        self.s3 = c.client.s3
        self.store = c.store
        self.initial = self.store.read("state")
        self.coordination = Coordination(self.s3, "protected", "tea", ACCOUNT)
        self.coordination.initialize()
        self.history = []
        self.s3.list_object_versions.side_effect = self.list_versions
        self.s3.put_object.side_effect = self.put
        sts = Mock()
        sts.get_caller_identity.return_value = {"Account": ACCOUNT}
        edge = self.edge = Mock()
        edge.describe_key_value_store.return_value = dict(
            KvsARN=EDGE, Status="READY", ItemCount=1, ETag=c.etag
        )
        self.clients = {
            "sts": sts,
            "s3": self.s3,
            "lightsail": c.site.lightsail,
            "cloudfront-keyvaluestore": edge,
        }
        c.site.arn = EDGE
        c.config["host"] = c.manifest["host"] = HOST
        c.manifest["configuration"] = digest(c.config)
        old = "1" * 64
        registered, archives, images = {}, {}, {}
        for role in ("api", "web", "gateway"):
            registered[role] = f":tea.{role}.8"
            body = ("old-" + role).encode()
            archives[role] = fixture.sha(body)
            images[role] = "sha256:" + fixture.sha(role.encode() + b"-old")
            c.registry.append(dict(image=registered[role], digest=images[role]))
            self.s3.put_object(
                Key=f"release-input/{REVISION}/{role}.tar",
                Body=body,
                ChecksumSHA256=fixture.checksum(body),
                ServerSideEncryption="AES256",
                IfNoneMatch="*",
            )
        self.review = dict(
            account=ACCOUNT,
            bucket="protected",
            original_version=self.initial[2],
            edge=EDGE,
            registered=registered,
            archives=archives,
            identity=dict(
                host=HOST,
                project="tea",
                database=c.manifest["database"],
                revision=REVISION,
                service_version=8,
                deployment=old,
                images=images,
            ),
        )
        c.stage(
            dict(
                containers=dict(
                    api=dict(
                        image=registered["api"],
                        environment=dict(
                            TEA_DATABASE="neon",
                            TEA_NEON_HOST=fixture.DB,
                            PUBLIC_ORIGIN="https://" + HOST,
                            DEBUG="0",
                        ),
                    ),
                    web=dict(image=registered["web"]),
                    gateway=dict(
                        image=registered["gateway"],
                        environment=dict(PUBLIC_HOST=HOST, TEA_DEPLOYMENT=old),
                        ports={"8080": "HTTP"},
                    ),
                ),
                publicEndpoint=dict(containerName="gateway", containerPort=8080),
            )
        )
        c.current["version"] = 8
        c.gate = dict(version=1, host=HOST, mode="open", deployment=old)
        self.edge.get_key.side_effect = lambda **kw: dict(
            Key="admission", Value=json.dumps(c.gate)
        )
        c.site.reset_mock()
        self.s3.put_object.reset_mock()
        c.start_release()

    def put(self, Key, **kw):
        previous = self.c.client.rows.get(Key)
        result = self.c.client.put(Key=Key, **kw)
        if previous:
            self.history.append(
                dict(Key=Key, VersionId=previous["VersionId"], IsLatest=False)
            )
        return result

    def list_versions(self, Prefix, **kw):
        rows = [
            dict(Key=k, VersionId=v["VersionId"], IsLatest=True)
            for k, v in self.c.client.rows.items()
        ]
        return dict(
            IsTruncated=False,
            Versions=[v for v in rows + self.history if v["Key"].startswith(Prefix)],
        )

    def adopt(self, apply=True):
        pin = setup(self.clients.__getitem__, self.review)
        if not apply:
            return pin
        return setup(self.clients.__getitem__, self.review, apply=pin)

    def test_one_time_conditional_setup_then_full_owner_release(self):
        expected = self.adopt(False)
        self.s3.put_object.assert_not_called()
        self.assertEqual(self.adopt(), expected)
        self.assertEqual(self.c.gate["mode"], "open")
        state = self.store.read("state")[0]
        self.assertEqual(
            (state["mode"], state["candidate"], state["baseline"]),
            ("manual", "", expected),
        )
        self.assertEqual(len(self.list_versions("releases/")["Versions"]), 3)
        self.coordination.available("release")
        with self.assertRaises(ValueError):
            self.adopt()
        self.c.private(one_click=True)
        self.c.site.recovery_monitor_ready.assert_called_once_with(
            self.c.manifest["database"]
        )
        self.c.site.verify_backup.assert_called_once()
        self.assertEqual(self.c.release_stage("observe")["status"], "ready")
        self.assertEqual(self.c.release_stage("publish")["state"], "public")
        self.assertEqual(self.store.read("state")[0]["candidate"], self.c.key)

    def test_unknown_history_or_missing_evidence_never_writes(self):
        listing = self.list_versions("releases/")
        for bad in (
            listing | dict(IsTruncated=True),
            listing | dict(DeleteMarkers=[{}]),
            dict(IsTruncated=False, Versions=listing["Versions"] + listing["Versions"]),
            dict(IsTruncated=False, Versions=[]),
        ):
            self.s3.list_object_versions.side_effect = None
            self.s3.list_object_versions.return_value = bad
            with self.assertRaises(ValueError):
                self.adopt()
        self.s3.list_object_versions.side_effect = self.list_versions
        for changes in (
            dict(original_version="other"),
            dict(archives=self.review["archives"] | {"api": "0" * 64}),
            dict(identity=self.review["identity"] | {"service_version": 3}),
            dict(identity=self.review["identity"] | {"database": "8" * 64}),
        ):
            with self.assertRaises(ValueError):
                setup(self.clients.__getitem__, self.review | changes)
        self.c.gate["mode"] = "test"
        with self.assertRaises(ValueError):
            self.adopt()
        self.s3.put_object.assert_not_called()

    def test_changes_between_review_and_adoption_never_claim_a_slot(self):
        pin = self.adopt(False)
        meta = self.edge.describe_key_value_store.return_value
        meta["ETag"] = "changed"
        with self.assertRaises(ValueError):
            setup(self.clients.__getitem__, self.review, apply=pin)
        meta["ETag"] = self.c.etag
        self.c.client.rows[f"release-input/{REVISION}/api.tar"]["VersionId"] = (
            "different"
        )
        with self.assertRaises(ValueError):
            setup(self.clients.__getitem__, self.review, apply=pin)
        self.s3.put_object.assert_not_called()

    def test_busy_or_racing_peer_is_never_cleared(self):
        with self.coordination.hold("drill", "5"):
            with self.assertRaises(ValueError):
                self.adopt()
        self.assertEqual(self.store.read("state"), self.initial)

        def racing_write(Key, **kw):
            if Key == self.store.path("manual-baseline"):
                slot = "backup"
                other = self.coordination.free(slot) | dict(run="25")
                self.coordination.write(
                    slot, other, etag=self.coordination.available(slot)
                )
            return self.put(Key, **kw)

        self.s3.put_object.side_effect = racing_write
        with self.assertRaises(ValueError):
            self.adopt()
        self.assertEqual(self.store.read("state"), self.initial)
        self.assertEqual(self.coordination.read("backup")[0]["run"], "25")
        self.assertEqual(self.coordination.read("release")[0]["run"], "manual-baseline")

    def test_conditional_conflict_cannot_replace_a_new_ledger(self):
        def race(Key, **kw):
            if Key == self.store.path("state"):
                self.s3.put_object.side_effect = self.put
                self.store.write("state", dict(mode="locked"), etag=self.initial[1])
            return self.put(Key, **kw)

        self.s3.put_object.side_effect = race
        with self.assertRaisesRegex(ValueError, "Conditional conflict"):
            self.adopt()
        self.assertEqual(self.store.read("state")[0], {"mode": "locked"})

    def test_lost_marker_write_leaves_claim_for_reconciliation(self):
        def lost(Key, **kw):
            result = self.put(Key, **kw)
            if Key == self.store.path("manual-baseline"):
                raise TimeoutError
            return result

        self.s3.put_object.side_effect = lost
        with self.assertRaises(TimeoutError):
            self.adopt()
        self.assertEqual(self.store.read("state"), self.initial)
        self.assertEqual(self.coordination.read("release")[0]["run"], "manual-baseline")
        with self.assertRaises(ValueError):
            self.adopt()
        self.c.assert_untouched()

    def test_denies_ordinary_prepare_and_rollback(self):
        self.adopt()
        for op, run in (("prepare", 15), ("rollback", 16), ("publish", 17)):
            self.c.key = "a" * 64
            with self.assertRaises(ValueError):
                self.c.invoke(op, run)
        self.c.site.worker.push.assert_not_called()
        self.c.assert_untouched()

    def test_preflight_failure_preserves_baseline_and_allows_fresh_attempt(self):
        pin = self.adopt()
        self.c.site.recovery_monitor_ready.return_value = False
        with self.assertRaises(ValueError):
            self.c.release_stage()
        self.c.assert_untouched()
        self.assertEqual(self.store.read("state")[0]["baseline"], pin)
        self.c.site.recovery_monitor_ready.return_value = True
        self.c.start_release()
        self.c.site.worker.push.side_effect = (
            lambda service, name, image: self.c.registry.append(
                dict(image=f":tea.{name}.2", digest=image)
            )
        )
        self.assertEqual(self.c.release_stage(run=19)["state"], "private")

    def test_missing_or_changed_marker_denies_closure(self):
        self.adopt()
        self.c.client.rows[self.store.path("manual-baseline")]["VersionId"] = "wrong"
        with self.assertRaises(ValueError):
            self.c.release_stage()
        self.c.assert_untouched()

    def test_changed_gate_or_source_denies_closure(self):
        self.adopt()
        self.c.etag = "replaced"
        with self.assertRaises(ValueError):
            self.c.release_stage()
        self.c.assert_untouched()
        self.c.etag = "etag"
        self.c.start_release()
        self.c.current["containers"]["api"]["environment"]["TEA_NEON_HOST"] = (
            "ep-fake-test.eu-west-2.aws.neon.tech"
        )
        self.c.site.worker.push.side_effect = (
            lambda service, name, image: self.c.registry.append(
                dict(image=f":tea.{name}.2", digest=image)
            )
        )
        with self.assertRaises(ValueError):
            self.c.release_stage(run=14)
        self.c.assert_untouched()

    def test_empty_receipt_never_counts_as_a_backup(self):
        self.adopt()
        self.c.site.backup.side_effect = lambda run: {"empty": True}
        with self.assertRaisesRegex(ValueError, "No current recovery point"):
            self.c.release_stage()
        self.c.site.setup.assert_not_called()
        self.c.site.verify_empty.assert_not_called()
        self.assertEqual(self.c.gate["mode"], "closed")

    def test_setup_only_marker_writer(self):
        policies = render("protected", "tea", manual_revision=REVISION)
        marker = "arn:aws:s3:::protected/releases/tea/manual-baseline.json"
        reader = policies["manual-reader"]["Statement"]
        self.assertEqual(
            reader, [dict(Effect="Allow", Action=["s3:GetObject"], Resource=[marker])]
        )
        for name, policy in policies.items():
            for grant in policy["Statement"]:
                if (
                    grant["Effect"] == "Allow"
                    and "s3:PutObject" in grant["Action"]
                    and marker in grant["Resource"]
                ):
                    self.assertEqual(name, "manual-setup")
                    self.assertEqual(
                        grant["Condition"]["StringEquals"]["s3:if-none-match"], "*"
                    )

    def test_registration_requires_independent_pin_and_owner_release(self):
        task = workers.Lifecycle()
        self.addCleanup(task.doCleanups)
        task.setUp()
        env = task.runtime("registration")
        row = dict(
            identity=dict(
                project="tea", host=HOST, deployment="e" * 64, database="a" * 64
            ),
            account=workers.ACCOUNT,
            bucket=workers.BUCKET,
            edge=env["TEA_EDGE_ARN"],
            edge_etag="tag",
        )
        pin = dict(
            mode="manual", candidate="", baseline=digest(row), baseline_version="v"
        )
        task.store[task.state][0]["previous"] = pin
        task.store["releases/tea/manual-baseline.json"] = (row, "v")
        decision = task.store[f"releases/tea/decisions/{workers.RUN}.json"][0]
        decision["candidate"] = ""
        decision["authorization"] = "manual"
        with self.assertRaises(workers.worker.Unconfirmed):
            task.launch()
        decision["authorization"] = "release"
        pin["baseline_version"] = "wrong"
        with self.assertRaises(workers.worker.Unconfirmed):
            task.launch()
        task.s3.put_object.assert_not_called()
        pin["baseline_version"] = "v"
        self.assertEqual(task.launch(), task.instance["InstanceId"])
