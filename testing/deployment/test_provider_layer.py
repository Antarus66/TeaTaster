"""Isolated provider layer integration. No account or network required."""

from io import BytesIO
import hashlib
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT
from journal_fixture import journal_inputs
from test_controller import Ledger, REPO, REV

sys.path.insert(0, str(ROOT / "deployment"))
from github_reader import GitHub, WORKFLOWS
from release_store import Store
from provider.tea_host import Authority, Evidence, parameter

ENV = "tea-prepare"
ACCOUNT = "123456789012"
REGION = "eu-central-1"
FUNCTION = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:"


def job_targets(environment):
    # Independent inventory of controller calls, including both failure paths.
    common = (
        "reviewed allowances alert credentials observe fenced drain "
        "setup_receipt ready recovery"
    )
    specific = {
        "tea-prepare": "backup empty verify_backup provision migrate private_start",
        "tea-admission": "compatible authority smoke",
    }
    return {
        name: FUNCTION + "tea-job-" + environment[4] + "-" + name.replace("_", "-") + ":5"
        for name in (common + " " + specific[environment]).split()
    }


class AuthorityChecks(unittest.TestCase):
    def setUp(self):
        self.auth = Authority("synthetic", True)
        path = "environments/" + ENV
        self.rows = {
            "": REPO | dict(archived=False, default_branch="main"),
            "collaborators?affiliation=all&per_page=100": [
                dict(id=7629380, permissions=dict(push=True, maintain=True, admin=True))
            ],
            "rulesets?includes_parents=true&per_page=100": [],
            "branches/main": dict(commit=dict(sha=REV), protected=True),
            "branches/main/protection": dict(
                enforce_admins=dict(enabled=True),
                allow_force_pushes=dict(enabled=False),
                allow_deletions=dict(enabled=False),
                required_pull_request_reviews=dict(required_approving_review_count=0),
                required_status_checks=dict(
                    strict=True,
                    checks=[
                        dict(context=name, app_id=15368)
                        for name in ("Tea Taster CI", "Frontend architecture")
                    ],
                ),
            ),
            path: dict(
                name=ENV,
                protection_rules=[dict(type="branch_policy")],
                deployment_branch_policy=dict(
                    protected_branches=False, custom_branch_policies=True
                ),
            ),
            path + "/deployment-branch-policies?per_page=100": dict(
                total_count=1, branch_policies=[dict(name="main", type="branch")]
            ),
        }
        self.auth.read = self.rows.__getitem__

    def test_owner_and_workflow_drift(self):
        pins = dict.fromkeys(WORKFLOWS, hashlib.sha256(b"reviewed").hexdigest())
        gh = GitHub("synthetic", pins, self.auth)
        with patch.object(gh, "request", side_effect=lambda *a: BytesIO(b"reviewed")):
            self.assertTrue(gh.trusted_workflows(REV, ENV))
            pins["prepare.yml"] = "f" * 64
            self.assertFalse(gh.trusted_workflows(REV, ENV))
        self.rows[""]["owner"] = dict(id=123, type="User")
        with self.assertRaises(ValueError):
            self.auth(REV, ENV)

    def test_ancestor_requires_a_verified_compare_and_pinned_files(self):
        pins = dict.fromkeys(WORKFLOWS, hashlib.sha256(b"reviewed").hexdigest())
        gh = GitHub("synthetic", pins, self.auth)
        head = "c" * 40
        row = dict(
            status="ahead",
            ahead_by=2,
            behind_by=0,
            base_commit=dict(sha=REV),
            merge_base_commit=dict(sha=REV),
            commits=[dict(sha="d" * 40), dict(sha=head)],
        )
        with (
            patch.object(gh, "get", return_value=row) as compare,
            patch.object(gh, "request", side_effect=lambda *a: BytesIO(b"reviewed")),
        ):
            self.assertFalse(gh.pinned_ancestor("../main", head))
            compare.assert_not_called()
            self.assertTrue(gh.pinned_ancestor(REV, head))
            compare.assert_called_once_with(f"compare/{REV}...{head}")
            for drift in (
                dict(status="diverged"),
                dict(commits=[]),
                dict(commits=[dict(sha=REV)]),
                dict(base_commit=dict(sha=head)),
                dict(merge_base_commit=dict(sha=head)),
                dict(behind_by=1),
                dict(ahead_by=0),
            ):
                compare.return_value = row | drift
                self.assertFalse(gh.pinned_ancestor(REV, head))
            compare.return_value = row
            pins["frontend-architecture.yml"] = "0" * 64
            self.assertFalse(gh.pinned_ancestor(REV, head))

    def test_merge_between_protection_reads_checks_both_tips(self):
        from dispatch import verified_tip

        pins = dict.fromkeys(WORKFLOWS, hashlib.sha256(b"reviewed").hexdigest())
        gh = GitHub("synthetic", pins, self.auth)
        tip = "c" * 40
        self.rows["branches/main"] = dict(commit=dict(sha=tip), protected=True)
        with (
            patch.object(
                gh,
                "main",
                side_effect=[
                    dict(sha=REV, protected=True),
                    dict(sha=tip, protected=True),
                ],
            ) as main,
            patch.object(gh, "pinned_ancestor", return_value=True) as ancestry,
            patch.object(gh, "request", side_effect=lambda *a: BytesIO(b"reviewed")),
        ):
            self.assertEqual(verified_tip(gh, ENV), tip)
            self.assertEqual(main.call_count, 2)
            ancestry.assert_called_once_with(REV, tip)
            main.reset_mock()
            main.side_effect = [dict(sha=REV, protected=True)]
            self.rows["branches/main"]["protected"] = False
            with self.assertRaises(ValueError):
                verified_tip(gh, ENV)
            main.assert_called_once()

    def test_additional_writer_or_bypass(self):
        writers = self.rows["collaborators?affiliation=all&per_page=100"]
        writers.append(writers[0] | dict(id=999))
        with self.assertRaises(ValueError):
            self.auth(REV, ENV)
        writers.pop()
        rules = self.rows["branches/main/protection"]
        rules["required_pull_request_reviews"]["bypass_pull_request_allowances"] = {
            "apps": [{}]
        }
        with self.assertRaises(ValueError):
            self.auth(REV, ENV)

    def test_failed_checks_and_incomplete_readback(self):
        rules = self.rows["branches/main/protection"]
        rules["required_status_checks"]["checks"].pop()
        with self.assertRaises(ValueError):
            self.auth(REV, ENV)
        auth = Authority("synthetic", True)
        response = BytesIO(b"[]")
        response.geturl = (
            lambda: "https://api.github.com/repos/Antarus66/TeaTaster/collaborators"
        )
        response.headers = {"Link": "next"}
        with (
            patch.object(auth.github, "request", return_value=response),
            self.assertRaises(ValueError),
        ):
            auth.read("collaborators")

    def test_versioned_parameter(self):
        ssm = Mock()
        prefix = f"arn:aws:ssm:{REGION}:{ACCOUNT}:parameter/teawheel/"
        arn = prefix + "sample"
        row = dict(ARN=arn, Version=2, Type="SecureString", Value="sample")
        ssm.get_parameter.return_value = {"Parameter": row}
        self.assertEqual(parameter(ssm, arn, 2, prefix), "sample")
        ssm.get_parameter.assert_called_once_with(Name=arn + ":2", WithDecryption=True)
        for key, value in (("Version", 1), ("Type", "String"), ("ARN", arn + "x")):
            ssm.get_parameter.return_value = {"Parameter": row | {key: value}}
            with self.assertRaises(ValueError):
                parameter(ssm, arn, 2, prefix)

    def test_race_and_failed_read(self):
        ledger = Ledger()
        client = Evidence(ledger.s3, ACCOUNT, "protected", "tea")
        store = Store(client, "protected", "tea")
        with self.assertRaises(KeyError):
            store.read("state")
        self.assertEqual(ledger.rows, {})
        etag = store.initialize()
        store.write("state", dict(mode="busy"), etag=etag)
        with self.assertRaises(ValueError):
            store.write("state", dict(mode="lost"), etag=etag)
        self.assertEqual(store.read("state")[0], dict(mode="busy"))
        self.assertEqual(
            ledger.s3.get_object.call_args.kwargs["ExpectedBucketOwner"], ACCOUNT
        )
        with self.assertRaises(ValueError):
            client.get_object(
                Bucket="other", Key="releases/tea/state.json", ChecksumMode="ENABLED"
            )


