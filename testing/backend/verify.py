"""Check the current source, isolated runtime and references."""

import argparse
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

import boundaries
import compatibility
import http_contract
import inventory
import principles
import style
from contracts import Stage, fingerprint

ROOT = Path(__file__).resolve().parents[2]
REFERENCE = ROOT / "testing/backend/reference"
SOURCE = ("boundaries", "principles", "format", "lint")
REQUIRED = (*SOURCE, "harness", "reference", "scenarios", "http", *compatibility.STAGES)
DIGESTS = {
    "runtime": "dcda4195fda196c5d3c47c7ee6dededffb3f9400a320c34a1fedc5b58b7e7396",
    "schema": "fcbde173eceb839a7a1ee991f101be998a5000ba8b83e14f11694a9e1473db08",
    "scenarios": "decd7f6261bb9ef93f623230a01d284ea4c399524302982487e600344d6d2148",
}


def allowances(document):
    """Reject wildcard entries, malformed counts and ambiguous keys."""
    if document["revision"] != compatibility.REVISION or document["ruff"] != "0.14.10":
        raise ValueError("Check the original revision and Ruff pin.")
    if not isinstance(document["findings"], list):
        raise ValueError("Supply the list of findings.")
    entries = Counter()
    for entry in document["findings"]:
        stage, path, rule, identity = key = tuple(
            entry[k] for k in ("stage", "path", "rule", "identity")
        )
        count = entry["count"]
        if (
            stage not in SOURCE
            or not re.fullmatch(r"backend/(?:\w+/)*\w+\.py", path)
            or not re.fullmatch(r"[a-zA-Z0-9._-]+", rule)
            or not re.fullmatch(r"[0-9a-f]{64}", identity)
            or type(count) is not int
            or count < 1
            or key in entries
        ):
            raise ValueError("Invalid source allowance.")
        entries[key] = count
    return entries


def load_reference(directory):
    try:
        if any(
            fingerprint((directory / f"{name}.json").read_bytes()) != digest
            for name, digest in DIGESTS.items()
        ):
            return Stage(
                "reference", "fail", ("Restore the original reference.",)
            ), Counter()
        legacy = allowances(compatibility.read_json(directory / "legacy.json"))
    except (OSError, KeyError, ValueError, TypeError):
        return Stage("reference", "fail", ("Check the reference files.",)), Counter()
    return Stage("reference", "pass"), legacy


def strict_reference(directory):
    """Reject attempts to restore resolved legacy findings."""
    stage, legacy = load_reference(directory)
    if legacy:
        stage = Stage("reference", "fail", ("Keep the legacy findings list empty.",))
    return stage, Counter()


def scenarios(root):
    for file in sorted((root / "openspec/specs").glob("*/spec.md")):
        requirement = None
        for line in file.read_text(encoding="utf-8").splitlines():
            if line.startswith("### Requirement: "):
                requirement = line.removeprefix("### Requirement: ")
            elif line.startswith("#### Scenario: "):
                if not requirement:
                    raise ValueError("Missing requirement.")
                yield (
                    file.parent.name,
                    requirement,
                    line.removeprefix("#### Scenario: "),
                )


def check_inventory(root, reference):
    """Do not infer behavior coverage from the suite or the index."""
    original = json.loads((reference / "scenarios.json").read_text(encoding="utf-8"))
    current = Counter(scenarios(root))
    missing = Counter(map(tuple, original)) - current
    if missing:
        return Stage(
            "scenarios", "fail", (f"{missing.total()} original scenarios missing.",)
        )
    return Stage(
        "scenarios",
        "pass",
        (
            f"{len(original)} original, {current.total() - len(original)} additional. "
            f"Behavior unverified by inventory for {current.total()} scenarios. "
            "Review the evidence for this revision separately.",
        ),
    )


def harness(root):
    directory = root / "testing/backend"
    expected, retired = inventory.required_tests(directory, "harness")
    result = subprocess.run(
        [
            sys.executable,
            "-B",
            "-c",
            "from runner import collect_harness; raise SystemExit(collect_harness())",
        ],
        cwd=directory,
        text=True,
        capture_output=True,
    )
    try:
        data = json.loads(result.stdout.strip().splitlines()[-1])
        stage = inventory.compare_tests(data, expected, "harness", retired)
    except (IndexError, ValueError, TypeError, KeyError):
        return Stage("harness", "blocked", ("Cannot read harness test results.",))
    if result.returncode and stage.outcome == "pass":
        return Stage("harness", "fail", ("Harness process failed.",))
    return stage


def report(stages, legacy, strict, required=REQUIRED):
    """Return a deterministic report and reject partial stage lists."""
    lines = []
    remaining = legacy.copy()
    actual = Counter(s.name for s in stages)
    success = actual == Counter(required)
    if not success:
        mismatch = sorted(
            name
            for name in set(actual) | set(required)
            if actual[name] != 1 or name not in required
        )
        lines.append(
            "FAIL Missing, duplicate or unexpected stages. " + ", ".join(mismatch)
        )
    for stage in sorted(stages, key=lambda stage: stage.name):
        details = []
        accepted = 0
        for item in sorted(stage.findings, key=lambda item: item.order):
            key = (stage.name, *item.key)
            match = stage.name in SOURCE and remaining[key] > 0
            if match:
                remaining[key] -= 1
                accepted += 1
            location = item.path + (f":{item.line}" if item.line else "")
            kind = "legacy" if match else "new"
            details.append(f"  {kind} {location} {item.rule} {item.correction}")
        label = stage.outcome
        if (
            not strict
            and not stage.diagnostics
            and accepted
            and accepted == len(stage.findings)
        ):
            label = "legacy"
        if label not in ("pass", "legacy"):
            success = False
        lines.append(f"{label.upper()} {stage.name} " + " ".join(stage.diagnostics))
        lines.extend(details)
    for (stage, path, rule, identity), count in sorted(remaining.items()):
        if count:
            lines.append(f"OBSOLETE {stage} {path} {rule} {identity} x{count}")
    lines.append("Manual review required. See testing/backend/README.md#design-review.")
    return success, "\n".join(line.rstrip() for line in lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Use strict checks (also the default).",
    )
    parser.parse_args()
    reference, legacy = strict_reference(REFERENCE)
    stages = [reference]
    checks = {
        "harness": lambda: [harness(ROOT)],
        "scenarios": lambda: [check_inventory(ROOT, REFERENCE)],
        "style": lambda: style.check(ROOT),
        "boundaries": lambda: boundaries.check(ROOT),
        "principles": lambda: principles.check(ROOT),
        "runtime": lambda: compatibility.check(ROOT, REFERENCE),
        "http": lambda: http_contract.check(ROOT, REFERENCE),
    }
    for name, check in checks.items():
        try:
            results = check()
            if not all(isinstance(item, Stage) for item in results):
                raise TypeError("Invalid stage.")
            stages.extend(results)
        except (
            OSError,
            ValueError,
            TypeError,
            KeyError,
            subprocess.SubprocessError,
        ) as error:
            stages.append(
                Stage(
                    name, "blocked", (f"Check prerequisites ({type(error).__name__}).",)
                )
            )
    passed, text = report(stages, legacy, strict=True)
    print(text)
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
