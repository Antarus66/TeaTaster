"""Check changes in both directions on disposable copies."""

import json
import subprocess
import sys
from pathlib import Path

import compatibility


def probe(stack, action, state=None):
    program = Path(__file__).with_name("upgrade_probe.py").read_text()
    return json.loads(stack.python(program + f"\nmain({action!r},{state!r})\n"))


def clone(source, destination):
    # Never accept a database URL from outside this run.
    dump = source.compose(
        "exec", "-T", "db", "pg_dump", "-U", "tea", "--no-owner", "tea"
    )
    destination.compose(
        "exec",
        "-T",
        "db",
        "psql",
        "-X",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        "tea",
        "tea",
        stdin=dump,
    )


def compare(first, second):
    if path := compatibility.changed_path(first, second, "upgrade"):
        raise ValueError(f"Populated installation differs at {path}.")


def original_shape(report, *, translated=False):
    """Check only the declared migration additions and remove them."""
    inventory = report["inventory"]
    rows = inventory["rows"]
    name = "tea.WheelTranslation"
    if name in inventory["models"]:
        inventory["order"].remove(name)
        model = inventory["models"].pop(name)
        assert set(model["fields"]) == {
            "id",
            "language",
            "version",
            "source",
            "labels",
            "reviewer",
            "decision",
        }
        maps = rows.pop(name)
        fields = inventory["models"]["tea.CatalogNode"]["fields"]
        assert fields.pop("cs") == "models.CharField(max_length=100, null=True)"
        labels = {}
        for node in rows["tea.CatalogNode"]:
            value = node.pop("cs")
            assert bool(value) == translated
            labels[node["id"]] = value
        if translated:
            assert len(maps) == len(rows["tea.WheelVersion"])
            for version in maps:
                assert version["language"] == "cs"
                assert version["labels"] == {k: labels[k] for k in version["labels"]}
            import czech_contract

            def legacy(value):
                if isinstance(value, dict):
                    return {k: legacy(v) for k, v in value.items() if k != "cs"}
                if isinstance(value, list):
                    return [legacy(v) for v in value]
                return value

            old = legacy(report["http"])
            compare(czech_contract.enrich(old, labels), report["http"])
            report["http"] = old
        else:
            assert not maps
    types = rows["contenttypes.ContentType"]
    (kind,) = [
        v for v in types if v["app_label"] == "tea" and v["model"] == "wheeltranslation"
    ]
    types.remove(kind)
    perms = rows["auth.Permission"]
    extra = [v for v in perms if v["content_type_id"] == kind["id"]]
    assert {v["codename"] for v in extra} == {
        f"{a}_wheeltranslation" for a in ("add", "change", "delete", "view")
    }
    for row in extra:
        perms.remove(row)
    ledger = rows["migrations.Migration"]
    for migration in ("0010_czech_labels", "0011_wheel_translations"):
        (entry,) = [v for v in ledger if v["app"] == "tea" and v["name"] == migration]
        ledger.remove(entry)
    return report


def import_labels(stack):
    data = json.loads(stack.manage("wheel_translations", "export"))
    for operation in ("dry-run", "import", "import"):
        result = stack.compose(
            "run",
            "--rm",
            "--no-deps",
            "-T",
            "api",
            "python",
            "manage.py",
            "wheel_translations",
            operation,
            "/dev/stdin",
            stdin=json.dumps(data),
        )
        print(result.strip())
    print(stack.manage("wheel_translations", "check").strip())


def check(root):
    with (
        compatibility.original(root) as original,
        compatibility.fresh_stack(original) as before,
        compatibility.fresh_stack(root) as candidate,
    ):
        before.manage("migrate", "--noinput")
        before.manage("seed_wheel")
        state = probe(before, "populate")
        baseline = probe(before, "read", state)
        clone(before, candidate)
        candidate.manage("migrate", "--noinput")
        candidate.manage("seed_wheel")
        compare(baseline, original_shape(probe(candidate, "read", state)))
        import_labels(candidate)
        compare(
            baseline, original_shape(probe(candidate, "read", state), translated=True)
        )
        print(
            "Original data, sessions, links, draft, cursor and model inventory match."
        )
        updated = original_shape(probe(candidate, "write", state), translated=True)
        assert updated["http"]["detail"]["rating"] == 5
        with compatibility.fresh_stack(original) as rollback:
            clone(candidate, rollback)
            compare(updated, original_shape(probe(rollback, "read", state)))
            print("Original code read the candidate writes without migrations.")
        return {key: len(rows) for key, rows in updated["inventory"]["rows"].items()}


if __name__ == "__main__":
    try:
        counts = check(Path(__file__).resolve().parents[2])
    except subprocess.SubprocessError as error:
        # Keep database output and signed state out of the report.
        sys.exit(f"Check the disposable database ({type(error).__name__}).")
    print("Matching row counts after rollback", counts)
