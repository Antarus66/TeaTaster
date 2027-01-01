"""Synthetic disposable setup host. Never contact a provider or the local daemon."""

from contextlib import redirect_stderr, redirect_stdout
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider import setup_worker as worker

ACCOUNT = "123456789012"
HOST = "ep-test-123.eu-central-1.aws.neon.tech"
NOW = 1800000000
IMAGE = "sha256:" + "d" * 64
ARGS = [":tea.api.3", "sha256:" + "b" * 64, "74"]
ARN = f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/database/"
PASSWORDS = {
    name + "_PASSWORD": name.lower() + "-synthetic-only-1234567890-abcdefghijklmn"
    for name in ("BOOTSTRAP", "MIGRATE", "RUNTIME", "BACKUP")
}


def source(job):
    keys = PASSWORDS if job == "provision" else ["MIGRATE_PASSWORD"]
    return dict(
        service="tea",
        revision="1" * 40,
        configuration="2" * 64,
        operation=job,
        observed=NOW - 1,
        expires=NOW + 480,
        data=dict(
            host=HOST,
            database=sha256(("tea@" + HOST).encode()).hexdigest(),
            image_id=IMAGE,
            references={key: dict(arn=ARN + key, version=2) for key in keys},
        ),
    )


class Worker(unittest.TestCase):
    def setUp(self):
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory(dir=ROOT)))
        self.enterContext(patch.object(worker, "HOME", self.home))
        self.now = self.enterContext(patch.object(worker, "time", Mock()))
        self.now.time.return_value = NOW
        self.now.monotonic.return_value = 10
        self.registry = Mock(spec=["get_container_images"])
        self.row = dict(image=ARGS[0], digest=ARGS[1])
        self.registry.get_container_images.return_value = dict(
            containerImages=[self.row]
        )
        self.ssm = Mock(spec=["get_parameters"])
        self.ssm.get_parameters.side_effect = self.parameters
        self.clients = {"ssm": self.ssm, "lightsail": self.registry}
        self.image = dict(
            Id=IMAGE,
            Os="linux",
            Architecture="amd64",
            Config=dict(
                User="nobody", WorkingDir="/app", Entrypoint=None, Volumes=None
            ),
        )
        self.state = dict(ExitCode=0, Status="exited", OOMKilled=False, Error="")
        self.run = self.enterContext(
            patch.object(worker.subprocess, "run", side_effect=self.docker)
        )
        self.failure = None
        self.create = None
        self.stdin = None

    def parameters(self, Names, WithDecryption):
        return dict(
            Parameters=[
                dict(
                    Type="SecureString",
                    ARN=arn,
                    Version=2,
                    Value=PASSWORDS[arn.removeprefix(ARN)]
                    if WithDecryption
                    else "ciphertext",
                )
                for arn in Names
            ]
        )

    def docker(self, cmd, **kwargs):
        self.assertIn(f"--host=unix://{self.home}/docker.sock", cmd)
        self.assertEqual(kwargs["stderr"], subprocess.DEVNULL)
        self.assertTrue(kwargs["check"])
        self.assertGreater(kwargs["timeout"], 0)
        self.assertFalse(kwargs.get("shell"))
        for secret in PASSWORDS.values():
            self.assertNotIn(secret, str(cmd))
            self.assertNotIn(secret, str(kwargs["env"]))
        if self.failure in cmd and "image" not in cmd:
            raise TimeoutError(PASSWORDS["MIGRATE_PASSWORD"])
        if "image" in cmd and "ls" in cmd:
            out = IMAGE.encode() + b"\n"
        elif "image" in cmd:
            self.assertEqual(cmd[-1], IMAGE)
            out = json.dumps([self.image]).encode()
        elif "create" in cmd:
            self.create = cmd
            out = b"a" * 64 + b"\n"
        elif "start" in cmd:
            self.stdin = json.loads(kwargs["input"])
            out = b""
        elif "inspect" in cmd:
            out = json.dumps(self.state).encode()
        elif "rm" in cmd:
            out = b"a" * 64 + b"\n"
        else:
            raise AssertionError("Unexpected Docker operation")
        return subprocess.CompletedProcess(cmd, 0, stdout=out)

    def invoke(self, record, args=ARGS):
        return worker.execute(record, args, self.clients.__getitem__, ACCOUNT)

    def denied(self, record, args=ARGS):
        output = StringIO()
        with (
            redirect_stdout(output),
            redirect_stderr(output),
            self.assertRaises(ValueError) as error,
        ):
            self.invoke(record, args)
        self.assertEqual(output.getvalue(), "")
        self.assertIsNone(error.exception.__context__)
        self.assertEqual(str(error.exception), "Setup blocked")

    def test_exact_jobs_credentials_and_replay(self):
        for job in ("provision", "migrate"):
            self.assertIs(self.invoke(source(job)), True)
            names = set(PASSWORDS) if job == "provision" else {"MIGRATE_PASSWORD"}
            self.assertEqual(self.stdin["passwords"], {k: PASSWORDS[k] for k in names})
            self.assertEqual(self.stdin["job"], job)
            self.assertEqual(self.stdin["host"], HOST)
            self.assertEqual(self.create[-5:], [IMAGE, "-I", "-B", "-c", worker.SHIM])
            for option in (
                "--pull=never",
                "--read-only",
                "--cap-drop=ALL",
                "--network=tea-setup",
                "--log-driver=none",
                "--user=65534:65534",
            ):
                self.assertIn(option, self.create)
            self.assertNotIn("--mount", self.create)
            self.assertIn("rm", self.run.call_args.args[0])
            self.denied(source(job))
        self.assertEqual(
            sum("start" in call.args[0] for call in self.run.call_args_list), 2
        )

    def test_deny_unreviewed_arguments_and_sources_before_access(self):
        for args in (
            ["bad", *ARGS[1:]],
            [":other.api.3", *ARGS[1:]],
            [ARGS[0], "bad", "74"],
            [*ARGS[:2], "0"],
            [*ARGS, "untrusted"],
        ):
            self.denied(source("migrate"), args)
        for change in (
            dict(operation="api"),
            dict(expires=NOW),
            dict(observed=NOW + 1),
            dict(extra="x"),
        ):
            self.denied(source("migrate") | change)
        for change in (
            dict(host="ep-test-pooler.eu-central-1.aws.neon.tech"),
            dict(database="f" * 64),
            dict(image_id="latest"),
            dict(command="echo"),
            dict(references=source("provision")["data"]["references"]),
        ):
            record = source("migrate")
            record["data"].update(change)
            self.denied(record)
        for change in (
            dict(arn=ARN + "BACKUP_PASSWORD"),
            dict(arn=ARN.replace(ACCOUNT, "987654321000") + "MIGRATE_PASSWORD"),
            dict(version=True),
        ):
            record = source("migrate")
            record["data"]["references"]["MIGRATE_PASSWORD"].update(change)
            self.denied(record)
        self.run.assert_not_called()
        self.ssm.get_parameters.assert_not_called()
        self.registry.get_container_images.assert_not_called()

    def test_neon_owner_format_is_limited_to_provisioning(self):
        from config.deployment import validate_inputs

        refs = source("provision")["data"]["references"]
        native = "npg_" + "demo" + "ABCD1234"
        for name in PASSWORDS:
            for value in (native, native[:-1], "npg_" + "x" * 12, "invalid!" * 2):
                with self.subTest(name=name, size=len(value)), patch.dict(
                    PASSWORDS, {name: value}
                ):
                    with self.assertRaises(ValueError):
                        validate_inputs(PASSWORDS)
                    if name == "BOOTSTRAP_PASSWORD" and value == native:
                        result = worker.passwords(self.ssm, refs, decrypt=True)
                        self.assertEqual(validate_inputs(result, neon=True), PASSWORDS)
                    else:
                        with self.assertRaises(ValueError):
                            worker.passwords(self.ssm, refs, decrypt=True)
                        with self.assertRaises(ValueError):
                            validate_inputs(PASSWORDS, neon=True)

    def test_reject_ambiguous_or_mismatched_images_before_password_read(self):
        for rows in ([], [self.row] * 2, [dict(image=ARGS[0], digest=IMAGE)]):
            self.registry.get_container_images.return_value = dict(containerImages=rows)
            self.denied(source("migrate"))
        self.registry.get_container_images.return_value = dict(
            containerImages=[self.row]
        )
        original = self.image
        for changes in (
            dict(Id=ARGS[1]),
            dict(Architecture="arm64"),
            dict(Config=original["Config"] | dict(Volumes={"/docker": {}})),
        ):
            self.image = original | changes
            self.denied(source("migrate"))
        self.ssm.get_parameters.assert_not_called()

    def test_untrusted_or_rotated_parameters_cannot_start(self):
        for n, change in enumerate(
            (
                dict(Type="String"),
                dict(Version=3),
                dict(ARN=ARN + "BOOTSTRAP_PASSWORD"),
                dict(Value="short"),
            )
        ):
            reply = self.parameters([ARN + "MIGRATE_PASSWORD"], True)
            reply["Parameters"][0].update(change)
            self.ssm.get_parameters.side_effect = [
                self.parameters([ARN + "MIGRATE_PASSWORD"], False),
                reply,
            ]
            self.denied(source("migrate"), [*ARGS[:2], str(n + 1)])
            self.ssm.get_parameters.assert_called()
        self.assertIsNone(self.stdin)

    def test_reject_wrong_version_before_decryption(self):
        rotated = self.parameters([ARN + "MIGRATE_PASSWORD"], False)
        rotated["Parameters"][0]["Version"] = 4
        self.ssm.get_parameters.side_effect = [rotated]
        self.denied(source("migrate"))
        self.ssm.get_parameters.assert_called_once_with(
            Names=[ARN + "MIGRATE_PASSWORD"], WithDecryption=False
        )
        self.assertIsNone(self.stdin)

    def test_reject_rotation_after_execution_and_uncertain_retry(self):
        names = [ARN + "MIGRATE_PASSWORD"]
        rotated = self.parameters(names, False)
        rotated["Parameters"][0]["Version"] = 3
        self.ssm.get_parameters.side_effect = [
            self.parameters(names, False),
            self.parameters(names, True),
            rotated,
        ]
        self.denied(source("migrate"))
        self.assertIsNotNone(self.stdin)
        self.denied(source("migrate"))
        self.assertEqual(self.ssm.get_parameters.call_count, 3)
        self.assertEqual(
            sum("start" in call.args[0] for call in self.run.call_args_list), 1
        )

    def test_timeout_failed_exit_and_cleanup_failure_are_final_and_redacted(self):
        for n, action in enumerate(("start", "inspect", "rm", "nonzero", "oom")):
            self.failure = action
            self.state.update(
                ExitCode=int(action == "nonzero"), OOMKilled=action == "oom"
            )
            self.denied(source("migrate"), [*ARGS[:2], str(n + 1)])
            self.assertIn("rm", self.run.call_args.args[0])
        self.assertEqual(
            sum("start" in call.args[0] for call in self.run.call_args_list), 5
        )


