"""Compare executed tests with reviewed identities in both suites."""

import json
import re
from collections import Counter

from contracts import Stage, fingerprint

DIGEST = "f231c0f8f66c64ed109e8cc798d01831d744b6868a998986490ff16744891993"
TEST_ID = re.compile(r"[a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+")


def check_ids(names):
    if not isinstance(names, list) or not all(
        isinstance(name, str) and TEST_ID.fullmatch(name) for name in names
    ):
        raise ValueError("Invalid test identities.")


def unique_pairs(pairs):
    values = dict(pairs)
    if len(values) != len(pairs):
        raise ValueError("Duplicate key.")
    return values


def read_json(path):
    data = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_pairs)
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


def required_tests(directory, suite, originals=()):
    path = directory / "required_tests.json"
    if fingerprint(path.read_bytes()) != DIGEST:
        raise ValueError("Unreviewed test inventory.")
    data = read_json(path)
    if set(data) != {"harness", "django"}:
        raise ValueError("Expected two suites.")
    names = data[suite]
    check_ids(names)
    if not names or names != sorted(set(names)):
        raise ValueError("Expected sorted, unique test identities.")
    if any(n.startswith("tea.") != (suite == "django") for n in names):
        raise ValueError("Wrong suite.")
    moved = moved_tests(directory / "supplemental_moves" / suite, names)
    check_ids(list(moved))
    if any(n.startswith("tea.") != (suite == "django") for n in moved):
        raise ValueError("Invalid relocation.")
    if (moved | set(names)) & set(originals):
        raise ValueError("Overlapping protected tests.")
    return moved, set(names) - moved


def describe(label, names):
    # Subtest IDs can contain inputs. Only print dotted identifiers.
    safe = sorted(n if TEST_ID.fullmatch(n) else "<case>" for n in names)
    return f"{label} " + ", ".join(safe)


def valid_outcomes(report):
    for field in ("count", "failures", "skips"):
        value = report.get(field)
        if type(value) is not int or value < 0:
            return False
    for field in ("failed_ids", "skipped_ids"):
        cases = report.get(field, [])
        if not isinstance(cases, list) or not all(isinstance(n, str) for n in cases):
            return False
    return True


def compare_tests(report, expected, stage="tests", retired=()):
    if not isinstance(report, dict) or not valid_outcomes(report):
        return Stage(stage, "fail", ("Malformed suite outcomes.",))
    ran = report["tests"]
    check_ids(ran)
    counts = Counter(ran)
    missing = expected - counts.keys()
    duplicates = [name for name, count in counts.items() if count > 1]
    diagnostic = (
        f"{report['count']} tests, {report['failures']} failed, "
        f"{report['skips']} skipped, {len(missing)} missing, "
        f"{len(duplicates)} duplicate IDs."
    )
    issues = {
        "Missing": missing,
        "Repeated": duplicates,
        "Relocated": set(retired).intersection(ran),
        "Failed": report.get("failed_ids", []),
        "Skipped": report.get("skipped_ids", []),
    }
    details = tuple(describe(key, ids) for key, ids in issues.items() if ids)
    if (
        details
        or not ran
        or len(ran) != report["count"]
        or report["failures"]
        or report["skips"]
    ):
        return Stage(stage, "fail", (diagnostic, *details))
    return Stage(stage, "pass", (diagnostic,))
