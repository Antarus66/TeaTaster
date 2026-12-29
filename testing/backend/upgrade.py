"""Check changes in both directions on disposable copies."""

import json
import subprocess
import sys
from pathlib import Path
from uuid import UUID

import compatibility
import wheel_contract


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


def check_translations(report, translated):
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


def new_permissions(rows, model):
    types = rows["contenttypes.ContentType"]
    (kind,) = [v for v in types if v["app_label"] == "tea" and v["model"] == model]
    types.remove(kind)
    perms = rows["auth.Permission"]
    extra = [v for v in perms if v["content_type_id"] == kind["id"]]
    assert len(extra) == 4
    assert {v["codename"] for v in extra} == {
        f"{a}_{model}" for a in ("add", "change", "delete", "view")
    }
    for row in extra:
        perms.remove(row)
    return kind, extra


def checked_identities(inventory, state):
    rows = inventory["rows"]
    identities = rows["tea.Identity"]
    users = rows["auth.User"]
    assert len(identities) == len(users) == 4
    assert {r["user_id"] for r in identities} == {u["id"] for u in users}
    assert len({UUID(row["id"]) for row in identities}) == 4
    original = {"user_id": state["owner"], "id": state["identity"]}
    assert original in identities
    labels = inventory["models"]["tea.Identity"]["labels"]
    assert labels == [f"Identity object ({row['id']})" for row in identities]
    rows["tea.Identity"] = [original]
    labels[:] = [f"Identity object ({state['identity']})"]
    return identities


def check_lifecycles(inventory, storage, rollback):
    generations = storage["lifecycles"]
    rows = inventory["rows"]["tea.Tasting"]
    assert set(generations) == {str(row["id"]) for row in rows}
    assert len({UUID(value) for value in generations.values()}) == len(rows)
    assert set(generations.values()).isdisjoint(storage["versions"].values())
    assert set(generations.values()).isdisjoint(row["share_revision"] for row in rows)
    if rollback:
        return
    fields = inventory["models"]["tea.Tasting"]["fields"]
    assert fields.pop("lifecycle_version") == (
        "models.UUIDField(db_default=django.contrib.postgres.functions.RandomUUID(), "
        "editable=False)"
    )
    for row in rows:
        assert row.pop("lifecycle_version") == generations[str(row["id"])]


def check_deletion_evidence(report, storage, rollback):
    inventory = report["inventory"]
    models = inventory["models"]
    rows = inventory["rows"]
    name = "tea.PurgedReceipt"
    versions = storage["versions"]
    trashed = {key: value for key, value in versions.items() if value is not None}
    assert len({UUID(v) for v in trashed.values()}) == len(trashed)
    assert {str(row["id"]) for row in rows["tea.Tasting"]} == set(versions)
    assert {str(row["id"]) for row in rows["tea.Tasting"] if row["deleted_at"]} == set(
        trashed
    )
    if rollback:
        assert name not in models
        return
    inventory["order"].remove(name)
    model = models.pop(name)
    assert model["table"] == "tea_purgedreceipt"
    assert set(model["fields"]) == {
        "id",
        "owner",
        "draft_id",
        "tasting_id",
        "fingerprint",
    }
    assert "one_purged_receipt" in model["options"]
    compare(storage["receipts"], rows.pop(name))
    field = models["tea.Tasting"]["fields"].pop("entry_version")
    assert field == "models.UUIDField(editable=False, null=True)"
    for row in rows["tea.Tasting"]:
        assert row.pop("entry_version") == versions[str(row["id"])]
    entries = report["http"]["trash"]["results"]
    assert {str(row["id"]): row.pop("entry_version") for row in entries} == trashed


def check_outbox(inventory, storage, rollback):
    expected = len(storage["receipts"])
    assert len(storage["outbox"]) == len(storage["counter"]) == expected
    if expected:
        (event,) = storage["outbox"]
        assert event["kind"] == "tasting" and event["position"] == 1
        assert UUID(event["reference"]) and event["expires"]
        assert storage["counter"] == [{"id": 1, "committed": 1, "delivered": 0}]
    for name, key, fields in (
        ("tea.RecoveryPosition", "counter", {"id", "committed", "delivered"}),
        ("tea.RemovalEvent", "outbox", {"position", "kind", "reference", "expires"}),
    ):
        if rollback:
            assert name not in inventory["models"]
            continue
        model = inventory["models"].pop(name)
        inventory["order"].remove(name)
        assert set(model["fields"]) == fields
        assert model["table"] == name.lower().replace(".", "_")
        compare(storage[key], inventory["rows"].pop(name))