class MigrationGuard(unittest.TestCase):
    def test_inside_container_reject_wrong_server_or_role_before_mutation(self):
        shim = {"__name__": "test"}
        exec(worker.SHIM, shim)
        db = Mock(LOCK="select pg_advisory_lock(791530421)")
        cursor = Mock()
        cursor.fetchone.return_value = (
            "tea",
            "tea_migrate",
            "tea_migrate",
            "public",
            False,
        )
        for setting, value in (
            ("host", "other"),
            ("port", 5433),
            ("user", "tea_owner"),
            ("dbname", "postgres"),
            ("server_version", 160000),
            ("tls", False),
            ("current_user", "tea_owner"),
        ):
            conn = Mock()
            conn.info.configure_mock(
                host=HOST,
                port=5432,
                user="tea_migrate",
                dbname="tea",
                server_version=170012,
            )
            conn.pgconn.ssl_in_use = True
            if setting == "tls":
                conn.pgconn.ssl_in_use = value
            elif setting == "current_user":
                cursor.fetchone.return_value = (
                    "tea",
                    "tea_migrate",
                    value,
                    "public",
                    False,
                )
            else:
                setattr(conn.info, setting, value)
            with self.subTest(setting=setting), self.assertRaises(RuntimeError):
                shim["lock"](db, conn, cursor, "tea_migrate", HOST, 4102444800)

    def test_existing_database_requires_exact_history_before_migrate(self):
        shim = {"__name__": "test"}
        exec(worker.SHIM, shim)
        for history in (0, 1, 2):
            cursor = Mock()
            cursor.fetchone.side_effect = [(True,), (history,)]
            if history != 1:
                with self.assertRaises(RuntimeError):
                    shim["guard"](cursor)
            else:
                self.assertIs(shim["guard"](cursor), True)
            self.assertIn(
                "0032_remove_obsolete_teawheel", str(cursor.execute.call_args)
            )
        empty = Mock()
        empty.fetchone.return_value = (False,)
        self.assertIs(shim["guard"](empty), False)
        empty.execute.assert_called_once()


