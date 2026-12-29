"""Reconcile editable sources before removing the old family links."""

from collections import Counter, defaultdict
from dataclasses import dataclass, field

from django.core.exceptions import ValidationError
from django.core.management.color import no_style
from django.db import connection, transaction

from ..adapters import vocabulary_key
from ..queries import read_migration_fixture
from ..snapshots import project_root, source_id

ARCHIVE = "minimalist-v1"
REFERENCE = "TeaRoom"
STANDARD = "TeaWheel"
LANGUAGES = ("en", "ua", "cs")


def _style(row):
    return {key: row[key] for key in ("color", "ring", "retired")}


def _labels(row):
    return {key: row[key] for key in LANGUAGES}


def _fail(identity):
    raise ValidationError(f"Review unresolved family or membership {identity}.")


@dataclass
class SourcePlan:
    """The old schema allows a single placement per family."""

    groups: dict = field(default_factory=dict)
    parents: dict = field(default_factory=dict)
    members: dict = field(default_factory=lambda: defaultdict(list))
    legacy_families: int = 0

    def add_group(self, family, placement):
        key = family["id"]
        scope = placement.get("composition_id")
        parent = placement.get("legacy_parent_id", placement.get("parent_id"))
        position = placement.get("position")
        if not family["standalone"]:
            source = (REFERENCE, family["parent_id"], family["position"])
            if placement and (scope, parent, position) != source:
                _fail(key)
            scope, parent, position = source
        elif scope == REFERENCE or family["parent_id"] is not None:
            _fail(key)
        self.groups[key] = dict(
            id=placement.get("id"),
            family_id=key,
            composition_id=scope,
            position=position,
            labels={},
            **_style(family),
        )
        self.parents[key] = parent

    def add_link(self, family_id, descriptor, link):
        if family_id not in self.groups:
            _fail(family_id)
        position = link.get("position", descriptor["position"])
        if self.groups[family_id]["composition_id"] == REFERENCE and (
            descriptor["standalone"]
            or descriptor["parent_id"] != family_id
            or descriptor["position"] != position
        ):
            _fail(link.get("id", descriptor["id"]))
        self.members[family_id].append(
            dict(
                id=link.get("id"),
                descriptor_id=descriptor["id"],
                position=position,
                labels=link.get("labels", {}),
                **_style(descriptor),
            )
        )

    def restore_reference(self, descriptors):
        present = {
            (family, item["descriptor_id"])
            for family, members in self.members.items()
            for item in members
        }
        for item in descriptors:
            parent = item["parent_id"]
            if item["standalone"] or (parent, item["id"]) in present:
                continue
            if parent is None:
                self.groups[None] = dict(
                    id=None,
                    family_id=None,
                    composition_id=REFERENCE,
                    position=None,
                    ring="",
                    color="",
                    labels={},
                    retired=False,
                )
                self.parents[None] = None
            if self.groups.get(parent, {}).get("composition_id") != REFERENCE:
                _fail(item["id"])
            self.add_link(parent, item, {})

    def validate(self):
        slots = set()
        for key, group in self.groups.items():
            parent = self.parents[key]
            scope = group["composition_id"]
            visited = {key}
            while parent is not None:
                if parent in visited or parent not in self.groups:
                    _fail(key)
                if not scope or self.groups[parent]["composition_id"] != scope:
                    _fail(key)
                visited.add(parent)
                parent = self.parents[parent]
            if key is not None and scope:
                _reserve(slots, (scope, self.parents[key], group["position"]), key)
        for key, members in self.members.items():
            choices = set()
            for member in members:
                pk = member["descriptor_id"]
                _reserve(choices, pk, pk)
                scope = self.groups[key]["composition_id"]
                _reserve(slots, (scope, key, member["position"]), pk)


def _reserve(used, value, identity):
    if value in used:
        _fail(identity)
    used.add(value)


def plan_sources(families, descriptors, placements, links):
    """Build the same lossless plan for preview and migration."""
    plan = SourcePlan()
    placed = {p["family_id"]: p for p in placements}
    if len(placed) != len(placements):
        raise ValidationError("Multiple placement owners for a source family.")
    for family in families:
        plan.add_group(family, placed.pop(family["id"], {}))
    if placed:
        _fail(next(iter(placed)))
    choices = {d["id"]: d for d in descriptors}
    seen = set()
    for link in links:
        _reserve(seen, link["id"], link["id"])
        if link["aroma_id"] not in choices:
            _fail(link["id"])
        plan.add_link(link["family_id"], choices[link["aroma_id"]], link)
    plan.restore_reference(descriptors)
    plan.validate()
    return plan


def _records(registry, model):
    return registry.get_model("tea", model).objects.order_by("pk").values()


def _source_plan(registry):
    active = _records(registry, "Composition").filter(current_id__isnull=False)
    groups = _records(registry, "WheelFamily")
    if active.exists() and groups.exists():
        _fail(groups.first()["id"])
    plan = plan_sources(
        list(_records(registry, "Family")),
        list(_records(registry, "SensoryDescriptor")),
        list(_records(registry, "Placement")),
        list(_records(registry, "FamilyAroma")),
    )
    plan.legacy_families = groups.count()
    return plan


