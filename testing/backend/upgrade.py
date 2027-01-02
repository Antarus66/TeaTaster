"""Check changes in both directions on disposable copies."""

import json
import subprocess
import sys
from collections import Counter
from pathlib import Path
from uuid import UUID

import compatibility
import wheel_contract
from vocabulary import reconcile


def probe(stack, action, state=None):
    program = Path(__file__).with_name("upgrade_probe.py").read_text()
    return json.loads(stack.python(program + f"\nmain({action!r},{state!r})\n"))


def membership_probe(stack, action, identity, invitation_id=None):
    program = Path(__file__).with_name("membership_upgrade_probe.py").read_text()
    return json.loads(
        stack.python(program + f"\nmain({action!r},{identity!r},{invitation_id!r})\n")
    )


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


def check_membership(catalog, nodes, ids, versions, ready):
    assert len(nodes) == len(ids) == (280 if ready else 170)
    assert len(catalog["new"]) == (110 if ready else 0)
    assert len(catalog["family"]) == (76 if ready else 28)
    descriptors = catalog["sensorydescriptor"]
    assert (
        len(descriptors)
        == len({row["key"] for row in descriptors})
        == (204 if ready else 142)
    )
    assert {row["descriptor_type"] for row in descriptors} == {
        "aroma",
        "taste",
        "texture",
        "character",
    }
    assert len(catalog["familymembership"]) == (270 if ready else 142)
    assert not catalog["membershiparchive"]
    if ready:
        assert not catalog["wheelfamily"]
    else:
        assert len(catalog["wheelfamily"]) == 28
        assert all(
            row["wheel_id"] == catalog["default"] for row in catalog["wheelfamily"]
        )
    assert len(catalog["placement"]) == (76 if ready else 28)
    assert len(catalog["compositionversion"]) == (2 if ready else 0)
    assert {row["name"] for row in catalog["composition"]} == {"TeaWheel", "TeaRoom"}
    assert not catalog["wheeloperation"]
    assert not catalog["descriptordecision"]
    assert all(row["canonical_id"] is None for row in descriptors)
    assert all(
        row["source_descriptor_id"] is None for row in catalog["familymembership"]
    )
    wheels = catalog["wheel"]
    assert len(wheels) == len(catalog["wheelname"]) == (9 if ready else 1)
    assert catalog["default"] == next(
        w["id"] for w in wheels if w["key"] == ("shino" if ready else "room")
    )
    assert len(versions) == (11 if ready else 2)
    return wheels


def check_version_fields(models, versions):
    version_model = models["tea.WheelVersion"]
    fields = version_model["fields"]
    assert fields.pop("legacy_root") == "models.JSONField(db_column='root', null=True)"
    fields["root"] = "models.JSONField()"
    assert "one_publication_source" in version_model["options"]
    version_model["options"] = "{'constraints': [], 'indexes': []}"
    for field in ("shared", "issuer", "overrides"):
        fields.pop(field)
    for version in versions:
        version["root"] = version.pop("legacy_root")
        if version["id"] <= 2:
            assert version.pop("issuer_id") is None
            assert version.pop("shared_id") is None
            assert not version.pop("overrides")


def check_publications(catalog, versions, rows, ready, ids, wheels, rollback):
    room = next(w for w in wheels if w["key"] == "room")
    assert room["composition_id"] == "TeaRoom"
    head = rows["tea.Head"][0]
    assert head["current_id"] == room["current_id"]
    head["current_id"] = 2
    if not ready:
        assert room["current_id"] == 2
        return
    assert [row["composition_id"] for row in wheels].count("TeaWheel") == 8
    roots = {r["composition_id"]: r for r in catalog["compositionversion"]}
    assert roots["TeaWheel"]["root"] == wheel_contract.standard_tree(ids.__getitem__)
    assert len(roots["TeaRoom"]["root"]["children"]) == 16
    issued = {row["id"]: row for row in versions[2:]}
    assert set(issued) == {wheel["current_id"] for wheel in wheels}
    for wheel in wheels:
        publication = issued[wheel["current_id"]]
        assert publication["root"] is None
        if not rollback:
            assert publication["edition"]["key"] == wheel["key"]
            assert publication["issuer_id"] == wheel["id"]
            assert publication["shared_id"] == roots[wheel["composition_id"]]["id"]


