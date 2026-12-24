"""Run the application checks in disposable PostgreSQL projects."""

import io
import json
import os
import re
import subprocess
import tarfile
import tempfile
import uuid
from collections import Counter
from contextlib import contextmanager
from pathlib import Path

from contracts import Stage, fingerprint

REVISION = "4e258406b4abc115227e2259398ab947a5edc74b"
STAGES = (
    "build",
    "database",
    "migrations",
    "seed",
    "system",
    "drift",
    "tests",
    "schema",
    "cleanup",
)
COMMANDS = {
    "migrations": ["migrate", "--noinput"],
    "seed": ["seed_wheel"],
    "system": ["check"],
    "drift": ["makemigrations", "--check", "--dry-run", "--noinput"],
    "tests": ["test", "--noinput", "--testrunner=__main__.InventoryRunner"],
    "schema": [
        "spectacular",
        "--format",
        "openapi-json",
        "--validate",
        "--fail-on-warn",
    ],
}


class IsolatedStack:
    """Use only the db service and one-off jobs from the api image."""

    def __init__(self, root):
        self.root = root
        self.project = "tea_verify_" + uuid.uuid4().hex
        self.password = uuid.uuid4().hex

    def compose(self, *args, stdin=None):
        env = {
            key: value
            for key, value in os.environ.items()
            if key in {"PATH", "HOME", "USER", "TMPDIR", "XDG_RUNTIME_DIR"}
            or key.startswith("DOCKER_")
        }
        env.update(
            DJANGO_SECRET_KEY="verification-only",
            POSTGRES_PASSWORD=self.password,
            DEBUG="1",
            ALLOWED_HOSTS="localhost,127.0.0.1,testserver",
        )
        return subprocess.run(
            [
                "docker",
                "compose",
                "--env-file",
                os.devnull,
                "-p",
                self.project,
                "-f",
                "compose.yaml",
                *args,
            ],
            cwd=self.root,
            env=env,
            input=stdin,
            text=True,
            capture_output=True,
            check=True,
            timeout=600,
        ).stdout

    def build(self):
        self.compose("build", "api")

    def start_database(self):
        self.compose("up", "-d", "--wait", "--wait-timeout", "90", "db")

    def manage(self, *args):
        return self.compose(
            "run", "--rm", "--no-deps", "-T", "api", "python", "manage.py", *args
        )

    def python(self, source):
        return self.compose(
            "run", "--rm", "--no-deps", "-T", "api", "python", "-", stdin=source
        )

    def close(self):
        self.compose("down", "--volumes", "--rmi", "local")


@contextmanager
def fresh_stack(root):
    stack = IsolatedStack(root)
    try:
        stack.build()
        stack.start_database()
        yield stack
    finally:
        stack.close()


@contextmanager
def original(root):
    """Extract the reference without changing the current checkout."""
    archive = subprocess.check_output(
        ["git", "archive", REVISION, "backend", "compose.yaml"], cwd=root
    )
    scratch = root / "test-results"
    scratch.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as directory:
        with tarfile.open(fileobj=io.BytesIO(archive)) as files:
            files.extractall(directory, filter="data")
        yield Path(directory)


# Run both probes inside the image. Keep the host free of Django.
SEED_PROBE = """
import json
import os
import platform

import django
import drf_spectacular
import rest_framework

os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
django.setup()
from django.db import connection
from django.db.migrations.recorder import MigrationRecorder
from tea.models import CatalogNode, Head, TeaType, WheelVersion, share_token

nodes = {str(n.pk): n.seed for n in CatalogNode.objects.all()}
versions = list(WheelVersion.objects.order_by("pk").values("id", "revision", "root"))
head = Head.objects.get(pk=1).current

def normalize(node):
    if "id" in node:
        node["id"] = nodes[node["id"]]
    for child in node.get("children", []):
        normalize(child)

for version in versions:
    normalize(version["root"])

print(json.dumps({
    "versions": {
        "python": platform.python_version(),
        "django": django.get_version(),
        "drf": rest_framework.VERSION,
        "spectacular": drf_spectacular.__version__,
        "postgres": connection.pg_version,
    },
    "applied": sorted(
        name for app, name in MigrationRecorder(connection).applied_migrations()
        if app == "tea"
    ),
    "identifiers": nodes,
    "published": [head.pk, head.revision],
    "types": list(TeaType.objects.order_by("pk").values_list("pk", "name")),
    "wheels": versions,
}))
"""

TEST_RUNNER = """
import json
import sys
import unittest

import manage
from django.test.runner import DiscoverRunner

ran = []

class InventoryResult(unittest.TextTestResult):
    def startTest(self, test):
        ran.append(test.id())
        super().startTest(test)

class InventoryRunner(DiscoverRunner):
    def get_test_runner_kwargs(self):
        return {**super().get_test_runner_kwargs(), "resultclass": InventoryResult}

    def run_suite(self, suite, **kwargs):
        result = super().run_suite(suite, **kwargs)
        print(json.dumps({
            "tests": sorted(ran),
            "count": result.testsRun,
            "failures": len(result.failures) + len(result.errors)
                        + len(result.unexpectedSuccesses),
            "skips": len(result.skipped) + len(result.expectedFailures),
        }), flush=True)
        return result

sys.argv = ["manage.py", *COMMAND]
manage.main()
"""