def _summary(plan, payload):
    links = [row for rows in plan.members.values() for row in rows]
    archived = {f["id"] for f in payload["families"]} if payload else set()
    routes = []
    for key, members in plan.members.items():
        scope = plan.groups[key]["composition_id"]
        target = ARCHIVE if str(key) in archived else scope or "draft"
        for member in members:
            routes.append(
                {
                    **member,
                    "family": str(key),
                    "target": target,
                    "descriptor_id": str(member["descriptor_id"]),
                }
            )
    return {
        "placements": len(plan.groups) - len(archived),
        "legacy_families": plan.legacy_families,
        "links_by_target": dict(Counter(row["target"] for row in routes)),
        "archived": sum(row["target"] == ARCHIVE for row in routes),
        "archived_families": len(archived),
        "versions": payload["versions"] if payload else [],
        "dispositions": source_id(routes),
        "source_links": sum(row["id"] is not None for row in links),
        "restored_reference": sum(row["id"] is None for row in links),
        "drafts": sum(g["composition_id"] is None for g in plan.groups.values())
        - len(archived),
        "active_ids": len(
            {
                row["descriptor_id"]
                for key, rows in plan.members.items()
                if plan.groups[key]["composition_id"]
                for row in rows
            }
        ),
    }


def _preview_archive(registry, plan):
    if _can_archive(registry):
        groups, descriptors = _draft_sources(registry, plan)
        return _candidate(registry, groups, descriptors)
    return None


def audit(registry):
    """Inspect the original 0029 schema without DDL or data writes."""
    plan = _source_plan(registry)
    return _summary(plan, _preview_archive(registry, plan))


def _place(registry, plan):
    model = registry.get_model("tea", "Placement")
    rows = {key: model(**data) for key, data in plan.groups.items()}
    model.objects.bulk_create([row for row in rows.values() if row.pk is None])
    for key, row in rows.items():
        parent = plan.parents[key]
        row.parent_id = rows[parent].pk if parent is not None else None
        row.legacy_parent_id = None
    model.objects.bulk_update(
        rows.values(), ["parent", "legacy_parent", "color", "ring", "retired", "labels"]
    )
    _verify_rows(model, rows.values())
    return rows


def _restore_links(registry, plan, rows):
    model = registry.get_model("tea", "FamilyMembership")
    original, restored = [], []
    for key, links in plan.members.items():
        for data in links:
            link = model(placement_id=rows[key].pk, **data)
            (restored if link.pk is None else original).append(link)
    model.objects.bulk_create(original)
    # Reserve the imported link IDs before inserting pruned members.
    with connection.cursor() as cursor:
        for statement in connection.ops.sequence_reset_sql(no_style(), [model]):
            cursor.execute(statement)
    model.objects.bulk_create(restored)
    _verify_rows(model, original + restored)


def _verify_rows(model, rows):
    expected = {item.pk: item for item in rows}
    actual = model.objects.in_bulk()
    if len(expected) != len(rows) or set(expected) != set(actual):
        raise ValidationError(f"Unaccounted source rows for {model.__name__}.")
    for pk, link in expected.items():
        if any(
            getattr(link, column.attname) != getattr(actual[pk], column.attname)
            for column in model._meta.concrete_fields
        ):
            _fail(pk)


@transaction.atomic
def upgrade(registry):
    """Run on the locked schema before dropping sources."""
    plan = _source_plan(registry)
    preview = _preview_archive(registry, plan)
    rows = _place(registry, plan)
    _restore_links(registry, plan, rows)
    payload = archive_minimalist(registry)
    if preview != payload:
        raise ValidationError("Minimalist archive differs from the source plan.")
    return _summary(plan, payload)


def _archived_group(placement, family):
    defaults = family.get("editor_defaults", {})
    return {
        "id": str(family["id"]),
        "key": family["key"],
        "seed": family["seed"],
        "position": family.get("position", defaults.get("position")),
        "labels": _labels(family) | placement["labels"],
        **_style(placement),
        "members": [],
    }


def _draft_sources(registry, plan=None):
    if plan is None:
        drafts = _records(registry, "Placement").filter(
            composition_id=None,
            family__seed__startswith="minimal-family-",
            family__standalone=True,
            legacy_wheel_id=None,
        )
        members = (
            _records(registry, "FamilyMembership")
            .filter(placement_id__in=drafts.values("pk"))
            .order_by("placement_id", "position")
        )
    else:
        drafts = [
            group | {"id": key}
            for key, group in plan.groups.items()
            if group["composition_id"] is None
        ]
        members = [
            link | {"placement_id": draft["id"]}
            for draft in drafts
            for link in sorted(
                plan.members.get(draft["id"], ()), key=lambda row: row["position"]
            )
        ]
    families = {f["id"]: f for f in _records(registry, "Family")}
    groups = {
        row["id"]: _archived_group(row, families[row["family_id"]])
        for row in drafts
        if (families[row["family_id"]]["seed"] or "").startswith("minimal-family-")
    }
    descriptors = {str(d["id"]): d for d in _records(registry, "SensoryDescriptor")}
    for item in members:
        if item["placement_id"] not in groups:
            continue
        descriptor = descriptors[str(item["descriptor_id"])]
        groups[item["placement_id"]]["members"].append(
            {
                "id": item["id"],
                "descriptor_id": str(descriptor["id"]),
                "key": descriptor["key"],
                "seed": descriptor["seed"],
                "position": item["position"],
                "labels": item["labels"],
                **_style(item),
            }
        )
    return groups, descriptors


