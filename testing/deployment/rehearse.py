"""Exercise the documented launch and restore commands on disposable projects only."""
import json
from pathlib import Path
import re
import socket
import subprocess
import sys
import tempfile
from uuid import uuid4

from fixtures import ROOT, inputs
sys.path.insert(0, str(ROOT / "deployment"))
from launch import Deployment
from release import candidate, hardening_decision as decision, hardening_template as template
from config.deployment import BUDGETS, MOUNTS

HERE = Path(__file__).parent.resolve()
PROBE = ("exec", "-T", "api", "python", "-m", "config.probe")
VERIFY = ("exec", "-T", "api", "python", "-c",
          "from config.database import verify_runtime; verify_runtime()")


def port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


class Candidate:
    def __init__(self, base):
        self.name = "tea-release-check-" + uuid4().hex[:12]
        self.folder = base / self.name
        self.folder.mkdir()
        self.config = inputs(self.folder)
        self.config.update(HTTP_PORT=port(), HTTPS_PORT=port())
        self.config.update({k: 60 if k.endswith("_RATE") else 3 for k in BUDGETS})
        (self.folder / "config.json").write_text(json.dumps(self.config))
        self.stack = Deployment(self.folder, self.name)
        self.history = None

    def launch(self, action, data=None, fail=False):
        result = subprocess.run([sys.executable, "-B", "deployment/launch.py", str(self.folder),
                                 self.name, action], cwd=ROOT, input=data, capture_output=True)
        if bool(result.returncode) != fail:
            raise RuntimeError(f"Unexpected result from {action}: " +
                               result.stderr.decode()[-600:])
        return result.stdout + (result.stderr if action == "deploy-check" else b"")

    def compose(self, *args, data=None, fail=False):
        try:
            result = self.stack.run(*args, input=data, capture_output=True)
        except subprocess.CalledProcessError:
            if fail:
                return
            raise
        assert not fail, "Expected refusal"
        return result.stdout

    def sql(self, query):
        return self.compose("exec", "-T", "db", "psql", "-U", "tea_bootstrap", "-d", "tea",
                            "-v", "ON_ERROR_STOP=1", "-Atc", query).strip()

    def application(self):
        output = self.compose("exec", "-T", "api", "python", "manage.py", "shell",
                              data=(HERE / "application.py").read_bytes())
        match = re.search(rb"^Candidate application checks passed ([0-9a-f]{64})$", output, re.M)
        assert match, "Missing application evidence"
        if self.history is None:
            self.history = match[1]
        assert match[1] == self.history, "Publication history changed"

    def check_stack(self):
        self.compose(*PROBE)
        self.compose(*VERIFY)
        for service in ("db", "api", "web", "gateway"):
            container = self.compose("ps", "-q", service).decode().strip()
            ports = subprocess.check_output(["docker", "inspect", "-f",
                                             "{{json .HostConfig.PortBindings}}", container])
            assert bool(json.loads(ports)) == (service == "gateway")
        files = self.compose("exec", "-T", "api", "ls", "/run/secrets")
        assert set(files.decode().split()) == set(MOUNTS["api"])
        report = self.launch("deploy-check")
        assert b"security.W008" in report and b"security.W004" in report
        assert report.count(b"security.W") == 2

    def check_release(self):
        identity = candidate(self.folder, self.name, "fixture-policy", "fixture-rotation")
        assert decision(identity, template(identity)).startswith("Blocked")
        assert identity["csp_mode"] == "report-only" and identity["csp_policy_version"]
        assert len(set(identity["images"].values())) == 4

    def check_startup(self):
        for key, value in [("DEBUG", "1"), ("LOCAL_GITHUB_CALLBACK", "1"),
                           ("PUBLIC_ORIGIN", "http://fixture.invalid")]:
            try:
                self.compose("run", "--rm", "-T", "--no-deps", "-e", key + "=" + value, "api")
            except subprocess.CalledProcessError as exc:
                assert "Invalid deployment setting: " + key in exc.stderr.decode()
                assert b"fixture.invalid" not in exc.stderr + exc.stdout
            else:
                raise AssertionError("Invalid process settings were accepted")
        assert not self.compose("ps", "--all", "-q", "db")

    def check_permissions(self):
        for grant, undo in [
            ("ALTER ROLE tea_runtime CREATEDB", "ALTER ROLE tea_runtime NOCREATEDB"),
            ("GRANT tea_migrate TO tea_runtime", "REVOKE tea_migrate FROM tea_runtime"),
            ("CREATE TABLE extra(id int); ALTER TABLE extra OWNER TO tea_runtime", "DROP TABLE extra"),
            ("GRANT CREATE ON SCHEMA public TO tea_runtime",
             "REVOKE CREATE ON SCHEMA public FROM tea_runtime"),
            ("GRANT UPDATE ON django_migrations TO tea_runtime",
             "REVOKE UPDATE ON django_migrations FROM tea_runtime"),
            ("GRANT UPDATE ON SEQUENCE auth_user_id_seq TO tea_runtime",
             "REVOKE UPDATE ON SEQUENCE auth_user_id_seq FROM tea_runtime"),
        ]:
            self.sql(grant)
            try:
                self.compose(*VERIFY, fail=True)
            finally:
                self.sql(undo)
        self.compose(*VERIFY)

    def check_pending_upgrade(self):
        # Exercise downgrade and recovery before the irreversible
        # 0018 catalog installation. Keep the gateway stopped.
        self.compose("up", "--no-build", "-d", "--wait", "db")
        run = ("run", "-T", "--rm", "--no-deps")
        self.compose(*run, "provision")
        for target in ("0008", "0007"):
            self.compose(*run, "migrate", "python", "manage.py", "migrate",
                         "tea", target, "--noinput")
        self.sql("GRANT SELECT ON django_migrations TO tea_runtime")
        self.compose(*run, "api", "python", "manage.py", "shell", data=b"""
from django.db import connection
from django.db.migrations.executor import MigrationExecutor
from django.test import Client
executor = MigrationExecutor(connection)
assert ("tea", "0007_sharelink") in executor.loader.applied_migrations
plan = executor.migration_plan(executor.loader.graph.leaf_nodes())
assert any(m.name == "0008_pick_intensity" and not backwards for m, backwards in plan)
response = Client(HTTP_HOST="tea.example.test").get("/api/v1/ready/", secure=True)
assert response.status_code == 503 and response.json() == {"ready": False}
""")

    def check_recovery(self):
        self.compose("stop", "gateway")
        self.compose("stop", "db")
        self.compose(*PROBE, fail=True)
        self.compose("exec", "-T", "api", "python", "-m", "config.liveness")
        self.launch("up")
        self.check_stack()
        self.application()
        self.launch("up")
        self.application()
        self.check_permissions()
        self.sql("GRANT CREATE ON SCHEMA public TO tea_runtime")
        self.launch("up", fail=True)
        assert not self.compose("ps", "--status", "running", "-q", "gateway")
        self.sql("REVOKE CREATE ON SCHEMA public FROM tea_runtime")
        self.launch("up")
        self.check_stack()
        self.application()

    def check_restore(self, original, backup):
        # Reuse the same built binaries with fresh identities and isolated storage.
        for service in ("api", "web", "gateway"):
            subprocess.run(["docker", "image", "tag", original.name + "-" + service,
                            self.name + "-" + service], check=True)
        self.launch("restore", backup[:len(backup) // 2], fail=True)
        self.launch("restore", backup)
        self.launch("restore", backup, fail=True)
        self.launch("up")
        self.check_stack()
        assert original.history is not None
        self.history = original.history
        self.application()
        assert self.sql("SELECT count(*) FROM pg_roles WHERE rolname='tea'") == b"0"
        old = (original.folder / "RUNTIME_PASSWORD").read_bytes()
        # Verify that rotation retired the old login, with the password on stdin only.
        self.compose("exec", "-T", "api", "python", "-c", """
import psycopg, sys
try:
    psycopg.connect(host='db', dbname='tea', user='tea_runtime', password=sys.stdin.read())
except psycopg.OperationalError as exc:
    if 'password authentication failed' in str(exc):
        sys.exit(0)
sys.exit(1)
""", data=old)
        self.compose(*PROBE)

    def clean(self):
        self.compose("down", "-v", "--remove-orphans")
        subprocess.run(["docker", "image", "rm", *[self.name + "-" + service
                        for service in ("web", "gateway", "api")]], capture_output=True)


def main():
    if not __debug__:
        sys.exit("Run the rehearsal without Python optimization")
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp).resolve()
        primary, restored = Candidate(base), Candidate(base)
        try:
            primary.launch("check")
            primary.launch("build")
            primary.check_startup()
            primary.check_pending_upgrade()
            primary.launch("up")
            primary.check_stack()
            print("Fresh candidate and deployment checks passed", flush=True)
            primary.check_recovery()
            primary.check_release()
            print("Recovery, repeated setup, role separation and application checks passed", flush=True)
            backup = primary.launch("backup")
            restored.check_restore(primary, backup)
            print("Interrupted import, restore, rollback data and rotation passed", flush=True)
            from edge import exercise
            exercise(primary)
        finally:
            restored.clean()
            primary.clean()


if __name__ == "__main__":
    main()
