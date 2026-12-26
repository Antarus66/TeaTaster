"""Compare the original and candidate at the Django HTTP boundary."""

import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import compatibility
import czech_contract
import v1_contract
import v2_contract
from contracts import Stage


def program(guarded):
    probe = Path(__file__).with_name("http_probe.py").read_text()
    extension = Path(__file__).with_name("guarded_probe.py").read_text()
    return (
        probe.split('if __name__ == "__main__":')[0]
        + extension
        + (
            f"\nconfigure()\ninstall({guarded!r}, Transcript)"
            "\nresult = run()"
            f"\nif {guarded!r}: result['versioned'] = exercise_versions()"
            f"\nif {guarded!r}: result['methods'] = exercise_methods(routes)"
            "\nprint(json.dumps(result, default=str))"
        )
    )


def exercise(root, guarded=False):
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
            stdin=program(guarded),
        )
        return json.loads(output)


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


def check(root, reference):
    try:
        schema = compatibility.read_json(reference / "schema.json")
        with compatibility.original(root) as source, ThreadPoolExecutor(2) as pool:
            before, after = pool.map(exercise, (source, root), (False, True))
            stage = compare(before, after, schema)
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
