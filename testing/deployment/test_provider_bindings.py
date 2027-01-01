"""Cross-check provider targets without credentials or network calls."""

import hashlib
import json
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import authority
import evidence_policy
import recovery_setup
import release_runtime
from github_reader import protected
from release_store import Store

ACCOUNT = "123456789012"
REGION = "eu-central-1"
PREFIX = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:"
TARGETS = {
    "tea-prepare": PREFIX + "tea-prepare:3",
    "tea-admission": PREFIX + "tea-admission:7",
}
REVISION = "a" * 40


def recovery():
    return recovery_setup.render(
        "example-tea-backups",
        "example-tea-journal",
        f"arn:aws:ssm:{REGION}:{ACCOUNT}:parameter/backup",
        f"arn:aws:sns:{REGION}:{ACCOUNT}:alerts",
        "a" * 64,
    )


class ProviderBindings(unittest.TestCase):
    def test_workflow_targets(self):
        roles = authority.render(*TARGETS.values())
        roles.update(recovery())
        roles.pop("monitor")
        callers = {
            "tea-prepare": "prepare",
            "tea-admission": "deploy",
            "tea-backup": "recovery",
            "tea-drill": "recovery",
        }
        self.assertEqual(roles.keys(), callers.keys())
        for env, caller in callers.items():
            with self.subTest(env=env):
                workflow = "release" if env in TARGETS else "recovery"
                directory = ROOT / ".github/workflows"
                text = (directory / f"{caller}.yml").read_text()
                path = f".github/workflows/protected-{workflow}.yml"
                self.assertIn(f"uses: ./{path}", text)
                self.assertIn(env, (ROOT / path).read_text())
                (trust,) = roles[env]["trust"]["Statement"]
                self.assertEqual(trust["Effect"], "Allow")
                claims = trust["Condition"]["StringEquals"]
                prefix = "token.actions.githubusercontent.com:"
                repo = "Antarus66/TeaTaster"
                self.assertEqual(
                    claims[prefix + "sub"], f"repo:{repo}:environment:{env}"
                )
                self.assertEqual(claims[prefix + "environment"], env)
                names = claims[prefix + "workflow"]
                if env == "tea-prepare":
                    self.assertEqual(names, ["Prepare release", "Deploy production"])
                    self.assertIn(
                        f"name: {names[1]}\n", (directory / "deploy.yml").read_text()
                    )
                    names = names[0]
                self.assertIn(f"name: {names}\n", text)
                self.assertEqual(
                    claims[prefix + "job_workflow_ref"],
                    f"{repo}/{path}@refs/heads/main",
                )
                if env in TARGETS:
                    self.assertEqual(
                        roles[env]["permissions"]["Statement"],
                        [
                            dict(
                                Effect="Allow",
                                Action="lambda:InvokeFunction",
                                Resource=TARGETS[env],
                            )
                        ],
                    )

    def test_reviewed_policy_snapshots(self):
        # Pin every condition, resource and deny, including the monitor role.
        policies = evidence_policy.render("example-tea-evidence", "tea")
        policies.update(recovery())
        role = policies["monitor"]["Resources"]["MonitorRole"]
        policies["monitor"] = role["Properties"]
        expected = {
            "coordinate-initialize": "449bf127de861186fc857321f7157498aa435aac32e9073485d04740ce91da6e",
            "coordinate-release": "7779bcb0ba346482e014e85a1c384a0cc24c09025075b289320974555bbc3577",
            "coordinate-backup": "4ee43d88235babfaef0a1c68320debfd05db159e495b02103ec67436584f4a1d",
            "coordinate-drill": "e24a9dfc4d7ebe8862050f4f7d513abd7d34a10e03a85c3a6a4ca1943c77e4f7",
            "initialize": "38c01ac51454eedde90d4cdf021f9d1c2148157b30638af3776499d0dd7670be",
            "prepare": "915a2a222fb1c8b19aa5520c47a6aef63dac4eeb5aa61919e3b2f463880a69fc",
            "admission": "4371f3f4ffc6c26778597207590ff21c1eb2362920a729993d84a848c3e9e496",
            "submitted": "5f85c866ef95e09ec15165403b22b77e31006db41296113f0525644e5d20c02f",
            "verified": "92c40f1564d0a4b2c650a7a364e6f46cc1b127593a5fcdd7cc0ae61d3d04dfc5",
            "bursts": "0d3bb3c412f32f7402026a1f3dbd5eab8c4adf8f86b3a140f6869d656fa348e6",
            "observations": "b7165820afd3fbb9d8bc27e292122829407a74db83e38ffd7e277704af17b390",
            "tea-backup": "40c790eb2397c20234792ad42bb20848561b8e26a101eba1955e9c1f5fddd170",
            "tea-drill": "53b9bf671a9f7d8b9e495b7a0d2f874e8a1c7fa07529b268e1daebb6b37edccc",
            "monitor": "b921830f9b5de78b59faf137af90988b748da4ddeba15cf0fcc0346ee6edffde",
        }
        self.assertEqual(policies.keys(), expected.keys())
        for name, policy in policies.items():
            with self.subTest(name=name):
                raw = json.dumps(policy, sort_keys=True).encode()
                self.assertEqual(hashlib.sha256(raw).hexdigest(), expected[name])

    def test_wrong_version_and_extra_input_stop_before_credentials(self):
        env = "tea-prepare"
        settings = dict(TEA_ENVIRONMENT=env, TEA_CONTROLLER_VERSION_ARN=TARGETS[env])
        event = dict(
            owner="7629380",
            action="prepare",
            run="7",
            candidate="",
            revision=REVISION,
            ci="6",
        )
        bindings = Mock()
        for arn, payload in [
            (PREFIX + "tea-prepare:2", event),
            (TARGETS["tea-admission"], event),
            (TARGETS[env], event | {"verified": True}),
        ]:
            with self.assertRaises(ValueError):
                context = SimpleNamespace(
                    invoked_function_arn=arn,
                    get_remaining_time_in_millis=lambda: 900000,
                )
                release_runtime.invoke(payload, context, bindings, settings)
        self.assertEqual(bindings.mock_calls, [])

    def test_stale_protection(self):
        env = "tea-admission"
        row = dict(
            environment=env,
            revision=REVISION,
            default_branch="main",
            branches=["main"],
            required_ci="Tea Taster CI",
            complete=True,
            bypass=False,
            writers=["7629380"],
            reviewers_available=False,
            protected_workflows=True,
        )
        self.assertTrue(protected(row, REVISION, env))
        for drift in [
            dict(revision="b" * 40),
            dict(writers=["7629380", "9"]),
            dict(bypass=True),
            dict(complete=False),
        ]:
            self.assertFalse(protected(row | drift, REVISION, env))

    def test_initialize_once_and_never_on_read_failure(self):
        s3 = Mock()
        with patch("release_store.storage"):
            store = Store(s3, "example-tea-evidence", "tea")
        s3.get_object.side_effect = PermissionError
        with self.assertRaises(PermissionError):
            store.read("state")
        s3.put_object.assert_not_called()
        seen = set()

        def create(**params):
            self.assertEqual(params["IfNoneMatch"], "*")
            key = params["Key"]
            if key in seen:
                raise FileExistsError
            seen.add(key)
            return dict(
                ETag="1",
                VersionId="v1",
                ServerSideEncryption="AES256",
                ChecksumSHA256=params["ChecksumSHA256"],
            )

        s3.put_object.side_effect = create
        self.assertEqual(store.initialize(), "1")
        with self.assertRaises(FileExistsError):
            store.initialize()

    def test_handler_binds_only_reviewed_clients_and_redacts_provider_failure(self):
        for env, arn in TARGETS.items():
            preparing = env == "tea-prepare"
            event = dict(
                owner="7629380",
                action="prepare" if preparing else "publish",
                run="77",
                candidate="" if preparing else "f" * 64,
                revision=REVISION,
                ci={},
            )
            settings = dict(
                TEA_ENVIRONMENT=env,
                TEA_CONTROLLER_VERSION_ARN=arn,
                TEA_SERVICE="tea",
                TEA_RELEASE_BUCKET="example-tea-evidence",
                TEA_WORKFLOW_PINS="{}",
                TEA_REVISION=REVISION,
                TEA_CI_SHA256=release_runtime.digest(event["ci"]),
                TEA_BINDING_EXPIRES="4102444800",
            )
            layer = Mock()
            bound = layer.bindings.return_value
            bound.github_token.return_value = "synthetic-marker"
            s3 = bound.storage
            bound.coordination_client = s3
            s3.get_bucket_versioning.return_value = {"Status": "Enabled"}
            s3.get_public_access_block.return_value = {
                "PublicAccessBlockConfiguration": dict(
                    BlockPublicAcls=True,
                    IgnorePublicAcls=True,
                    BlockPublicPolicy=True,
                    RestrictPublicBuckets=True,
                )
            }
            context = SimpleNamespace(
                invoked_function_arn=arn, get_remaining_time_in_millis=lambda: 900000
            )
            with (
                self.subTest(env=env),
                patch.dict(sys.modules, tea_host=layer),
                patch.dict("os.environ", settings, clear=True),
                patch(
                    "release_runtime.launch", return_value={"verified": False}
                ) as launch,
            ):
                result = release_runtime.handler(event, context)
                self.assertTrue(result["run_url"].endswith("/runs/77"))
                self.assertIs(
                    launch.call_args.kwargs["milliseconds"],
                    context.get_remaining_time_in_millis,
                )
                intent, environment, reader, store, site, coordination = (
                    launch.call_args.args
                )
                self.assertEqual(coordination.owner, {"ExpectedBucketOwner": ACCOUNT})
                self.assertEqual(coordination.target, store.target)
                self.assertEqual(coordination.bucket, store.bucket)
                self.assertEqual((intent, environment), (event, env))
                self.assertIs(site, bound.site)
                self.assertIs(store.client, s3)
                self.assertEqual(store.bucket, settings["TEA_RELEASE_BUCKET"])
                self.assertIs(reader.protections, bound.protections)
                self.assertEqual(reader.token, "synthetic-marker")
                launch.side_effect = RuntimeError(reader.token)
                failed = release_runtime.handler(event, context)
                self.assertIs(failed["verified"], False)
                self.assertNotIn(reader.token, json.dumps(failed))
                self.assertEqual(launch.call_count, 2)
                s3.put_object.assert_not_called()