def migration_inventory(root):
    directory = root / "backend/tea/migrations"
    return {
        file.name: fingerprint(file.read_bytes())
        for file in sorted(directory.glob("*.py"))
        if file.name != "__init__.py"
    }


def seed_inventory(stack):
    def seed():
        stack.manage(*COMMANDS["seed"])
        return json.loads(stack.python(SEED_PROBE))

    first = seed()
    if first != seed():
        raise ValueError("The second seed changed the data.")
    nodes = first.pop("identifiers")
    first["keys"] = sorted(nodes.values())
    first["wheels"] = fingerprint(json.dumps(first["wheels"], sort_keys=True))
    return first


def _unique_pairs(pairs):
    values = dict(pairs)
    if len(values) != len(pairs):
        raise ValueError("Duplicate key.")
    return values


def read_json(path):
    data = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=_unique_pairs)
    if not isinstance(data, dict):
        raise ValueError("Expected a mapping.")
    return data


def moved_tests(directory, originals):
    expected = set(originals)
    moves = {}
    for path in sorted(directory.glob("*.json")):
        changes = read_json(path)
        if moves.keys() & changes.keys() or changes.keys() - expected:
            raise ValueError("Check original test IDs.")
        moves.update(changes)
    targets = {moves.get(name, name) for name in originals}
    if not all(isinstance(t, str) and t.strip() for t in targets):
        raise ValueError("Supply the new test ID.")
    if len(targets) != len(originals) or set(moves.values()) & expected:
        raise ValueError("Each test needs a unique new location.")
    return targets


def test_inventory(stack):
    source = TEST_RUNNER.replace("COMMAND", repr(COMMANDS["tests"]))
    try:
        output = stack.python(source)
    except subprocess.CalledProcessError as error:
        output = error.stdout
        if not output:
            raise
        report = json.loads(output.strip().splitlines()[-1])
        if not report["failures"]:
            raise
        return report
    return json.loads(output.strip().splitlines()[-1])


def compare_tests(report, expected):
    ran = report["tests"]
    counts = Counter(ran)
    missing = expected - counts.keys()
    duplicates = [name for name, count in counts.items() if count > 1]
    diagnostic = (
        f"{report['count']} tests, {report['failures']} failed, "
        f"{report['skips']} skipped, {len(missing)} missing, "
        f"{len(duplicates)} duplicate IDs."
    )
    if (
        missing
        or duplicates
        or not ran
        or len(ran) != report["count"]
        or report["failures"]
        or report["skips"]
    ):
        return Stage("tests", "fail", (diagnostic,))
    return Stage("tests", "pass", (diagnostic,))


def operation_count(schema):
    verbs = {"get", "post", "delete", "patch", "put", "options", "trace", "head"}
    return sum(len(verbs & set(methods)) for methods in schema["paths"].values())


def changed_path(left, right, path="schema"):
    """Identify a location without printing values or public URLs."""
    if type(left) is not type(right):
        return path
    if isinstance(left, dict):
        for index, key in enumerate(sorted(set(left) | set(right))):
            label = f"operation[{index}]" if path == "schema.paths" else key
            child = f"{path}.{label}"
            if key not in left or key not in right:
                return child
            if change := changed_path(left[key], right[key], child):
                return change
    elif isinstance(left, list):
        if len(left) != len(right):
            return path
        for i, (before, after) in enumerate(zip(left, right, strict=True)):
            if change := changed_path(before, after, f"{path}[{i}]"):
                return change
    elif left != right:
        return path
    return None


def load_reference(reference):
    runtime = read_json(reference / "runtime.json")
    schema = read_json(reference / "schema.json")
    if (
        runtime["revision"] != REVISION
        or runtime["commands"] != COMMANDS
        or not isinstance(runtime["versions"], dict)
        or not runtime["versions"].get("django")
        or len(runtime["migrations"]) != 9
        or not all(
            re.fullmatch(r"\d{4}_\w+\.py", name)
            and re.fullmatch(r"[a-f0-9]{64}", digest)
            for name, digest in runtime["migrations"].items()
        )
        or not isinstance(runtime["tests"], list)
        or len(set(runtime["tests"])) != 38
        or len(runtime["tests"]) != 38
        or not all(re.fullmatch(r"tea(\.\w+)+", t) for t in runtime["tests"])
        or len(runtime["seed"]["keys"]) != 170
        or runtime["seed"]["published"] != [2, 2]
        or operation_count(schema) != 23
        or not schema["openapi"]
        or not schema["components"]
    ):
        raise ValueError("Invalid reference.")
    return runtime, schema