class MigrationPlan(unittest.TestCase):
    def setUp(self):
        self.shim = {"__name__": "test"}
        exec(worker.SHIM, self.shim)
        self.guard = self.shim["guard_plan"]
        models = SimpleNamespace(
            BooleanField=type("BooleanField", (), {}),
            IntegerField=type("IntegerField", (), {}),
            TextField=type("TextField", (), {}),
            DateTimeField=type("DateTimeField", (), {}),
            UUIDField=type("UUIDField", (), {}),
        )
        migrations = SimpleNamespace(AddField=type("AddField", (), {}))
        db = SimpleNamespace(migrations=migrations, models=models)
        self.enterContext(patch.dict(sys.modules, {"django.db": db}))
        self.add = migrations.AddField()
        self.add.field = models.TextField()
        self.add.field.deconstruct = Mock(return_value=(None, "", [], {"null": True}))
        self.step = SimpleNamespace(atomic=True, replaces=[], operations=[self.add])

    def test_completed_and_nullable_addition(self):
        self.guard([], True)
        self.guard([(self.step, False)], True)

    def test_unknown_applied_history_stops_planning(self):
        connection, executor = Mock(), Mock()
        loader = executor.loader
        loader.applied_migrations = {("tea", "0033_newer"): object()}
        loader.disk_migrations = {}
        with self.assertRaises(RuntimeError):
            self.shim["checked_plan"](connection, executor)
        loader.check_consistent_history.assert_called_once_with(connection)
        executor.migration_plan.assert_not_called()

    def test_full_plan_rejects_removal_data_changes_and_unknown_operations(self):
        for name in (
            "RemoveField",
            "DeleteModel",
            "AlterField",
            "RunPython",
            "RunSQL",
            "SeparateDatabaseAndState",
            "AddField",
            "Unknown",
        ):
            later = SimpleNamespace(
                atomic=True, replaces=[], operations=[type(name, (), {})()]
            )
            plan = [(self.step, False), (later, False)]
            with self.subTest(name=name), self.assertRaises(RuntimeError):
                self.guard(plan, True)
            self.guard(plan, False)

    def test_no_reverse_replacement_or_nonatomic_upgrade(self):
        for populated in (True, False):
            with self.assertRaises(RuntimeError):
                self.guard([(self.step, True)], populated)
        self.step.replaces = [("tea", "0032_remove_obsolete_teawheel")]
        with self.assertRaises(RuntimeError):
            self.guard([(self.step, False)], True)
        self.step.replaces = []
        self.step.atomic = False
        with self.assertRaises(RuntimeError):
            self.guard([(self.step, False)], True)

    def test_addition_cannot_change_existing_values_or_constrain_writes(self):
        for options in (
            {},
            {"null": False},
            {"null": True, "default": 1},
            {"null": True, "db_default": 1},
            {"null": True, "unique": True},
            {"null": True, "db_index": True},
            {"null": True, "primary_key": True},
        ):
            self.add.field.deconstruct.return_value = (None, "", [], options)
            with self.subTest(options=options), self.assertRaises(RuntimeError):
                self.guard([(self.step, False)], True)
        self.add.field = type("TextField", (), {})()
        with self.assertRaises(RuntimeError):
            self.guard([(self.step, False)], True)