def membership_tuple(family, descriptor, position, labels):
    return family, descriptor, position, json.dumps(labels, sort_keys=True)


def expected_memberships(source, ids, ready):
    """Derive expectations from the old rows and reviewed artwork."""
    reference = {row["id"] for row in source["family"] if not row["standalone"]}
    original = {
        row["id"]: membership_tuple(
            row["family_id"], row["aroma_id"], row["position"], row["labels"]
        )
        for row in source["familyaroma"]
        if row["family_id"] in reference
    }
    assert len(original) == 142
    expected = list(original.values())
    if ready:
        for branch in wheel_contract.standard_tree(ids.__getitem__)["children"]:
            for group in branch["children"]:
                for position, entry in enumerate(group["children"]):
                    labels = {key: entry[key] for key in ("en", "ua", "cs")}
                    expected.append(
                        membership_tuple(group["id"], entry["id"], position, labels)
                    )
    return original, expected


def check_context(occurrence, source):
    for field in ("ring", "color", "retired"):
        assert occurrence[field] == source[field], (field, source["key"])


def check_projection(source, catalog, ready):
    """Check standalone defaults and dormant source fields."""
    nodes = {row["id"]: row for row in catalog["catalognode"]}
    original = {}
    for table in ("family", "sensorydescriptor"):
        rows = {item["id"]: item for item in catalog[table]}
        for item in source[table]:
            if item["standalone"]:
                assert item["id"] not in rows
                continue
            original[item["id"]] = item
            expected = item.copy()
            expected.pop("parent_id")
            if table == "sensorydescriptor":
                expected["canonical_id"] = None
            defaults = {
                field: expected.pop(field) for field in ("position", "ring", "color")
            }
            expected["editor_defaults"] = defaults if item["standalone"] else {}
            if ready and expected["cs"] is None:
                expected["cs"] = nodes[item["id"]]["cs"]
                assert expected["cs"]
            compare(expected, rows[item["id"]])
    for node in source["catalognode"]:
        if node["id"] in original:
            row = nodes[node["id"]]
            if ready and node["cs"] is None:
                node = node | {"cs": row["cs"]}
            compare(node, row)
    return original


def check_placements(placements, source, ids, ready):
    expected = {}
    for row in source["family"]:
        if not row["standalone"]:
            expected[row["id"]] = ("TeaRoom", row["parent_id"], row["position"])
    if ready:
        tree = wheel_contract.standard_tree(ids.__getitem__)
        for index, row in enumerate(tree["children"]):
            expected[row["id"]] = ("TeaWheel", None, index)
            for position, group in enumerate(row["children"]):
                expected[group["id"]] = ("TeaWheel", row["id"], position)
    actual = {}
    for row in placements.values():
        assert not row["labels"] and row["legacy_parent_id"] is None
        parent = row["parent_id"]
        if parent is not None:
            parent = placements[parent]["family_id"]
        actual[row["family_id"]] = (row["composition_id"], parent, row["position"])
    assert len(placements) == len(actual)
    compare(expected, actual)


def reconciled_memberships(catalog, source, ids, ready):
    placements = {row["id"]: row for row in catalog["placement"]}
    original = check_projection(source, catalog, ready)
    check_placements(placements, source, ids, ready)
    for group in placements.values():
        if group["family_id"] in original:
            check_context(group, original[group["family_id"]])
    assert Counter(row["composition_id"] for row in placements.values()) == Counter(
        TeaRoom=28, TeaWheel=48 if ready else 0
    )
    active = set()
    for member in catalog["familymembership"]:
        group = placements[member["placement_id"]]
        if group["composition_id"] == "TeaRoom":
            check_context(member, original[member["descriptor_id"]])
        assert not group["legacy_parent_id"] and not group["legacy_wheel_id"]
        if group["composition_id"]:
            active.add(member["descriptor_id"])
        yield (
            member["id"],
            membership_tuple(
                group["family_id"],
                member["descriptor_id"],
                member["position"],
                member["labels"],
            ),
        )
    assert len(active) == (204 if ready else 142)