def check_terms(inventory, storage, state, rollback):
    dismissal = "tea.TermsNoticeDismissal"
    if rollback:
        assert dismissal not in inventory["models"]
    else:
        model = inventory["models"].pop(dismissal)
        inventory["order"].remove(dismissal)
        assert model["table"] == "tea_termsnoticedismissal"
        assert set(model["fields"]) == {"id", "user", "version"}
        assert "terms_notice_once" in model["options"]
        assert inventory["rows"].pop(dismissal) == []
    name = "tea.TermsReceipt"
    (receipt,) = storage["terms"]
    assert receipt["user_id"] == state["owner"]
    assert receipt["kind"] == "terms" and receipt["locale"] == "en"
    assert (
        len(receipt["digest"]) == 64 and receipt["version"] and receipt["accepted_at"]
    )
    if rollback:
        assert name not in inventory["models"]
        return
    model = inventory["models"].pop(name)
    inventory["order"].remove(name)
    assert model["table"] == "tea_termsreceipt"
    assert set(model["fields"]) == {
        "id",
        "user",
        "kind",
        "locale",
        "version",
        "digest",
        "accepted_at",
    }
    assert "terms_once" in model["options"]
    compare(storage["terms"], inventory["rows"].pop(name))


def check_catalog(report, storage, rollback, translated):
    """Compare the new editions separately from the retained data."""
    inventory = report["inventory"]
    rows, models = inventory["rows"], inventory["models"]
    catalog = storage["catalog"]
    versions = rows["tea.WheelVersion"]
    nodes = rows["tea.CatalogNode"]
    ids = {row["seed"]: row["id"] for row in nodes}
    assert len(nodes) == len(ids) == 461
    assert len(catalog["new"]) == 291
    assert len(catalog["family"]) == 224
    assert len(catalog["aroma"]) == 237
    assert len(catalog["familyaroma"]) == 694
    assert len(catalog["wheelfamily"]) == 296
    assert [row["current_id"] for row in catalog["wheel"]] == [8, 2, 7, 5, 9, 10]
    assert catalog["default"] == catalog["wheel"][3]["id"]
    assert len(versions) == 10
    assert versions[4]["root"] == wheel_contract.shino_tree(ids.__getitem__)
    assert versions[2]["root"] == versions[1]["root"]
    assert versions[3]["root"] == wheel_contract.minimal_tree(ids.__getitem__)
    assert versions[5]["root"] == versions[3]["root"]
    assert versions[6]["root"] == versions[2]["root"]
    assert versions[7]["root"] == wheel_contract.flowing_tree(ids.__getitem__)
    assert versions[7]["revision"] == 3
    assert versions[8]["revision"] == 4
    assert versions[8]["root"] == versions[7]["root"]
    assert catalog["wheel"][4]["key"] == "cloudy-mountains"
    assert versions[9]["root"] == wheel_contract.citrus_tree(ids.__getitem__)
    assert versions[9]["revision"] == 5
    assert catalog["wheel"][5]["key"] == "citrus"

    if not rollback:
        assert rows["tea.Head"][0].pop("default_wheel_id") == catalog["default"]
        assert rows["tea.Head"][0].pop("hidden_choices") == []
        assert rows["tea.Head"][0].pop("picker_order") == {}
        models["tea.Head"]["fields"].pop("picker_order")
        models["tea.Head"]["fields"].pop("hidden_choices")
        models["tea.Head"]["fields"].pop("default_wheel")
        models["tea.CatalogNode"]["fields"].pop("standalone")
        models["tea.WheelVersion"]["fields"].pop("edition")
        models["tea.WheelVersion"]["fields"].pop("premium")
        for node in nodes:
            assert node.pop("standalone") == (node["id"] in catalog["new"])
        expected = [wheel_contract.ROOM] * 2 + [
            wheel_contract.LOTUS,
            wheel_contract.MINIMAL,
            wheel_contract.SHINO,
            wheel_contract.MINIMAL,
            wheel_contract.LOTUS,
            wheel_contract.FLOWING,
            wheel_contract.CLOUDY,
            wheel_contract.CITRUS,
        ]
        for version, edition in zip(versions, expected, strict=True):
            assert version.pop("edition") == edition
            assert version.pop("premium") == (6 <= version["id"] <= 8)
        for key in ("detail", "private"):
            assert report["http"][key]["wheel"].pop("edition") == wheel_contract.ROOM
        if translated:
            maps = rows["tea.WheelTranslation"]
            (lotus,) = [row for row in maps if row["version_id"] == 3]
            (room,) = [row for row in maps if row["version_id"] == 2]
            assert lotus["labels"] == room["labels"] and lotus["language"] == "cs"
            maps.remove(lotus)
            (paid,) = [row for row in maps if row["version_id"] == 7]
            assert paid["labels"] == room["labels"] and paid["language"] == "cs"
            maps.remove(paid)

    for name in ("Wheel", "Family", "Aroma", "WheelFamily", "FamilyAroma"):
        table = name.lower()
        storage[table] = new_permissions(rows, table)
        if not rollback:
            label = "tea." + name
            compare(rows.pop(label), catalog[table])
            assert models.pop(label)["table"] == "tea_" + table
            inventory["order"].remove(label)
            if name in ("Wheel", "Family", "Aroma"):
                assert inventory["admin"].pop(label) == f"/admin/tea/{table}/"
                inventory["admin_order"].remove(label)

    del versions[2:]
    del models["tea.WheelVersion"]["labels"][2:]
    labels = models["tea.CatalogNode"]["labels"]
    labels[:] = [
        label
        for node, label in zip(nodes, labels, strict=True)
        if node["id"] not in catalog["new"]
    ]
    nodes[:] = [node for node in nodes if node["id"] not in catalog["new"]]