def _stock_aliases(families, descriptors):
    # Original Czech supplements set cs on every shared note, even
    # where equal. Fresh seeds record differences only.
    modes = {False, True}
    for family in families:
        for item in family["members"]:
            descriptor = descriptors[item["descriptor_id"]]
            local = item["labels"]
            sparse = {k: v for k, v in local.items() if v != descriptor.get(k)}
            czech = sparse
            if not descriptor["standalone"]:
                czech = sparse | {"cs": local.get("cs", descriptor["cs"])}
            if local != sparse:
                modes.discard(False)
            if local != czech:
                modes.discard(True)
    return bool(modes)


def _stock_children(family, seed, descriptors):
    if len(family["members"]) != len(seed["notes"]):
        return None
    children = []
    pairs = zip(family["members"], seed["notes"], strict=True)
    for position, (member, note) in enumerate(pairs):
        descriptor = descriptors[member["descriptor_id"]]
        effective = _labels(descriptor) | member["labels"]
        if (
            member["seed"] != note["id"]
            or member["key"] != vocabulary_key("leaf", note["id"], descriptor["id"])
            or member["position"] != position
            or effective != _labels(note)
            or member["retired"]
            or member["ring"]
            or member["color"]
        ):
            return None
        children.append(
            dict(id=member["descriptor_id"], kind="leaf", color="", **effective)
        )
    return children


def _stock_root(families, descriptors):
    seeds = read_migration_fixture("minimalist")
    if len(families) != 16 or len(seeds) != len(families):
        return None
    if not _stock_aliases(families, descriptors):
        return None
    branches = []
    for index, (family, seed) in enumerate(zip(families, seeds, strict=True)):
        if (
            family["seed"] != f"minimal-family-{index}"
            or family["key"] != vocabulary_key("category", family["seed"], family["id"])
            or family["position"] != index
            or family["color"] != seed["color"]
            or family["retired"]
            or family["ring"]
            or family["labels"] != _labels(seed)
        ):
            return None
        choices = _stock_children(family, seed, descriptors)
        if choices is None:
            return None
        branches.append(
            dict(
                id=family["id"],
                kind="category",
                color=seed["color"],
                children=choices,
                **family["labels"],
            )
        )
    if sum(len(group["children"]) for group in branches) != 144:
        return None
    return {"color": "white", "children": branches}


def stock_payload(registry, families, descriptors):
    """Require the seed and a matching frozen publication."""
    root = _stock_root(families, descriptors)
    if not root:
        return None
    versions = _records(registry, "WheelVersion").filter(
        edition__key="minimal",
        edition__style="minimalist",
        edition__artwork_version=1,
        revision=1,
        legacy_root__isnull=False,
    )
    supplements = defaultdict(list)
    for row in _records(registry, "WheelTranslation").filter(
        version_id__in=versions.values("id")
    ):
        supplements[row["version_id"]].append(row)
    matches = [
        row["id"]
        for row in versions
        if project_root(row["legacy_root"], supplements[row["id"]]) == root
    ]
    if not matches:
        return None
    return {"schema": 1, "versions": matches, "families": families}


def _can_archive(registry):
    return (
        _records(registry, "Composition")
        .filter(pk=STANDARD, current_id__isnull=False)
        .exists()
    )


def _candidate(registry, groups, descriptors):
    families = sorted(groups.values(), key=lambda row: row["position"] or 0)
    return stock_payload(registry, families, descriptors)


@transaction.atomic
def archive_minimalist(registry):
    """Archive verified stock. Leave edited drafts in place."""
    archives = registry.get_model("tea", "MembershipArchive").objects
    existing = archives.filter(key=ARCHIVE).first()
    if existing:
        if source_id(existing.payload) != existing.digest:
            raise ValidationError("Corrupt Minimalist archive.")
        return existing.payload
    if not _can_archive(registry):
        return None
    groups, descriptors = _draft_sources(registry)
    payload = _candidate(registry, groups, descriptors)
    if payload is None:
        return None
    archives.create(key=ARCHIVE, payload=payload, digest=source_id(payload))
    registry.get_model("tea", "FamilyMembership").objects.filter(
        placement_id__in=groups
    ).delete()
    registry.get_model("tea", "Placement").objects.filter(pk__in=groups).delete()
    return payload
