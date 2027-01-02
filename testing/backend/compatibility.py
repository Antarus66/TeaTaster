"""Run the application checks in disposable PostgreSQL projects."""

import io
import json
import os
import re
import subprocess
import tarfile
import tempfile
import uuid
from contextlib import contextmanager
from pathlib import Path

import czech_contract
import invitation_admin_contract
import membership_contract
import password_contract
import profile_contract
import retirement
import terms_contract
import v1_contract
import v2_contract
import wheel_contract
from contracts import Stage, fingerprint
from inventory import (
    compare_tests,
    moved_tests,
    read_json,
    required_tests,
    unique_pairs,
)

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

    def compose(self, *args, stdin=None, timeout=600):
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
            timeout=timeout,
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
def original(root, revision=REVISION):
    """Extract the reference without changing the current checkout."""
    archive = subprocess.check_output(
        ["git", "archive", revision, "backend", "compose.yaml"], cwd=root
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
versions = [
    dict(id=row.pk, revision=row.revision, root=row.root)
    for row in WheelVersion.objects.order_by("pk")
]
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
import sys
import manage
from django.test.runner import DiscoverRunner

class InventoryRunner(DiscoverRunner):
    def get_test_runner_kwargs(self):
        return {**super().get_test_runner_kwargs(), "resultclass": InventoryResult}

    def run_suite(self, suite, **kwargs):
        result = super().run_suite(suite, **kwargs)
        print(json.dumps(result.report()), flush=True)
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
    if wheel_contract.MIGRATION in first["applied"]:
        first["wheels"] = wheel_contract.check_editions(first["wheels"])
    if czech_contract.TRANSLATIONS in first["applied"]:
        czech_contract.check_published_names(first["wheels"])
    first["wheels"] = fingerprint(json.dumps(first["wheels"], sort_keys=True))
    return first


def test_inventory(stack, *, mixed=False, modules=()):
    source = Path(__file__).with_name("runner.py").read_text() + TEST_RUNNER.replace(
        "COMMAND", repr([*COMMANDS["tests"], *modules])
    )
    try:
        if mixed:
            with original(stack.root, retirement.PROTECTED) as archive:
                output = stack.compose(
                    "run",
                    "--rm",
                    "--no-deps",
                    "-T",
                    *retirement.fixture(archive),
                    "api",
                    "python",
                    "-",
                    stdin="import history\nhistory.install()\n" + source,
                    # Both suites run in this one container.
                    timeout=1800,
                )
        else:
            output = stack.python(source)
    except subprocess.CalledProcessError as error:
        output = error.stdout
        if not output:
            raise
        report = json.loads(output.strip().splitlines()[-1])
        if not report["failures"]:
            raise
        return report
    if not output.strip():
        raise ValueError("Missing test results.")
    return json.loads(output.strip().splitlines()[-1])


def operation_count(schema):
    verbs = {"get", "post", "delete", "patch", "put", "options", "trace", "head"}
    return sum(len(verbs & set(methods)) for methods in schema["paths"].values())


def mapping_difference(left, right, path):
    for index, key in enumerate(sorted(set(left) | set(right))):
        label = f"operation[{index}]" if path == "schema.paths" else key
        child = f"{path}.{label}"
        if key not in left or key not in right:
            return child
        if change := changed_path(left[key], right[key], child):
            return change
    return None


def list_difference(left, right, path):
    if len(left) != len(right):
        return path
    for i, (before, after) in enumerate(zip(left, right, strict=True)):
        if change := changed_path(before, after, f"{path}[{i}]"):
            return change
    return None


def changed_path(left, right, path="schema"):
    """Identify a location without printing values or public URLs."""
    if type(left) is not type(right):
        return path
    if isinstance(left, dict):
        return mapping_difference(left, right, path)
    if isinstance(left, list):
        return list_difference(left, right, path)
    return path if left != right else None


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
    if expected is not None and any(
        files.get(name) != digest for name, digest in expected["migrations"].items()
    ):
        paths = sorted(
            name
            for name, digest in expected["migrations"].items()
            if files.get(name) != digest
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
    if expected is not None:
        baseline = expected["seed"]
        actual = dict(data)
        actual["applied"] = [
            name for name in actual["applied"] if name in baseline["applied"]
        ]
        if actual != baseline:
            return Stage(
                "seed", "fail", ("Seed content or published version changed.",)
            )
    return Stage("seed", "pass", (f"Two seeds, {len(data['keys'])} stable IDs.",))


def check_suite(stack, runtime, expected):
    report = test_inventory(stack, mixed=bool(expected and expected.get("mixed")))
    runtime["tests"] = report["tests"]
    targets = set()
    old = set()
    if expected is not None:
        targets = moved_tests(
            stack.root / "testing/backend/test_moves", expected["tests"]
        )
        old = set(expected["tests"]) - targets
        extra, retired = expected.get("additional", (set(), set()))
        targets.update(extra)
        old.update(retired)
    stage = compare_tests(report, targets, retired=old)
    if stage.outcome != "pass" or not expected or not expected.get("mixed"):
        return stage

    # Repeat production behavior without mounting the fixture.
    modules = retirement.ACTIVE_MODULES
    required = {name for name in targets if name.rsplit(".", 2)[0] in modules}
    active = test_inventory(stack, modules=modules)
    result = compare_tests(active, required)
    return Stage(
        "tests",
        result.outcome,
        (*stage.diagnostics, "Without historical adapters:", *result.diagnostics),
    )


def check_schema(stack, schema, expected):
    schema.update(
        json.loads(stack.manage(*COMMANDS["schema"]), object_pairs_hook=unique_pairs)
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
        directory = root / "testing/backend"
        original = moved_tests(directory / "test_moves", runtime["tests"])
        runtime["additional"] = required_tests(
            directory, "django", original | set(runtime["tests"])
        )
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        return [
            Stage(name, "blocked", ("Missing or invalid compatibility reference.",))
            for name in STAGES
        ]
    czech_contract.extend_runtime(runtime)
    v1_contract.extend_runtime(runtime)
    wheel_contract.extend_runtime(runtime)
    terms_contract.extend_runtime(runtime)
    runtime["seed"]["applied"].sort()
    expected = v1_contract.expected_schema(czech_contract.expected_schema(schema))
    runtime["mixed"] = True
    active = retirement.active_schema(v2_contract.expected_schema(expected))
    current = wheel_contract.extend_schema(terms_contract.extend_schema(active))
    expected_schema = invitation_admin_contract.extend_schema(
        membership_contract.extend_schema(
            password_contract.extend_schema(profile_contract.extend_schema(current))
        )
    )
    return Run(root).run(runtime, expected_schema)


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
