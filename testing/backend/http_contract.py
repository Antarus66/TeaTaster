"""Compare the original and candidate at the Django HTTP boundary."""

import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import compatibility
import czech_contract
import membership_contract
import password_contract
import retirement
import terms_contract
import v1_contract
import v2_contract
import wheel_contract
from contracts import Stage


def program(guarded, *, active=False):
    probe = Path(__file__).with_name("http_probe.py").read_text()
    extension = Path(__file__).with_name("guarded_probe.py").read_text()
    base = probe.split('if __name__ == "__main__":')[0] + extension
    if active:
        return (
            base
            + """
configure()
from django.contrib.auth.models import User
User.objects.create_user("owner")
print(json.dumps({
    "routes": list(routes(get_resolver())),
    "reverse": {
        name: reverse(name)
        for name in [
            "schema", "admin:index", "admin:tea_tea_changelist",
            *(f"{name}_callback" for name in settings.PROVIDERS),
        ]
    },
    "versioned": exercise_versions(),
    "methods": exercise_methods(routes),
}))
"""
        )
    return base + (
        f"\nconfigure()\ninstall({guarded!r}, Transcript)"
        "\nresult = run()"
        f"\nif {guarded!r}: result['versioned'] = exercise_versions()"
        f"\nif {guarded!r}: result['methods'] = exercise_methods(routes)"
        "\nprint(json.dumps(result, default=str))"
    )


def exercise(root, guarded=False, *, active=False):
    with compatibility.fresh_stack(root) as stack:
        stack.manage("migrate", "--noinput")
        # DRF constructs some method lists from sets. Fix hash order in
        # both jobs so even a changed Allow header remains observable.
        output = stack.compose(
            "run",
            "--rm",
            "--no-deps",
            "-T",
            "-e",
            "PYTHONHASHSEED=0",
            "api",
            "python",
            "-",
            stdin=program(guarded, active=active),
        )
        data = json.loads(output)
        if guarded:
            data["schema"] = json.loads(
                stack.manage(*compatibility.COMMANDS["schema"]),
                object_pairs_hook=compatibility.unique_pairs,
            )
        return data


def coverage(data, schema):
    required = {
        (method, path)
        for path, methods in schema["paths"].items()
        for method, operation in methods.items()
        if isinstance(operation, dict) and "operationId" in operation
    }
    observed = {
        (method, route.replace("<int:pk>", "{id}").replace("<str:token>", "{token}"))
        for method, route in data["operations"]
    }
    return (
        len(required) == 23
        and observed == required
        and len(data["routes"]) == 112
        and len(data["reverse"]) == 6
        and len(data["requests"]) >= 180
        and len(data["database"]) == 10
    )


def compare(original, candidate, schema):
    if not coverage(original, schema):
        return Stage("http", "fail", ("Original HTTP comparison is incomplete.",))
    expected = original
    if "tea.CatalogNode" in original["database"]:
        expected = v1_contract.expected_http(czech_contract.expected_http(original))
        v2_contract.extend_http(expected)
    if change := compatibility.changed_path(expected, candidate, "http"):
        return Stage("http", "fail", (f"Contract differs at {change}.",))
    return Stage(
        "http",
        "pass",
        (
            f"{len(original['requests'])} requests, 23 operations, "
            "112 original routes plus reviewed Czech, v1 and v2 changes.",
        ),
    )


def active_projection(dual):
    """Remove exactly the retired product routes."""
    retired = {
        "api/v1/" + route.replace("{id}", "<int:pk>").replace("{token}", "<str:token>")
        for route in retirement.PRODUCT
    }
    routes = []
    for item in dual["routes"]:
        if item[0] in retired:
            retired.remove(item[0])
        else:
            routes.append(item)
    if retired:
        raise ValueError("Missing historical product routes.")
    return {key: dual[key] for key in ("reverse", "versioned", "methods")} | {
        "routes": routes,
    }


def compare_releases(before, dual, active, schema):
    expected = v1_contract.expected_schema(czech_contract.expected_schema(schema))
    if compatibility.changed_path(
        v2_contract.expected_schema(expected), dual["schema"]
    ):
        return Stage("http", "fail", ("Protected dual-version schema differs.",))
    historical = {key: value for key, value in dual.items() if key != "schema"}
    stage = compare(before, historical, schema)
    if stage.outcome != "pass":
        return stage
    projected = terms_contract.extend_routes(active_projection(dual))
    wheel_contract.extend_http(projected)
    projected = password_contract.extend_http(projected)
    projected = membership_contract.extend_http(projected)
    if change := compatibility.changed_path(projected, active, "active"):
        return Stage(
            "http", "fail", (f"Active production contract differs at {change}.",)
        )
    return Stage(
        "http",
        "pass",
        (
            f"{len(before['requests'])} historical requests, protected dual schema, "
            f"{len(active['routes'])} routes, {len(active['methods'])} v2 resources.",
        ),
    )


def check(root, reference):
    try:
        schema = compatibility.read_json(reference / "schema.json")
        with (
            compatibility.original(root) as source,
            compatibility.original(root, retirement.PROTECTED) as protected,
            ThreadPoolExecutor(3) as pool,
        ):
            before = pool.submit(exercise, source)
            dual = pool.submit(exercise, protected, guarded=True)
            active = pool.submit(exercise, root, active=True)
            stage = compare_releases(
                before.result(), dual.result(), active.result(), schema
            )
    except (
        OSError,
        ValueError,
        TypeError,
        KeyError,
        subprocess.SubprocessError,
    ) as error:
        # Never echo HTTP bodies, session or sharing secrets.
        stage = Stage(
            "http",
            "blocked",
            (
                f"Cannot compare isolated installations ({type(error).__name__}). "
                "Check Git history, Docker and the HTTP probe.",
            ),
        )
    return [stage]