def check_vocabulary(inventory, storage, rollback, source, ready):
    rows, models = inventory["rows"], inventory["models"]
    nodes = rows["tea.CatalogNode"]
    catalog = storage["catalog"]
    ids = {row["seed"]: row["id"] for row in nodes}
    original, expected = expected_memberships(source, ids, ready)
    actual = list(reconciled_memberships(catalog, source, ids, ready))
    by_id = dict(actual)
    assert len(by_id) == len(actual) == len(expected)
    compare(original, {key: by_id[key] for key in original})
    reconcile(
        nodes,
        [v["id"] for v in catalog["family"]],
        [v["id"] for v in catalog["sensorydescriptor"]],
        [v["node_id"] for v in rows["tea.Pick"]],
        list(by_id.values()),
        expected,
    )
    storage["aroma"] = new_permissions(rows, "aroma")
    if not rollback:
        assert models.pop("tea.Aroma")["table"] == "tea_sensorydescriptor"
        inventory["order"].remove("tea.Aroma")
        compare(rows.pop("tea.Aroma"), catalog["sensorydescriptor"])
        assert inventory["admin"].pop("tea.Aroma") == "/admin/tea/aroma/"
        inventory["admin_order"].remove("tea.Aroma")
        pick = models["tea.Pick"]["fields"]
        assert "tea.sensorydescriptor" in pick["node"]
        pick["node"] = pick["node"].replace("tea.sensorydescriptor", "tea.catalognode")
        assert "managed" in models["tea.CatalogNode"]["options"]
        models["tea.CatalogNode"]["options"] = "{'constraints': [], 'indexes': []}"


def check_catalog(report, storage, rollback, translated, source):
    """Compare the new editions separately from the retained data."""
    inventory = report["inventory"]
    rows, models = inventory["rows"], inventory["models"]
    catalog = storage["catalog"]
    versions = rows["tea.WheelVersion"]
    nodes = rows["tea.CatalogNode"]
    ids = {row["seed"]: row["id"] for row in nodes}
    ready = translated or rollback
    wheels = check_membership(catalog, nodes, ids, versions, ready)
    check_vocabulary(inventory, storage, rollback, source, ready)
    if not rollback:
        check_version_fields(models, versions)
    check_publications(catalog, versions, rows, ready, ids, wheels, rollback)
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
        for version in versions[:2]:
            assert version.pop("edition") == wheel_contract.ROOM
            assert not version.pop("premium")
        for key in ("detail", "private"):
            assert report["http"][key]["wheel"].pop("edition") == wheel_contract.ROOM

    for name in (
        "Wheel",
        "Family",
        "SensoryDescriptor",
        "WheelFamily",
        "FamilyAroma",
        "FamilyMembership",
        "MembershipArchive",
        "DescriptorDecision",
        "Composition",
        "Placement",
        "CompositionVersion",
        "WheelName",
        "WheelOperation",
    ):
        table = name.lower()
        storage[table] = new_permissions(rows, table)
        if not rollback:
            label = "tea." + name
            physical = {
                "familyaroma": "familymembership",
                "wheelfamily": "placement",
            }.get(table, table)
            compare(
                rows.pop(label),
                catalog["familymembership" if name == "FamilyAroma" else table],
            )
            assert models.pop(label)["table"] == "tea_" + physical
            inventory["order"].remove(label)
            if name in ("Wheel", "Family", "Aroma", "Composition"):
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