def original_shape(report, state, *, translated=False, rollback=False):
    """Compare reviewed additions separately from historical rows."""
    inventory = report["inventory"]
    rows = inventory["rows"]
    storage = report.pop("storage")
    check_terms(inventory, storage, state, rollback)
    check_outbox(inventory, storage, rollback)
    check_lifecycles(inventory, storage, rollback)
    check_deletion_evidence(report, storage, rollback)
    if not rollback:
        fields = inventory["models"]["tea.Identity"]["fields"]
        assert fields.pop("premium_styles") == (
            "models.BooleanField(db_default=False, default=False)"
        )
        for identity in rows["tea.Identity"]:
            assert identity.pop("premium_styles") is False
        assert report["http"]["user"].pop("premium_styles") is False
    storage["identities"] = checked_identities(inventory, state)
    check_catalog(report, storage, rollback, translated)
    check_translations(report, translated)
    for model in (
        "wheeltranslation",
        "purgedreceipt",
        "recoveryposition",
        "removalevent",
        "termsreceipt",
        "termsnoticedismissal",
    ):
        storage[model] = new_permissions(rows, model)
    ledger = rows["migrations.Migration"]
    storage["migrations"] = []
    for migration in (
        "0010_czech_labels",
        "0011_wheel_translations",
        "0012_api_receipts",
        "0013_backfill_identities",
        "0014_lifecycle_version",
        "0015_identity_premium_styles",
        "0015_retention",
        "0016_terms_receipt",
        "0017_merge_styles_and_terms",
        wheel_contract.MIGRATION,
        wheel_contract.AVAILABILITY,
        wheel_contract.SHINO_MIGRATION,
        "0020_termsnoticedismissal",
        wheel_contract.MOUNTAINS,
        wheel_contract.MERGE_MIGRATION,
        wheel_contract.CATALOG_JOIN,
        wheel_contract.DEFAULT_MIGRATION,
        wheel_contract.CITRUS_MIGRATION,
        wheel_contract.COMBINED_MIGRATION,
        wheel_contract.FULL_CATALOG,
        wheel_contract.PICKER_ORDER,
    ):
        (entry,) = [v for v in ledger if v["app"] == "tea" and v["name"] == migration]
        ledger.remove(entry)
        storage["migrations"].append(entry)
    return report, storage


def check_purged_receipt(baseline, previous, current, pk):
    rows = baseline["inventory"]["rows"]
    (old,) = [row for row in rows["tea.Tasting"] if row["id"] == pk]
    (receipt,) = current["receipts"]
    assert type(receipt["id"]) is int and receipt["id"] > 0
    expected = {
        "id": receipt["id"],
        "tasting_id": pk,
        "draft_id": old["draft_id"],
        "owner_id": old["owner_id"],
        "fingerprint": old["fingerprint"],
    }
    versions = previous["versions"].copy()
    assert versions.pop(str(pk))
    generations = previous["lifecycles"].copy()
    assert generations.pop(str(pk))
    assert not previous["counter"] and not previous["outbox"]
    previous = previous | {"counter": current["counter"], "outbox": current["outbox"]}
    compare(
        previous
        | {"versions": versions, "lifecycles": generations, "receipts": [expected]},
        current,
    )


def check_writes(baseline, updated, state):
    """Allow one rating edit, one tea creation and one purge."""
    rows = baseline["inventory"]["rows"].copy()
    result = state["receipt"]["id"]
    removed = state["removed"]["id"]
    rows["tea.Tasting"] = [
        row | {"rating": 5} if row["id"] == result else row
        for row in rows["tea.Tasting"]
        if row["id"] != removed
    ]
    groups = rows["tea.ObservationGroup"]
    (group,) = [row for row in groups if row["tasting_id"] == removed]
    rows["tea.ObservationGroup"] = [row for row in groups if row != group]
    rows["tea.Pick"] = [
        row for row in rows["tea.Pick"] if row["group_id"] != group["id"]
    ]
    extra = {
        "id": rows["tea.Tea"][-1]["id"] + 1,
        "owner_id": state["owner"],
        "type_id": 1,
        "name": "Young",
        "producer": "",
        "year": None,
        "archived_at": None,
    }
    rows["tea.Tea"] = [*rows["tea.Tea"], extra]
    compare(rows, updated["inventory"]["rows"])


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


