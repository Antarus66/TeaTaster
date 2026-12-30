"""Check the database jobs without importing host Django or psycopg."""

import os
import runpy
import sys
import unittest
from importlib import import_module
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, Mock, call, patch

BACKEND = Path(__file__).resolve().parents[3] / "backend"
LOCK = "SELECT pg_advisory_lock(791530421)"
READ_ONLY = (
    "auth_permission",
    "django_content_type",
    "django_migrations",
    "socialaccount_socialapp",
)
RELATIONS = [
    *((name, True, False, False, False) for name in READ_ONLY),
    ("tea_tasting", True, True, True, False),
    ("unrelated", False, False, False, False),
]
SEQUENCES = [
    ("tasting_id", "tea_tasting", True, False),
    ("migration_id", "django_migrations", False, False),
    ("unowned", None, False, False),
]
PASSWORDS = {
    name + "_PASSWORD": "synthetic-" + name
    for name in ("BOOTSTRAP", "MIGRATE", "RUNTIME")
}


class DatabaseTests(unittest.TestCase):
    def setUp(self):
        self.connect = MagicMock()
        self.command = Mock()
        self.connection = MagicMock()
        self.cursor = self.connection.cursor.return_value.__enter__.return_value
        self.atomic = MagicMock()
        modules = {
            "psycopg": SimpleNamespace(
                connect=self.connect,
                sql=SimpleNamespace(SQL=str, Identifier=str, Literal=repr),
            ),
            "django": SimpleNamespace(setup=Mock()),
            "django.core.management": SimpleNamespace(call_command=self.command),
            "django.db": SimpleNamespace(
                connection=self.connection,
                transaction=SimpleNamespace(atomic=self.atomic),
            ),
        }
        self.enterContext(patch.dict(sys.modules, modules))
        self.enterContext(patch.object(sys, "path", [str(BACKEND), *sys.path]))
        self.enterContext(patch.dict(os.environ, {}, clear=True))
        self.execvp = self.enterContext(patch.object(os, "execvp"))
        self.credentials = self.enterContext(
            patch("config.deployment.credentials", return_value=PASSWORDS)
        )

    def database(self):
        db = import_module("config.database")
        self.enterContext(
            patch.object(db, "tables", return_value={*READ_ONLY, "tea_tasting"})
        )
        return db

    def test_initial_and_repeated_provisioning(self):
        db = self.database()
        conn = self.connect.return_value.__enter__.return_value
        conn.pgconn.encrypt_password.return_value = b"verifier"
        for exists in (False, True):
            conn.reset_mock()
            conn.execute.return_value.fetchone.side_effect = [
                exists,
                False,
                exists,
                False,
                False,
            ]
            db.provision()
            self.credentials.assert_called_with(
                ("BOOTSTRAP_PASSWORD", "MIGRATE_PASSWORD", "RUNTIME_PASSWORD"),
                neon=False,
            )
            self.assertEqual(self.connect.call_args.kwargs["user"], "tea_bootstrap")
            statements = [item.args[0] for item in conn.execute.call_args_list]
            self.assertEqual(statements[0], LOCK)
            self.assertIn("relowner <> 'tea_migrate'", statements[-1])
            for role in ("tea_migrate", "tea_runtime"):
                self.assertEqual(f"CREATE ROLE {role} LOGIN" in statements, not exists)
                self.assertIn(f"ALTER ROLE {role} PASSWORD 'verifier'", statements)
            self.assertNotIn("synthetic-", str(statements))

    def test_neon_provision_uses_the_owner_on_a_verified_direct_connection(self):
        db = self.database()
        host = "ep-synthetic-d27.eu-central-1.aws.neon.tech"
        os.environ.update(TEA_DATABASE="neon", TEA_NEON_HOST=host)
        self.credentials.return_value = PASSWORDS | {"BACKUP_PASSWORD": "synthetic"}
        conn = self.connect.return_value.__enter__.return_value
        conn.autocommit = False
        conn.info.user = "tea_owner"
        conn.pgconn.ssl_in_use = True
        conn.execute.return_value.fetchone.side_effect = [
            None,
            None,
            (True,),  # Migrate role, authority, logging
            None,
            None,
            (True,),  # Runtime role, authority, logging
            None,  # Existing object owners
            None,
            None,
            (True,),  # Backup role, authority, logging
        ]

        db.provision()

        self.connect.assert_called_once_with(
            user="tea_owner",
            password=PASSWORDS["BOOTSTRAP_PASSWORD"],
            dbname="tea",
            host=host,
            port="5432",
            sslmode="verify-full",
            sslrootcert="/etc/ssl/certs/ca-certificates.crt",
            connect_timeout=8,
        )
        self.credentials.assert_called_once_with(
            (*PASSWORDS, "BACKUP_PASSWORD"), neon=True
        )
        conn.pgconn.encrypt_password.assert_not_called()
        statements = [item.args[0] for item in conn.execute.call_args_list]
        self.assertNotIn("synthetic", str(statements))
        bound = [
            item.args[1]
            for item in conn.execute.call_args_list
            if item.args[0].startswith("SELECT pg_temp.tea_set_login(")
        ]
        self.assertEqual(
            bound,
            [
                ["tea_migrate", PASSWORDS["MIGRATE_PASSWORD"]],
                ["tea_runtime", PASSWORDS["RUNTIME_PASSWORD"]],
                ["tea_backup", "synthetic"],
            ],
        )
        self.assertEqual(conn.execute.call_args_list[0], call(LOCK))
        self.assertIn(call("CREATE ROLE tea_backup LOGIN"), conn.execute.call_args_list)

    def test_provisioning_rejects_excess_authority_and_wrong_ownership(self):
        db = self.database()
        conn = self.connect.return_value.__enter__.return_value
        for results, message in (
            ([True, True], "Unexpected deployment role authority"),
            ([True, False, True, False, True], "Unexpected object owner"),
        ):
            conn.execute.return_value.fetchone.side_effect = results
            with self.assertRaisesRegex(RuntimeError, message):
                db.provision()

    def test_migration_lock_and_transaction_order(self):
        db = self.database()
        events = Mock()
        events.attach_mock(self.cursor.execute, "sql")
        events.attach_mock(self.command, "command")
        events.attach_mock(self.atomic, "atomic")
        events.attach_mock(self.connection.close, "close")
        self.cursor.fetchall.return_value = [
            (sequence, name, False, False) for sequence, name, _, _ in SEQUENCES
        ]
        db.migrate()
        self.assertEqual(
            events.mock_calls[:5],
            [
                call.sql(LOCK),
                call.command("migrate", interactive=False, verbosity=0),
                call.command("seed_wheel"),
                call.atomic(),
                call.atomic().__enter__(),
            ],
        )
        self.assertEqual(
            events.mock_calls[-2:],
            [call.atomic().__exit__(None, None, None), call.close()],
        )
        statements = [item.args[0] for item in self.cursor.execute.call_args_list]
        self.assertEqual(
            statements[1:3],
            [
                "REVOKE ALL ON ALL TABLES IN SCHEMA public FROM tea_runtime, PUBLIC",
                "REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM tea_runtime, PUBLIC",
            ],
        )
        self.assertEqual(
            [sql for sql in statements if sql.startswith("GRANT")],
            [
                *(
                    f"GRANT SELECT ON TABLE public.{name} TO tea_runtime"
                    for name in READ_ONLY
                ),
                "GRANT SELECT, INSERT, UPDATE, DELETE "
                "ON TABLE public.tea_tasting TO tea_runtime",
                "GRANT USAGE ON SEQUENCE public.tasting_id TO tea_runtime",
            ],
        )

    def test_seed_failure_stops_before_grants(self):
        db = self.database()
        self.command.side_effect = [None, RuntimeError("seed failed")]
        with self.assertRaisesRegex(RuntimeError, "seed failed"):
            db.migrate()
        self.cursor.execute.assert_called_once_with(LOCK)
        self.atomic.assert_not_called()

    def test_verify_before_starting_gunicorn(self):
        db = self.database()
        self.cursor.fetchone.return_value = (True,)
        self.cursor.fetchall.side_effect = [RELATIONS, SEQUENCES]
        os.environ["TEA_JOB"] = "api"
        with patch.object(sys, "argv", ["config.database", "serve"]):
            db.main()
        self.execvp.assert_called_once_with(
            "gunicorn",
            [
                "gunicorn",
                "config.wsgi",
                "-b",
                "0.0.0.0:8000",
                "--workers",
                "2",
                "--error-logfile",
                os.devnull,
            ],
        )
        self.connection.close.assert_called_once_with()

    def test_runtime_rejects_missing_or_excess_privileges(self):
        db = self.database()
        os.environ["TEA_JOB"] = "api"
        self.enterContext(patch.object(sys, "argv", ["config.database", "serve"]))
        for valid, relations, sequences, reason in (
            (False, RELATIONS, SEQUENCES, "Runtime identity"),
            (True, RELATIONS[1:], SEQUENCES, "Incomplete application schema"),
            (
                True,
                [("tea_tasting", True, True, True, True)],
                [],
                "Unexpected relation",
            ),
            (
                True,
                [("tea_tasting", True, False, False, False)],
                [],
                "Unexpected relation",
            ),
            (
                True,
                [("auth_permission", True, False, True, False)],
                [],
                "Unexpected relation",
            ),
            (
                True,
                [("unrelated", True, False, False, False)],
                [],
                "Unexpected relation",
            ),
            (
                True,
                RELATIONS,
                [("id", "tea_tasting", False, False)],
                "Unexpected sequence",
            ),
            (
                True,
                RELATIONS,
                [("id", "tea_tasting", True, True)],
                "Unexpected sequence",
            ),
            (
                True,
                RELATIONS,
                [("id", "django_migrations", True, False)],
                "Unexpected sequence",
            ),
        ):
            self.cursor.fetchone.return_value = (valid,)
            self.cursor.fetchall.side_effect = [relations, sequences]
            with (
                self.subTest(reason=reason),
                self.assertRaisesRegex(RuntimeError, reason),
            ):
                db.main()
        self.execvp.assert_not_called()

    def test_invalid_jobs_and_error_redaction(self):
        self.connect.side_effect = RuntimeError("private connection details")
        for job, role, error in (
            ("other", "api", "ValueError"),
            ("migrate", "api", "ValueError"),
            ("serve", "migrate", "ValueError"),
            ("provision", "provision", "RuntimeError"),
        ):
            os.environ["TEA_JOB"] = role
            with (
                patch.object(sys, "argv", ["config.database", job]),
                self.assertRaises(SystemExit) as failure,
            ):
                runpy.run_module("config.database", run_name="__main__")
            self.assertEqual(
                str(failure.exception), f"Production job {job} failed ({error})"
            )
        self.execvp.assert_not_called()
        self.command.assert_not_called()