def check_room_profiles(timeline, state):
    """Verify the v2 profile data before comparing the v1 timeline."""
    faces = timeline.pop("profile_faces")
    assert len(faces) == 2
    assert {face["publication_id"] for face in faces} == {1, 2}
    for face in faces:
        assert face["edition"] == wheel_contract.ROOM
        assert face["drawing"]["slots"]
    for row in timeline["results"]:
        source = (
            state["draft"] if row["id"] == state["receipt"]["id"] else state["pending"]
        )
        assert row.pop("profile") == {
            "publication_id": source["wheel"],
            "groups": source["groups"],
        }


def check_account_membership(inventory, storage, report, rollback):
    """Check new membership records before comparing the legacy inventory."""
    rows = inventory["rows"]
    models = inventory["models"]
    names = (
        "SubscriptionPlan",
        "MembershipGrant",
        "MembershipInvitation",
        "InvitationProof",
    )
    for name in names:
        table = name.lower()
        storage["membership_" + table] = new_permissions(rows, table)
        label = "tea." + name
        if rollback:
            assert label not in models
            continue
        model = models.pop(label)
        inventory["order"].remove(label)
        assert model["table"] == "tea_" + table
        records = rows.pop(label)
        if name == "SubscriptionPlan":
            plans = {row["key"]: row for row in records}
            assert set(plans) == {"free", "lover", "master"}
            assert plans["free"]["benefits"] == []
            assert plans["lover"]["benefits"] == ["premium_wheels"]
            assert plans["master"]["benefits"] == ["premium_wheels"]
        else:
            assert not records
    if not rollback:
        user = report["http"]["user"]
        assert user.pop("premium_styles") is False
        membership = user.pop("membership")
        assert membership == {
            "key": "free",
            "name": "Free",
            "benefits": [],
            "ends_at": None,
            "fallback": None,
        }
        assert "premium_styles" not in models["tea.Identity"]["fields"]
        assert all(
            "premium_styles" not in identity for identity in rows["tea.Identity"]
        )


def original_shape(report, state, source, *, translated=False, rollback=False):
    """Compare reviewed additions separately from historical rows."""
    inventory = report["inventory"]
    rows = inventory["rows"]
    storage = report.pop("storage")
    check_terms(inventory, storage, state, rollback)
    check_outbox(inventory, storage, rollback)
    check_lifecycles(inventory, storage, rollback)
    check_deletion_evidence(report, storage, rollback)
    if not rollback:
        # Check app order around the headless configuration.
        installed = inventory["apps"]
        after_account = installed.index("allauth.account") + 1
        assert installed.pop(after_account) == "allauth.headless"
        check_room_profiles(report["http"]["timeline"], state)
    check_account_membership(inventory, storage, report, rollback)
    storage["identities"] = checked_identities(inventory, state)
    check_catalog(report, storage, rollback, translated, source)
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
        wheel_contract.SHARED,
        wheel_contract.ILLUSTRATED,
        wheel_contract.NAMED,
        wheel_contract.VOCABULARY,
        wheel_contract.MEMBERSHIPS,
        wheel_contract.DECISIONS,
        wheel_contract.SQUASH,
        wheel_contract.DROP,
        "0033_subscriptionplan_membershipgrant_and_more",
        "0034_seed_subscription_plans",
        "0035_remove_identity_premium_styles",
        "0036_alter_subscriptionplan_benefits",
        "0037_invitationproof",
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