def check_merge_paths(root):
    source = Path(__file__).with_name("merge_upgrade.py").read_text()
    for history in ("STYLES", "LAUNCH"):
        with compatibility.fresh_stack(root) as candidate:
            output = candidate.python(source + f"\ncheck_history({history})\n")
            print(output.strip())


def check(root):
    with (
        compatibility.original(root) as original,
        compatibility.fresh_stack(original) as before,
        compatibility.fresh_stack(root) as candidate,
    ):
        before.manage("migrate", "--noinput")
        before.manage("seed_wheel")
        state = probe(before, "populate")
        baseline = probe(before, "baseline", state)
        clone(before, candidate)
        candidate.manage("migrate", "--noinput")
        # Before the first Citrus seed, verify both rollback boundaries.
        # Reversing 0019 drops the hidden choices field.
        candidate.manage("migrate", "tea", wheel_contract.MIGRATION, "--noinput")
        # A schema downgrade must fail before removing any catalog data.
        try:
            candidate.manage(
                "migrate", "tea", "0017_merge_styles_and_terms", "--noinput"
            )
        except subprocess.CalledProcessError as error:
            if (
                "IrreversibleError" not in error.stderr
                or "0018_wheel_catalog" not in error.stderr
            ):
                raise
            print("Refused destructive catalog rollback. Checking retained data.")
        else:
            raise AssertionError("Reversed the published wheel catalog.")
        candidate.manage("migrate", "--noinput")
        candidate.manage("seed_wheel")
        try:
            candidate.manage("migrate", "tea", wheel_contract.MIGRATION, "--noinput")
        except subprocess.CalledProcessError as error:
            if (
                "IrreversibleError" not in error.stderr
                or wheel_contract.FULL_CATALOG not in error.stderr
            ):
                raise
            print("Refused to drop visibility decisions after Citrus publication.")
        else:
            raise AssertionError("Reversed the published Citrus catalog.")
        # The additive order field can reverse before the Citrus guard.
        candidate.manage("migrate", "--noinput")
        migrated, evidence = original_shape(probe(candidate, "review", state), state)
        compare(baseline, migrated)
        assert not evidence["receipts"]
        state["versions"] = {
            key: value for key, value in evidence["versions"].items() if value
        }
        assert len(state["versions"]) == 2
        assert len(evidence["lifecycles"]) == 5
        print("Distinct generations on active, shared and trashed tastings.")
        print("Three identities added, two entries versioned, legacy writes denied.")
        import_labels(candidate)
        translated, checked = original_shape(
            probe(candidate, "read", state), state, translated=True
        )
        compare(baseline, translated)
        compare(evidence, checked)
        print("Original data, sessions, links, draft and model inventory match.")
        print("Rejected the legacy cursor and verified the equivalent v2 page.")
        report = probe(candidate, "write", state)
        counts = {key: len(rows) for key, rows in report["inventory"]["rows"].items()}
        updated, confirmed = original_shape(report, state, translated=True)
        check_purged_receipt(baseline, evidence, confirmed, state["removed"]["id"])
        check_writes(baseline, updated, state)
        assert updated["http"]["detail"]["rating"] == 5
        print("Confirmed purge and exact replay preserved the original receipt.")
        with compatibility.fresh_stack(original) as rollback:
            clone(candidate, rollback)
            rollback.compose(
                "exec",
                "-T",
                "db",
                "psql",
                "-X",
                "-U",
                "tea",
                "tea",
                "-c",
                "ALTER DATABASE tea SET default_transaction_read_only = on",
            )
            previous, retained = original_shape(
                probe(rollback, "rollback", state), state, rollback=True
            )
            compare(updated, previous)
            compare(confirmed, retained)
            print("Read-only rollback retained generations, versions and receipts.")
        return counts


if __name__ == "__main__":
    try:
        root = Path(__file__).resolve().parents[2]
        with compatibility.fresh_stack(root) as stock:
            stock.manage("migrate", "--noinput")
            assert probe(stock, "flowing")
            print("Verified both wheel upgrades, history, grants, retry and rollback.")
        check_merge_paths(root)
        counts = check(root)
    except subprocess.SubprocessError as error:
        # Keep database output and signed state out of the report.
        sys.exit(f"Check the disposable database ({type(error).__name__}).")
    print("Candidate row counts before read-only rollback", counts)
