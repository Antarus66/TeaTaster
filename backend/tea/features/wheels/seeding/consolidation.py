"""Validate stock lineage before removing redundant links."""

import logging

from django.core.exceptions import ValidationError
from django.db import connection, transaction

from ..models import (
    CatalogNode,
    Composition,
    Family,
    FamilyAroma,
    Head,
    Placement,
    Wheel,
    WheelFamily,
    WheelVersion,
)
from ..queries import read_seed
from ..services.compositions import REFERENCE, STANDARD, issue, publish_collection
from ..snapshots import build_composition, build_snapshot, named_nodes, source_id
from ..types import LANGUAGES, display_edition, edition_metadata
from .flowing import stage_grouped_source, verified_stock_groups

STOCK = {"minimal", "cloudy-mountains", "citrus", "room", "lotus", "shino"}


def differences(source, target, key):
    result = {}
    for base, row in zip(named_nodes(source), named_nodes(target), strict=True):
        if (
            base["kind"] != row["kind"]
            or len(base.get("children", [])) != len(row.get("children", []))
            or row.get("ring")
            or (row["kind"] == "leaf" and base["id"] != row["id"])
        ):
            raise ValidationError(f"{key}: changed membership or group boundaries.")
        fields = {k: row[k] for k in (*LANGUAGES, "color") if row[k] != base[k]}
        if fields:
            result[base["id"]] = fields
    return result


def legacy_tree(wheel, *, published=True):
    groups = WheelFamily.objects.filter(wheel=wheel).select_related("family")
    links = FamilyAroma.objects.filter(
        placement__family_id__in=[row.family_id for row in groups]
    ).select_related("descriptor", "placement")
    if any(g.family.node.retired for g in groups) or any(
        link.aroma.node.retired for link in links
    ):
        raise ValidationError(f"{wheel.key}: retired membership.")
    if wheel.key in {"room", "lotus"}:
        reference = CatalogNode.objects.filter(standalone=False).in_bulk()
        for row in groups:
            row.editor = reference[row.family_id]
    tree = build_composition(groups, links)
    if published and tree != wheel.current.display_root:
        raise ValidationError(f"{wheel.key}: unpublished changes.")
    return tree


def check_assignments(wheels):
    if conflicts := set(wheels) ^ STOCK:
        raise ValidationError(f"Check missing or custom wheels: {sorted(conflicts)}.")
    if reserved := WheelVersion.objects.filter(revision__gte=6).first():
        raise ValidationError(f"Review reserved revision on publication {reserved.pk}.")
    for key, wheel in wheels.items():
        current = wheel.current
        if (
            not current
            or display_edition(edition_metadata(wheel)) != current.display_edition
            or wheel.premium != current.premium
        ):
            raise ValidationError(f"{key}: unpublished or missing assignment.")


def inspect_stock(wheels):
    check_assignments(wheels)
    minimal = wheels["minimal"]
    try:
        verified_stock_groups(minimal, minimal.current)
    except ValidationError as error:
        raise ValidationError(
            "minimal: review local groups or pending changes."
        ) from error
    base = legacy_tree(minimal)
    reference = wheels["room"].current.display_root
    nodes = CatalogNode.objects.filter(standalone=False, retired=False).order_by(
        "position", "id"
    )
    if (
        reference != build_snapshot(nodes, omit_empty=True)
        or reference != wheels["lotus"].current.display_root
    ):
        raise ValidationError("Review Tea Room and Lotus before migration.")
    for key in ("room", "lotus"):
        if legacy_tree(wheels[key]) != reference:
            raise ValidationError(f"{key}: changed reference placements.")
    for key in ("shino", "citrus", "cloudy-mountains"):
        wheel = wheels[key]
        target = legacy_tree(wheel)
        wheel.overrides = differences(base, target, key)
        approved = shino_overrides(base) if key == "shino" else {}
        if wheel.overrides != approved or (
            key == "cloudy-mountains" and target != base
        ):
            raise ValidationError(f"{key}: review independent display edits.")
    return base, reference


def preflight_report(wheels):
    """Report version, membership and display digests."""
    report = {}
    for key, wheel in wheels.items():
        nodes = list(named_nodes(wheel.current.display_root))
        report[key] = {
            "publication": wheel.current_id,
            "leaves": sum(n["kind"] == "leaf" for n in nodes),
            "ordered_ids": source_id([n["id"] for n in nodes if n["kind"] == "leaf"]),
            "boundaries": source_id(
                [(len(n.get("children", [])), n.get("ring")) for n in nodes]
            ),
            "colors": source_id([n["color"] for n in nodes]),
            "labels": source_id([[n[k] for k in LANGUAGES] for n in nodes]),
        }
    return report