def replay(stack, runtime, expected):
    runtime["migrations"] = migration_inventory(stack.root)
    files = runtime["migrations"]
    if expected is not None and files != expected["migrations"]:
        paths = sorted(
            name
            for name in set(files) | set(expected["migrations"])
            if files.get(name) != expected["migrations"].get(name)
        )
        return Stage(
            "migrations", "fail", ("Migration history changed: " + ", ".join(paths),)
        )
    stack.manage(*COMMANDS["migrations"])
    return Stage("migrations", "pass", (f"{len(files)} application migrations.",))


def check_seed(stack, runtime, expected):
    data = seed_inventory(stack)
    runtime["versions"] = data.pop("versions")
    runtime["seed"] = data
    applied = [name + ".py" for name in data["applied"]]
    if applied != sorted(runtime["migrations"]):
        return Stage("seed", "fail", ("Migration ledger differs from source.",))
    if expected is not None and data != expected["seed"]:
        return Stage("seed", "fail", ("Seed content or published version changed.",))
    return Stage("seed", "pass", (f"Two seeds, {len(data['keys'])} stable IDs.",))


def check_suite(stack, runtime, expected):
    report = test_inventory(stack)
    runtime["tests"] = report["tests"]
    targets = set()
    if expected is not None:
        targets = moved_tests(
            stack.root / "testing/backend/test_moves", expected["tests"]
        )
        old = set(expected["tests"]) - targets
        if old.intersection(report["tests"]):
            return Stage("tests", "fail", ("A relocated test also ran at its old ID.",))
    return compare_tests(report, targets)


def check_schema(stack, schema, expected):
    schema.update(
        json.loads(stack.manage(*COMMANDS["schema"]), object_pairs_hook=_unique_pairs)
    )
    if expected is not None and (path := changed_path(expected, schema)):
        return Stage("schema", "fail", (f"OpenAPI differs at {path}.",))
    return Stage("schema", "pass", (f"{operation_count(schema)} operations.",))


class Run:
    """Collect outcomes without forwarding raw process output."""

    def __init__(self, root):
        self.stack = IsolatedStack(root)
        self.runtime = {"revision": REVISION, "commands": COMMANDS}
        self.schema = {}
        self.stages = {}

    def record(self, name, operation, *args):
        try:
            result = operation(*args)
            stage = result if isinstance(result, Stage) else Stage(name, "pass")
        except subprocess.CalledProcessError as error:
            message = {
                "build": "Check Docker and the backend image build.",
                "database": "PostgreSQL did not become ready.",
                "cleanup": f"Remove only the failed project {self.stack.project}.",
            }.get(name, f"Check manage.py {COMMANDS.get(name, [''])[0]} in isolation.")
            stage = Stage(name, "fail", (f"Exit {error.returncode}. {message}",))
        except (OSError, subprocess.TimeoutExpired):
            stage = Stage(name, "blocked", ("Check Docker, input files and timeouts.",))
        except (ValueError, TypeError, KeyError, IndexError):
            stage = Stage(name, "fail", (f"Check {name} output and reference data.",))
        self.stages[name] = stage
        return stage.outcome == "pass"

    def run(self, expected=None, expected_schema=None):
        stack = self.stack
        try:
            if self.record("build", stack.build) and self.record(
                "database", stack.start_database
            ):
                if self.record("migrations", replay, stack, self.runtime, expected):
                    self.record("seed", check_seed, stack, self.runtime, expected)
                    self.record("system", stack.manage, *COMMANDS["system"])
                    self.record("drift", stack.manage, *COMMANDS["drift"])
                    self.record("tests", check_suite, stack, self.runtime, expected)
                    self.record(
                        "schema", check_schema, stack, self.schema, expected_schema
                    )
        finally:
            self.record("cleanup", stack.close)
        return [
            self.stages.get(name, Stage(name, "blocked", ("A prerequisite failed.",)))
            for name in STAGES
        ]


def check(root, reference):
    """Compare the application with the read-only reference."""
    try:
        runtime, schema = load_reference(reference)
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        return [
            Stage(name, "blocked", ("Missing or invalid compatibility reference.",))
            for name in STAGES
        ]
    return Run(root).run(runtime, schema)


def capture(root, destination):
    """Collect a review copy from Git outside normal checks."""
    destination.mkdir(parents=True, exist_ok=True)
    if any(destination.iterdir()):
        raise FileExistsError("Use an empty temporary directory.")
    with original(root) as source:
        run = Run(source)
        stages = run.run()
    if all(stage.outcome == "pass" for stage in stages):
        for name, value in (("runtime", run.runtime), ("schema", run.schema)):
            with (destination / f"{name}.json").open("x", encoding="utf-8") as file:
                json.dump(value, file, sort_keys=True, indent=2, ensure_ascii=False)
                file.write("\n")
        load_reference(destination)
    return stages