class SiteChecks(unittest.TestCase):
    def setUp(self):
        import json
        from provider.tea_host.site import Site
        from release import digest

        self.client = Mock()
        self.edge = Mock()
        self.aws = {
            "lambda": self.client,
            "cloudfront-keyvaluestore": self.edge,
            "lightsail": Mock(),
        }
        self.read = Mock(return_value="synthetic-marker")
        arn = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:"
        config = dict(
            host="tea.example.test",
            service="tea",
            region=REGION,
            credential_access_review="8" * 64,
        )
        self.profile = dict(
            controller=arn + "tea-prepare:3",
            service="tea",
            config=config,
            edge=f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/sample",
            jobs=job_targets(ENV),
            credential_version="v2",
        )
        self.site = Site(self.profile, self.aws.__getitem__, self.read)
        self.row = dict(
            revision=REV,
            service="tea",
            configuration=digest(config),
            credential_version="v2",
            reviewed=True,
            preview=False,
            charges_approved=True,
            expires=1100,
        )
        self.clock = patch("provider.tea_host.site.time.time", return_value=1000)
        self.clock.start()
        self.addCleanup(self.clock.stop)
        self.results = dict(reviewed=self.row, fenced=True)
        self.offset = 0
        self.version = "5"

        def invoke(**params):
            req = json.loads(params["Payload"])
            result = self.results.get(req["operation"], False)
            if req["operation"] == "drain" and req["args"][0] == "submit":
                result = "pending"
            data = dict(request=digest(req), observed=1000 + self.offset, result=result)
            return dict(
                StatusCode=200,
                ExecutedVersion=self.version,
                Payload=BytesIO(json.dumps(data).encode()),
            )

        self.client.invoke.side_effect = invoke
        self.edge.describe_key_value_store.return_value = {"ETag": "1"}
        self.gate("closed")

    def gate(self, mode):
        import json

        value = dict(
            version=1,
            host="tea.example.test",
            deployment="d" * 64,
            mode=mode,
            **({} if mode == "closed" else {"expires": 1050}),
        )
        self.edge.get_key.return_value = {"Value": json.dumps(value)}

    def test_expired_review_and_changed_credentials(self):
        for drift in (
            dict(expires=1000),
            dict(credential_version="old"),
            dict(charges_approved=False),
        ):
            self.results["reviewed"] = self.row | drift
            with self.assertRaises(ValueError):
                self.site.reviewed(REV)
        self.results["reviewed"] = self.row
        self.site.reviewed(REV)
        with self.assertRaises(ValueError):
            self.site.secrets()
        self.read.assert_not_called()

    def test_stale_provider_references_fail_before_reading_any_secret(self):
        from cloud import API_KEYS

        self.site.reviewed(REV)
        self.results["credentials"] = True
        refs = dict(
            origin="edge",
            api=dict.fromkeys(API_KEYS, "api"),
            journal=journal_inputs(),
        )
        self.profile["secrets"] = refs
        for key in ("GOOGLE_ID", "GOOGLE_SECRET", "FACEBOOK_ID", "FACEBOOK_SECRET"):
            refs["api"][key] = "disabled"
            with (
                self.subTest(key=key),
                self.assertRaisesRegex(ValueError, "Invalid secret recipients"),
            ):
                self.site.secrets()
            self.read.assert_not_called()
            del refs["api"][key]
        journal = refs["journal"]
        refs["journal"] = {"AWS_SESSION_TOKEN": "stale"}
        with self.assertRaisesRegex(ValueError, "Invalid secret recipients"):
            self.site.secrets()
        self.read.assert_not_called()
        refs["journal"] = journal
        self.read.side_effect = lambda ref: ref
        self.assertEqual(set(self.site.secrets()["api"]), set(API_KEYS))
        refs["journal"] = {
            k: v.replace(ACCOUNT, "111111111111") for k, v in journal.items()
        }
        with self.assertRaisesRegex(ValueError, "^TEA_JOURNAL_ROLE_ARN$"):
            self.site.secrets()

    def test_stale_job_or_wrong_version(self):
        self.site.reviewed(REV)
        for self.offset, self.version in [(-1, "5"), (1, "5"), (0, "6")]:
            with self.assertRaises(ValueError):
                self.site.allowances()
        self.offset, self.version = 0, "5"
        self.results["allowances"] = {"storage": {"limit": 10}}
        self.assertEqual(self.site.allowances(), self.results["allowances"])

    def test_gate_race_and_failed_setup(self):
        self.site.reviewed(REV)
        self.assertFalse(self.site.verify_backup({}))
        with self.assertRaises(ValueError):
            self.site.setup("provision", "image", "digest", "12")
        self.prepare_closed()
        with self.assertRaises(ValueError):
            self.site.setup("provision", "image", "digest", "12")
        self.assertFalse(self.site.verify_recovery({}))
        self.gate("open")
        with self.assertRaises(ValueError):
            self.site.setup("migrate", "image", "digest", "12")
        self.edge.describe_key_value_store.side_effect = [{"ETag": "1"}, {"ETag": "2"}]
        with self.assertRaises(ValueError):
            self.site.gate()
        self.edge.put_key.assert_not_called()

    def test_monitor_requires_exact_database_and_separate_result(self):
        database = "f" * 64
        self.site.manifest = self.row | dict(database=database)
        for result in (True, "pending", {"monitor": "e" * 64}):
            self.results["recovery"] = result
            self.assertFalse(self.site.recovery_monitor_ready(database))
        self.results["recovery"] = {"monitor": database}
        self.assertTrue(self.site.recovery_monitor_ready(database))
        with self.assertRaises(ValueError):
            self.site.recovery_monitor_ready("a" * 64)

    def test_refuse_newer_edge_before_initial_close(self):
        self.gate("open")
        checked = self.site.gate()
        self.edge.describe_key_value_store.return_value = {"ETag": "2"}
        with self.assertRaises(ValueError):
            self.site.close_and_drain("tea", expected_gate=checked)
        self.edge.put_key.assert_not_called()

    def prepare_closed(self):
        self.results.update(drain=True, private_start=True)
        host = self.profile["config"]["host"]
        candidate = "a" * 64
        self.profile["config"]["deployment"] = candidate
        self.site.manifest = self.row | dict(
            deployment=candidate, host=host, database="f" * 64
        )
        self.site.bind_decision(dict(revision=REV, action="prepare", run="12"))
        self.start = self.aws["lightsail"].create_container_service_deployment
        self.start.return_value = {"containerService": {"containerServiceName": "tea"}}
        with patch("provider.tea_host.site.time.sleep"):
            self.assertTrue(self.site.close_and_drain("tea"))
        env = dict(PUBLIC_HOST=host, TEA_DEPLOYMENT=candidate)
        return dict(serviceName="tea", containers=dict(gateway=dict(environment=env)))

    def set_remaining(self, remaining):
        self.left = remaining

        def check(seconds=0):
            if self.left <= seconds:
                raise TimeoutError
            return self.left

        self.site.set_deadline(check)

    def test_deadline_applies_to_each_provider_request_and_secret_read(self):
        from cloud import API_KEYS

        self.set_remaining(23)
        with self.assertRaises(TimeoutError):
            self.site.reviewed(REV)
        self.client.invoke.assert_not_called()
        with self.assertRaises(ValueError):
            self.site.set_deadline(lambda seconds: 900)
        self.left = 90
        self.site.reviewed(REV)
        self.results["credentials"] = True
        self.profile["secrets"] = dict(
            origin="edge", api=dict.fromkeys(API_KEYS, "api"), journal=journal_inputs()
        )

        def take_time(ref):
            self.left = 22
            return ref

        self.read.side_effect = take_time
        with self.assertRaises(TimeoutError):
            self.site.secrets()
        self.read.assert_called_once_with("edge")

    def test_no_submission_or_gate_change_without_a_full_operation_window(self):
        desired = self.prepare_closed()
        self.set_remaining(180)
        self.client.invoke.reset_mock()
        for operation, args in (
            (self.site.backup, ("12",)),
            (self.site.verify_empty, ("f" * 64,)),
            (self.site.setup, ("provision", "image", "digest", "12")),
            (self.site.setup, ("migrate", "image", "digest", "12")),
            (self.site.start_private, (desired,)),
        ):
            with (
                self.subTest(operation=operation, args=args),
                self.assertRaises(TimeoutError),
            ):
                operation(*args)
        self.assertFalse(self.site._pending)
        for call in self.client.invoke.call_args_list:
            self.assertEqual(json.loads(call.kwargs["Payload"])["operation"], "fenced")
        self.edge.put_key.assert_not_called()
        self.start.assert_not_called()

    def test_start_rechecks_the_deadline_after_the_closed_gate_changes(self):
        desired = self.prepare_closed()
        self.set_remaining(181)

        def update(**params):
            self.left = 179
            self.edge.get_key.return_value = {"Value": params["Value"]}
            self.edge.describe_key_value_store.return_value = {"ETag": "2"}
            return {"ETag": "2"}

        self.edge.put_key.side_effect = update
        with self.assertRaises(TimeoutError):
            self.site.start_private(desired)
        self.edge.put_key.assert_called_once()
        self.start.assert_not_called()

    def test_poll_requires_time_for_next_request_and_keeps_uncertain_lock(self):
        self.prepare_closed()
        self.set_remaining(181)
        invoke = self.client.invoke.side_effect

        def submit(**params):
            request = json.loads(params["Payload"])
            if request["operation"] == "backup":
                self.assertEqual(request["args"][0], "submit")
                self.results["backup"] = "pending"
                self.left = 25
            return invoke(**params)

        self.client.invoke.side_effect = submit
        with patch("provider.tea_host.site.time.sleep") as wait:
            with self.assertRaises(TimeoutError):
                self.site.backup("12")
        wait.assert_not_called()
        self.assertTrue(self.site._pending)
        self.left = 90  # The controller makes its cleanup reserve available.
        self.assertFalse(self.site.close_and_drain("tea"))

    def test_cleanup_reserve_still_allows_emergency_close_and_drain(self):
        self.prepare_closed()
        self.gate("opening")
        self.set_remaining(0)
        with self.assertRaises(TimeoutError):
            self.site.gate()

        self.edge.get_key.reset_mock()

        def close(**params):
            self.edge.get_key.assert_called_once()
            self.assertEqual(json.loads(params["Value"])["mode"], "closed")
            self.gate("closed")
            self.edge.describe_key_value_store.return_value = {"ETag": "2"}
            return {"ETag": "2"}

        self.left = 90
        self.edge.put_key.side_effect = close
        with patch("provider.tea_host.site.time.sleep"):
            self.assertTrue(self.site.close_and_drain("tea"))
        self.edge.put_key.assert_called_once()

    def test_worker_inherits_the_shrinking_controller_deadline(self):
        self.profile["worker"] = {}
        self.set_remaining(60)
        worker = self.site.worker
        self.assertEqual(worker.remaining(), 60)
        self.left = 12.5
        self.assertEqual(worker.remaining(), 12.5)
        with self.assertRaises(TimeoutError):
            worker.read("ticket")
        self.read.assert_not_called()
        self.left = 0
        with self.assertRaises(TimeoutError):
            worker.remaining()

    def test_changed_gate_blocks_backup_and_setup_before_mutation(self):
        self.prepare_closed()
        for change in (0, 4):
            for operation, args in [
                (self.site.backup, ("12",)),
                (self.site.setup, ("migrate", "image", "digest", "12")),
            ]:
                self.client.invoke.reset_mock()
                self.edge.describe_key_value_store.side_effect = [
                    {"ETag": "1"}
                ] * change + [{"ETag": "2"}] * 2
                with self.assertRaises(ValueError):
                    operation(*args)
                self.assertEqual(
                    [
                        json.loads(call.kwargs["Payload"])["operation"]
                        for call in self.client.invoke.call_args_list
                    ],
                    ["fenced"] if change else [],
                )

    def test_slow_worker_uses_fewer_gate_reads_without_resubmitting(self):
        self.prepare_closed()
        self.results["backup"] = "pending"
        delays = []

        def wait(seconds):
            delays.append(seconds)
            if len(delays) == 5:
                self.results["backup"] = True

        with patch("provider.tea_host.site.time.sleep", side_effect=wait):
            self.assertTrue(self.site.backup("12"))
        self.assertEqual(delays, [3, 6, 12, 12, 12])
        requests = [
            json.loads(c.kwargs["Payload"]) for c in self.client.invoke.call_args_list
        ]
        self.assertEqual(
            [r["args"][0] for r in requests if r["operation"] == "backup"],
            ["submit"] + ["poll"] * 5,
        )

    def test_maintenance_submits_once_and_checks_gate_before_poll(self):
        self.prepare_closed()
        self.results["migrate"] = "pending"
        with patch(
            "provider.tea_host.site.time.sleep",
            side_effect=lambda t: self.results.update(migrate=True),
        ):
            self.assertTrue(self.site.setup("migrate", "image", "digest", "12"))
        requests = [
            json.loads(c.kwargs["Payload"]) for c in self.client.invoke.call_args_list
        ]
        self.assertEqual(
            [r["args"][:2] for r in requests if r["operation"] == "migrate"],
            [["submit", "12"], ["poll", "12"]],
        )
        challenges = {
            r["args"][4] for r in requests if r["operation"] in ("drain", "migrate")
        }
        self.assertEqual(challenges, {self.site._challenge})
        self.results["backup"] = "pending"
        with (
            patch(
                "provider.tea_host.site.time.sleep",
                side_effect=lambda t: self.gate("open"),
            ),
            self.assertRaises(ValueError),
        ):
            self.site.backup("12")
        with self.assertRaises(ValueError):
            self.site.backup("13")
        with self.assertRaises(ValueError):
            self.site.bind_decision(dict(revision=REV, action="prepare", run="13"))

    def test_uncertain_submission_cannot_release_the_lock_or_start_more_work(self):
        self.prepare_closed()
        self.results["backup"] = "pending"
        with (
            patch("provider.tea_host.site.time.monotonic", side_effect=[0, 181]),
            self.assertRaises(ValueError),
        ):
            self.site.backup("12")
        self.client.invoke.reset_mock()
        self.assertFalse(self.site.close_and_drain("tea"))
        with self.assertRaises(ValueError):
            self.site.setup("migrate", "image", "digest", "12")
        self.client.invoke.assert_not_called()

    def test_repeat_drain_uses_a_fresh_challenge(self):
        self.prepare_closed()
        with patch("provider.tea_host.site.time.sleep"):
            self.assertTrue(self.site.close_and_drain("tea"))
        calls = [
            json.loads(c.kwargs["Payload"]) for c in self.client.invoke.call_args_list
        ]
        args = [c["args"] for c in calls if c["operation"] == "drain"]
        self.assertEqual([a[0] for a in args], ["submit", "poll"] * 2)
        self.assertEqual(args[0][1:], args[1][1:])
        self.assertNotEqual(args[0][4], args[2][4])

    def test_prepare_binds_closed_deployment_before_start_and_consumes_drain(self):
        desired = self.prepare_closed()

        def change(**args):
            self.start.assert_not_called()
            self.assertEqual(args["IfMatch"], "1")
            self.assertEqual(args["Key"], "admission")
            self.assertEqual(args["KvsARN"], self.profile["edge"])
            self.assertEqual(
                json.loads(args["Value"]),
                dict(
                    version=1,
                    host="tea.example.test",
                    deployment="a" * 64,
                    mode="closed",
                ),
            )
            self.edge.get_key.return_value = {"Value": args["Value"]}
            self.edge.describe_key_value_store.return_value = {"ETag": "2"}
            return {"ETag": "2"}

        self.edge.put_key.side_effect = change
        self.results["private_start"] = "pending"
        with patch(
            "provider.tea_host.site.time.sleep",
            side_effect=lambda seconds: self.results.update(private_start=True),
        ) as sleep:
            self.assertTrue(self.site.start_private(desired))
            sleep.assert_called_once_with(5)
        with self.assertRaises(ValueError):
            self.site.start_private(desired)
        self.start.assert_called_once_with(**desired)
        self.edge.put_key.assert_called_once()

    def test_wait_for_independent_proof_under_one_closed_gate(self):
        desired = self.prepare_closed()
        self.site.manifest["deployment"] = self.profile["config"][
            "deployment"
        ] = desired["containers"]["gateway"]["environment"]["TEA_DEPLOYMENT"] = "d" * 64
        self.assertTrue(self.site.start_private(desired))
        self.results["ready"] = "pending"
        with patch(
            "provider.tea_host.site.time.sleep",
            side_effect=lambda t: self.results.update(ready=True),
        ) as delay:
            self.assertTrue(self.site.private_readiness({}))
            delay.assert_called_once_with(3)
        self.results["observe"] = "pending"
        with (
            patch(
                "provider.tea_host.site.time.sleep",
                side_effect=lambda t: self.gate("test"),
            ),
            self.assertRaises(ValueError),
        ):
            self.site.observe("policy", self.site.manifest, 1)
        self.gate("closed")
        with (
            patch(
                "provider.tea_host.site.time.monotonic",
                return_value=self.site._inspection_deadline,
            ),
            self.assertRaises(ValueError),
        ):
            self.site.private_readiness({})
        self.start.assert_called_once_with(**desired)

    def test_private_activation_never_retries_the_write_on_timeout(self):
        desired = self.prepare_closed()
        self.site.manifest["deployment"] = "d" * 64
        self.profile["config"]["deployment"] = "d" * 64
        desired["containers"]["gateway"]["environment"]["TEA_DEPLOYMENT"] = "d" * 64
        self.results["private_start"] = "pending"
        with (
            patch("provider.tea_host.site.time.sleep"),
            patch("provider.tea_host.site.time.monotonic", side_effect=[0, 5, 181]),
            self.assertRaisesRegex(ValueError, "timed out"),
        ):
            self.site.start_private(desired)
        self.start.assert_called_once_with(**desired)
        self.edge.put_key.assert_not_called()

    def test_prepare_rejects_changed_gate_or_gateway_before_write(self):
        desired = self.prepare_closed()
        env = desired["containers"]["gateway"]["environment"]
        with patch.dict(env, TEA_DEPLOYMENT="b" * 64), self.assertRaises(ValueError):
            self.site.start_private(desired)
        self.edge.describe_key_value_store.return_value = {"ETag": "changed"}
        with self.assertRaises(ValueError):
            self.site.start_private(desired)
        self.edge.put_key.assert_not_called()
        self.start.assert_not_called()

    def test_unconfirmed_closed_write_cannot_start_service(self):
        desired = self.prepare_closed()
        self.edge.put_key.return_value = {"ETag": "2"}
        with self.assertRaises(ValueError):
            self.site.start_private(desired)
        self.start.assert_not_called()

    def test_no_drain_receipt_from_a_changed_or_malformed_closed_gate(self):
        self.results.update(drain=True)
        self.gate("test")
        raw = json.loads(self.edge.get_key.return_value["Value"])
        for drift in (
            dict(mode="closed"),
            dict(mode="closed", version=True),
            dict(mode="closed", deployment="unbound"),
        ):
            self.edge.get_key.return_value = {"Value": json.dumps(raw | drift)}
            with self.assertRaises(ValueError):
                self.site.close_and_drain("tea")
        self.edge.put_key.assert_not_called()
        self.client.invoke.assert_not_called()

    def test_validate_all_targets_before_connecting(self):
        from provider.tea_host.site import Site

        clients = Mock()
        for role, foreign in (("tea-prepare", "smoke"), ("tea-admission", "migrate")):
            profile = self.profile | {"controller": FUNCTION + role + ":3"}
            jobs = job_targets(role)
            for name in jobs:
                incomplete = jobs.copy()
                del incomplete[name]
                with (
                    self.subTest(role=role, missing=name),
                    self.assertRaises(ValueError),
                ):
                    Site(profile | {"jobs": incomplete}, clients, self.read)
            for invalid in (
                None,
                list(jobs),
                jobs | {foreign: jobs["reviewed"]},
                jobs | {"unexpected": jobs["reviewed"]},
            ):
                with (
                    self.subTest(role=role, invalid=invalid),
                    self.assertRaises(ValueError),
                ):
                    Site(profile | {"jobs": invalid}, clients, self.read)
            target = jobs["recovery"]
            for arn in (
                None,
                target.replace(REGION, "eu-west-1"),
                target.replace(ACCOUNT, "012345678901"),
                target.replace("tea-job-", "tea-"),
                jobs["alert"],
                job_targets("tea-prepare" if role == "tea-admission" else "tea-admission")["recovery"],
                target.removesuffix(":5"),
                target.replace(":5", ":$LATEST"),
                target.replace(":5", ":0"),
            ):
                with self.subTest(role=role, arn=arn), self.assertRaises(ValueError):
                    Site(
                        profile | {"jobs": jobs | {"recovery": arn}}, clients, self.read
                    )
        clients.assert_not_called()
        self.read.assert_not_called()

    def test_selected_targets_cannot_change_after_validation(self):
        self.site.reviewed(REV)
        original = self.profile["jobs"]["allowances"]
        self.profile["jobs"]["allowances"] = FUNCTION + "tea-job-other:5"
        self.site.allowances()
        self.assertEqual(self.client.invoke.call_args.kwargs["FunctionName"], original)

    def test_admission_and_smoke(self):
        from provider.tea_host.site import Site

        with self.assertRaises(ValueError):
            self.site.smoke("key")
        self.profile.update(
            controller=FUNCTION + "tea-admission:3", jobs=job_targets("tea-admission")
        )
        self.site = Site(self.profile, self.aws.__getitem__, self.read)
        with self.assertRaises(ValueError):
            self.site.start_private({"serviceName": "tea"})
        self.aws["lightsail"].create_container_service_deployment.assert_not_called()
        self.assertFalse(self.site.authority_current({}, {}))
        self.site.reviewed(REV)
        self.gate("opening")
        self.assertFalse(self.site.smoke("key"))
        self.results["smoke"] = True
        self.assertTrue(self.site.smoke("key"))