def transfer(wheel):
    if wheel.composition_id == REFERENCE:
        return
    groups = WheelFamily.objects.filter(wheel=wheel).select_related("family")
    placed = {}
    for group in sorted(groups, key=lambda g: g.parent_id is not None):
        placement = Placement.objects.create(
            composition_id=wheel.composition_id,
            family=group.family,
            parent=placed.get(group.parent_id),
            position=group.position,
        )
        placed[group.family_id] = placement


def clear_duplicates():
    duplicates = WheelFamily.objects.filter(wheel__key__in=["shino", "citrus"])
    ids = list(duplicates.values_list("family_id", flat=True))
    for node in CatalogNode.objects.filter(pk__in=ids):
        if not node.standalone or not (node.seed or "").startswith(
            ("shino-", "citrus-")
        ):
            raise ValidationError("Unrecognized duplicate family.")
    WheelFamily.objects.all().delete()
    Placement.objects.filter(family_id__in=ids).delete()
    Family.objects.filter(pk__in=ids).delete()
    for link in FamilyAroma.objects.filter(
        placement__composition_id=STANDARD
    ).select_related("descriptor", "placement"):
        link.labels = {
            key: link.labels.get(key, getattr(link.aroma.node, key))
            for key in LANGUAGES
        }
        link.save(update_fields=["labels"])


@transaction.atomic
def consolidate():
    head = Head.objects.select_for_update().filter(pk=1).first()
    if not head or not head.default_wheel_id:
        return
    if Composition.objects.filter(pk=STANDARD, current__isnull=False).exists():
        return
    wheels = {w.key: w for w in Wheel.objects.select_for_update().order_by("pk")}
    if "tea_aroma" in connection.introspection.table_names():
        from .historical import migrate_stock

        base, reference, seeds = migrate_stock(wheels)
        return publish_stock(head, wheels, base, reference, seeds)
    base, reference = inspect_stock(wheels)
    logging.getLogger(__name__).info("Wheel preflight %s", preflight_report(wheels))
    install(head, wheels, base, reference)


def install(head, wheels, base, reference):
    for key in ("minimal", "room"):
        transfer(wheels[key])
    clear_duplicates()
    publish_stock(head, wheels, base, reference)
    from django.apps import apps

    from .reconciliation import archive_minimalist

    archive_minimalist(apps)


def publish_stock(head, wheels, base, reference, seeds=None):
    standard = publish_collection(STANDARD, base, family_keys=seeds)
    room = publish_collection(REFERENCE, reference)
    if wheels["minimal"].pk == head.default_wheel_id and not wheels["minimal"].premium:
        head.default_wheel = wheels["shino"]
        head.save(update_fields=["default_wheel"])
    for wheel in wheels.values():
        if wheel.key in ("lotus", "minimal"):
            wheel.premium = True
        if wheel.key == "lotus":
            wheel.artwork_version = 2
        wheel.save(update_fields=["artwork_version", "overrides", "premium"])
        issue(wheel, room if wheel.key == "room" else standard)
    head.current = wheels["room"].current
    head.save(update_fields=["current"])


def shino_overrides(base):
    result = {}
    for family, custom in zip(base["children"], read_seed("shino"), strict=True):
        pairs = [
            (family, custom),
            *zip(family["children"], custom["groups"], strict=True),
        ]
        for node, design in pairs:
            fields = {
                k: design[k] for k in (*LANGUAGES, "color") if design[k] != node[k]
            }
            if fields:
                result[node["id"]] = fields
    return result


def install_fresh():
    """Only store the expanded reference and grouped source once."""
    head = Head.objects.select_for_update().get(pk=1)
    wheels = {w.key: w for w in Wheel.objects.select_for_update().order_by("pk")}
    minimal = wheels["minimal"]
    if warning := stage_grouped_source(minimal):
        raise ValidationError(warning)
    base = legacy_tree(minimal, published=False)
    for key, name in (
        ("shino", "Shino"),
        ("cloudy-mountains", "Cloudy Mountains"),
        ("citrus", "Citrus"),
    ):
        wheels[key] = Wheel.objects.create(key=key, name=name, style=key)
    wheels["shino"].overrides = shino_overrides(base)
    install(head, wheels, base, wheels["room"].current.display_root)
    head.default_wheel = wheels["shino"]
    head.save(update_fields=["default_wheel"])