def review_inventory(stack, catalog):
    """Check audit totals using the physical sources independently."""
    groups = {row["id"]: row["composition_id"] for row in catalog["placement"]}
    active = {"TeaRoom": set(), "TeaWheel": set()}
    for member in catalog["familymembership"]:
        active[groups[member["placement_id"]]].add(member["descriptor_id"])
    both = active["TeaRoom"] & active["TeaWheel"]
    present = active["TeaRoom"] | active["TeaWheel"]
    assert not catalog["membershiparchive"]
    physical = {row["id"] for row in catalog["sensorydescriptor"]}
    assert present == physical
    assert (len(physical), len(both)) == (204, 66)
    audit = json.loads(stack.manage("review_descriptors", "audit"))
    assert not audit["decisions"] and set(audit["descriptors"]) == physical
    summary = audit["summary"]
    assert summary["physical"] == summary["canonical"] == len(physical)
    assert summary["active"] == len(present) and summary["aliases"] == 0
    assert summary["shared"] == len(both)
    assert summary["historical_only"] == 0
    assert summary["collections"] == {key: len(rows) for key, rows in active.items()}
    compare(audit, json.loads(stack.manage("review_descriptors", "audit")))


def squash_probe(stack, *, historical=False):
    source = Path(__file__).with_name("squash_probe.py").read_text()
    action = (
        f"bootstrap_legacy({wheel_contract.MIGRATION!r})"
        if historical
        else "check_squash()"
    )
    output = stack.python(source + f"\n{action}\n")
    if output.strip():
        print(output.strip())


def check_merge_paths(root):
    source = Path(__file__).with_name("merge_upgrade.py").read_text()
    for history in ("STYLES", "LAUNCH"):
        with compatibility.fresh_stack(root) as candidate:
            output = candidate.python(source + f"\ncheck_history({history})\n")
            print(output.strip())
    with compatibility.fresh_stack(root) as candidate:
        squash_probe(candidate)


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
        squash_probe(candidate, historical=True)
        candidate.manage("migrate", "tea", wheel_contract.NAMED, "--noinput")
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
        candidate.manage("migrate", "tea", wheel_contract.VOCABULARY, "--noinput")
        source = probe(candidate, "sources")
        preview = json.loads(candidate.manage("audit_memberships"))
        assert preview["source_links"] == 422 and preview["legacy_families"] == 132
        compare(source, probe(candidate, "sources"))
        candidate.manage("migrate", "--noinput")
        candidate.manage("seed_wheel")
        migrated, evidence = original_shape(
            probe(candidate, "review", state), state, source
        )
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
        candidate.manage("seed_wheel")
        candidate.manage("seed_wheel")
        before_refusal = membership_probe(candidate, "create", state["identity"])
        # With the replacement now active, the last visible predecessor
        # is 0017. Targeting a replaced node replays both model states.
        try:
            candidate.manage(
                "migrate", "tea", "0017_merge_styles_and_terms", "--noinput"
            )
        except subprocess.CalledProcessError as error:
            if "Restore matched backup or use forward recovery." not in error.stderr:
                raise
            print("Refused lossy membership rollback before restoring the old schema.")
        else:
            raise AssertionError("Reversed the shared catalog.")
        after_refusal = membership_probe(
            candidate, "delete", state["identity"], before_refusal["invitation"]
        )
        compare(before_refusal, after_refusal)
        print("Refused rollback retained the invitation proof and migration ledger.")
        candidate.manage("migrate", "--noinput")
        translated, checked = original_shape(
            probe(candidate, "read", state), state, source, translated=True
        )
        compare(baseline, translated)
        compare(evidence | {"catalog": checked["catalog"]}, checked)
        evidence = checked
        review_inventory(candidate, evidence["catalog"])
        print("Original data, sessions, links, draft and model inventory match.")
        print("Rejected the legacy cursor and verified the equivalent v2 page.")
        report = probe(candidate, "write", state)
        counts = {key: len(rows) for key, rows in report["inventory"]["rows"].items()}
        updated, confirmed = original_shape(report, state, source, translated=True)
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
                probe(rollback, "rollback", state), state, source, rollback=True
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
            print("Verified direct wheel installation, repeat seeding and retry.")
        check_merge_paths(root)
        counts = check(root)
    except subprocess.SubprocessError as error:
        # Keep database output and signed state out of the report.
        sys.exit(f"Check the disposable database ({type(error).__name__}).")
    print("Candidate row counts before read-only rollback", counts)