class TransferChecks(unittest.TestCase):
    def setUp(self):
        from provider.tea_host.worker import Worker

        self.ticket = "a" * 64
        self.worker = Worker("tea", {}, None)
        self.image = "sha256:" + "b" * 64

    def test_wire_and_cleanup(self):
        import socket
        from concurrent.futures import ThreadPoolExecutor
        from pathlib import Path
        from tempfile import TemporaryDirectory
        from provider.receiver import receive

        left, right = socket.socketpair()
        self.worker.session = left
        self.addCleanup(left.close)
        destroy = Mock()
        with (
            patch("provider.receiver.ImageWorker") as worker,
            ThreadPoolExecutor(1) as pool,
            TemporaryDirectory() as folder,
        ):
            task = pool.submit(receive, right, "tea", self.ticket, destroy)
            left.sendall(self.ticket.encode())
            try:
                for name in ("api", "gateway", "web"):
                    path = Path(folder) / (name + ".tar")
                    path.write_bytes(b"fixture")
                    self.assertEqual(
                        self.worker.load_verified(path, self.image),
                        ("linux", "amd64", self.image),
                    )
                for name in ("api", "gateway", "web"):
                    self.worker.push("tea", name, self.image)
            finally:
                left.close()
            task.result(timeout=3)
            self.assertEqual(worker.return_value.load_verified.call_count, 3)
            self.assertEqual(worker.return_value.push.call_count, 3)
            destroy.assert_called_once_with()
            self.assertTrue(self.worker.closed)
            self.assertFalse(
                worker.return_value.load_verified.call_args.args[0].exists()
            )

    def test_bad_checksum_or_timeout(self):
        import json
        from provider.receiver import receive

        row = dict(
            operation="load",
            service="tea",
            name="api",
            image=self.image,
            size=4,
            checksum="f" * 64,
        )
        session = Mock()
        session.makefile.return_value = BytesIO(
            self.ticket.encode() + json.dumps(row).encode() + b"\ntest"
        )
        destroy = Mock()
        with (
            patch("provider.receiver.ImageWorker") as worker,
            self.assertRaises(ValueError),
        ):
            receive(session, "tea", self.ticket, destroy)
        worker.return_value.load_verified.assert_not_called()
        destroy.assert_called_once_with()
        self.worker.session = Mock()
        self.worker.deadline = 0
        self.worker.loaded = dict.fromkeys(("api", "gateway", "web"), self.image)
        with self.assertRaises(TimeoutError):
            self.worker.push("tea", "api", self.image)
        self.worker.session.close.assert_called_once_with()

    def test_worker_uses_the_shorter_socket_timeout_and_closes_on_expiry(self):
        self.worker.session = Mock()
        self.worker.check = Mock(side_effect=[8.5, 2.5, TimeoutError])
        self.worker.session.recv.return_value = b"partial"
        self.worker.loaded = dict.fromkeys(("api", "gateway", "web"), self.image)
        with self.assertRaises(TimeoutError):
            self.worker.push("tea", "api", self.image)
        connection = self.worker.session
        self.assertEqual(
            [call.args[0] for call in connection.settimeout.call_args_list], [8.5, 2.5]
        )
        connection.sendall.assert_called_once()
        connection.recv.assert_called_once()
        connection.close.assert_called_once_with()
        self.assertFalse(self.worker.pushed)

    def test_separate_reproducible_packages(self):
        from zipfile import ZipFile
        from provider.package import LAYER, WORKER, build
        from preflight import package

        layer, proof = build(ROOT, LAYER)
        self.assertEqual((layer, proof), build(ROOT, LAYER))
        self.assertEqual(set(ZipFile(BytesIO(layer)).namelist()), set(LAYER))
        bundle = package(ROOT)
        self.assertFalse(
            any("tea_host" in p for p in ZipFile(BytesIO(bundle)).namelist())
        )
        for data in (bundle, layer):
            with ZipFile(BytesIO(data)) as archive:
                for path in archive.namelist():
                    self.assertNotIn(b"push-container-image", archive.read(path))
                    self.assertNotIn(b"import image_worker", archive.read(path))
        worker, _ = build(ROOT, WORKER)
        self.assertIn(
            b"push-container-image", ZipFile(BytesIO(worker)).read("image_worker.py")
        )

    def test_isolated_layer_rollback(self):
        import subprocess
        import tempfile
        from pathlib import Path
        from zipfile import ZipFile
        from provider.package import LAYER, build
        from preflight import package

        layer, proof = build(ROOT, LAYER)
        controller = package(ROOT)
        check = """
import sys
sys.path[:0]=[".", "python"]
from deployment.release_runtime import handler
from tea_host import bindings
from tea_host.site import Site
from tea_host.worker import Worker
assert callable(bindings)
assert not handler({},None)["verified"]
assert "image_worker" not in sys.modules
"""
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            with ZipFile(BytesIO(controller)) as archive:
                archive.extractall(root)
            previous = root / "approved.zip"
            previous.write_bytes(layer)

            def install(data):
                if hashlib.sha256(data).hexdigest() != proof["sha256"]:
                    raise ValueError("Unreviewed layer")
                with ZipFile(BytesIO(data)) as archive:
                    archive.extractall(root)
                subprocess.run(
                    [sys.executable, "-I", "-B", "-S", "-c", check],
                    check=True,
                    cwd=root,
                    env={},
                )

            install(layer)
            with self.assertRaises(ValueError):
                install(layer + b"unreviewed")
            module = root / "python/tea_host/site.py"
            module.unlink()
            install(previous.read_bytes())
            self.assertEqual(
                hashlib.sha256(module.read_bytes()).hexdigest(),
                proof["sources"]["deployment/provider/tea_host/site.py"],
            )

    def test_unqualified_binding_rejected_before_provider_access(self):
        from types import SimpleNamespace
        from release_runtime import invoke

        arn = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:tea-prepare"
        for target in (arn, arn + ":$LATEST", arn + ":other", arn + ":5"):
            bindings = Mock()
            with self.assertRaises(ValueError):
                invoke(
                    {},
                    SimpleNamespace(invoked_function_arn=target),
                    bindings,
                    dict(TEA_ENVIRONMENT=ENV, TEA_CONTROLLER_VERSION_ARN=arn + ":4"),
                )
            self.assertEqual(bindings.mock_calls, [])


class FactoryChecks(unittest.TestCase):
    def setUp(self):
        import json
        from types import SimpleNamespace

        arn = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:tea-prepare:3"
        prefix = f"arn:aws:ssm:{REGION}:{ACCOUNT}:parameter/teawheel/"
        env = dict(
            TEA_CONTROLLER_VERSION_ARN=arn,
            TEA_ENVIRONMENT=ENV,
            AWS_LAMBDA_FUNCTION_VERSION="3",
            AWS_REGION=REGION,
            TEA_SERVICE="tea",
            TEA_PROFILE_ARN=prefix + "profile",
            TEA_PROFILE_VERSION="1",
            TEA_RELEASE_BUCKET="tea-evidence",
        )
        profile = dict(
            controller=arn,
            service="tea",
            bucket="tea-evidence",
            reviewers_unavailable=True,
            edge=f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/sample",
            github=dict(arn=prefix + "read", version=2),
            jobs=job_targets(ENV),
        )
        ssm = Mock()

        def parameter_value(Name, WithDecryption):
            self.assertTrue(WithDecryption)
            value = {
                prefix + "profile:1": json.dumps(profile),
                prefix + "read:2": "synthetic",
            }[Name]
            name, version = Name.rsplit(":", 1)
            return dict(
                Parameter=dict(
                    ARN=name, Version=int(version), Type="SecureString", Value=value
                )
            )

        ssm.get_parameter.side_effect = parameter_value
        sdk = Mock()
        sdk.client.side_effect = lambda name, **kwargs: ssm if name == "ssm" else Mock()
        modules = {"boto3": sdk, "botocore.config": SimpleNamespace(Config=Mock())}
        self.enterContext(patch.dict(sys.modules, modules))
        self.enterContext(patch.dict("os.environ", env, clear=True))
        self.profile, self.ssm, self.sdk = profile, ssm, sdk
        self.profile_name = prefix + "profile:1"

    def test_scoped_profile_and_early_version_failure(self):
        from provider.tea_host import bindings

        bound = bindings()
        self.assertEqual(bound.github_token(), "synthetic")
        self.assertEqual(bound.storage.account, ACCOUNT)
        self.assertIsInstance(bound.protections, Authority)
        self.assertTrue(bound.site.prepare)
        self.profile["bucket"] = "wrong"
        with self.assertRaises(ValueError):
            bindings()
        with (
            patch.dict("os.environ", AWS_LAMBDA_FUNCTION_VERSION="4"),
            self.assertRaises(ValueError),
        ):
            bindings()
        self.assertEqual(self.ssm.get_parameter.call_count, 3)

    def test_missing_late_job_blocks_token_read_and_service_access(self):
        from provider.tea_host import bindings

        for role, missing in (
            ("tea-prepare", "private_start"),
            ("tea-admission", "smoke"),
        ):
            arn = FUNCTION + role + ":3"
            self.profile.update(controller=arn, jobs=job_targets(role))
            del self.profile["jobs"][missing]
            self.ssm.get_parameter.reset_mock()
            self.sdk.reset_mock()
            with (
                self.subTest(role=role),
                patch.dict(
                    "os.environ", TEA_ENVIRONMENT=role, TEA_CONTROLLER_VERSION_ARN=arn
                ),
                self.assertRaises(ValueError),
            ):
                bindings()
            self.ssm.get_parameter.assert_called_once_with(
                Name=self.profile_name, WithDecryption=True
            )
            self.assertEqual(
                [call.args[0] for call in self.sdk.client.call_args_list], ["ssm"]
            )
