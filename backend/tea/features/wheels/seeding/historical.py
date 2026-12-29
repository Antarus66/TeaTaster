"""Read migration 0026 links with its original registry."""

from django.core.exceptions import ValidationError
from django.db.migrations.loader import MigrationLoader

from ..snapshots import build_composition, build_snapshot, named_nodes
from ..types import LANGUAGES
from .flowing import _categories


def _tree(registry, wheel):
    groups = (
        registry.get_model("tea", "WheelFamily")
        .objects.filter(wheel_id=wheel.pk)
        .select_related("family__node")
    )
    links = (
        registry.get_model("tea", "FamilyAroma")
        .objects.filter(family__wheelfamily__wheel_id=wheel.pk)
        .select_related("aroma__node")
    )
    if any(row.family.node.retired for row in groups) or any(
        row.aroma.node.retired for row in links
    ):
        raise ValidationError("Review retired legacy memberships.")
    tree = build_composition(groups, links)
    if tree != wheel.current.display_root:
        raise ValidationError(f"{wheel.key}: unpublished changes.")
    return tree


def _check_standard(root, seeds):
    expected = []
    for key, _, _, raw, notes in _categories(2):
        expected.append((key, raw))
        expected.extend((entry["id"], entry) for entry in notes)
    for node, (key, raw) in zip(named_nodes(root), expected, strict=True):
        if (
            seeds[node["id"]] != key
            or any(node[field] != raw[field] for field in LANGUAGES)
            or node["color"] != raw.get("color", "")
        ):
            raise ValidationError("Review the original Glazed Cup membership.")


def migrate_stock(wheels):
    from .consolidation import check_assignments, differences, shino_overrides

    registry = (
        MigrationLoader(None).project_state([("tea", "0026_shared_compositions")]).apps
    )
    check_assignments(wheels)
    nodes = registry.get_model("tea", "CatalogNode").objects
    seeds = {str(n.pk): n.seed for n in nodes.all()}
    base = _tree(registry, wheels["minimal"])
    _check_standard(base, seeds)
    reference = build_snapshot(
        nodes.filter(standalone=False, retired=False).order_by("position", "id"),
        omit_empty=True,
    )
    for key in ("room", "lotus"):
        if _tree(registry, wheels[key]) != reference:
            raise ValidationError("Review reference membership.")
    for key in ("shino", "citrus", "cloudy-mountains"):
        wheel = wheels[key]
        target = _tree(registry, wheel)
        wheel.overrides = differences(base, target, key)
        if wheel.overrides != (shino_overrides(base) if key == "shino" else {}):
            raise ValidationError("Review legacy captions.")
        if key == "cloudy-mountains" and target != base:
            raise ValidationError("Review Cloudy Mountains.")
    _transfer(registry)
    return base, reference, seeds


def _transfer(registry):
    groups = registry.get_model("tea", "WheelFamily").objects
    placements = registry.get_model("tea", "Placement")
    links = registry.get_model("tea", "FamilyAroma").objects
    nodes = registry.get_model("tea", "CatalogNode").objects
    placements.objects.bulk_create(
        [
            placements(
                composition_id=g.wheel.composition_id,
                family_id=g.family_id,
                parent_id=g.parent_id,
                position=g.position,
            )
            for g in groups.filter(wheel__key__in=["minimal", "room"]).select_related(
                "wheel"
            )
        ]
    )
    ids = list(
        groups.filter(wheel__key__in=["shino", "citrus"]).values_list(
            "family_id", flat=True
        )
    )
    for n in nodes.filter(pk__in=ids):
        if not n.standalone or not (n.seed or "").startswith(("shino-", "citrus-")):
            raise ValidationError("Unrecognized duplicate family.")
    groups.all().delete()
    links.filter(family_id__in=ids).delete()
    registry.get_model("tea", "Family").objects.filter(pk__in=ids).delete()
    nodes.filter(pk__in=ids).delete()
    for link in links.filter(
        family__placement__composition_id="TeaWheel"
    ).select_related("aroma__node"):
        link.labels = {
            key: link.labels.get(key, getattr(link.aroma.node, key))
            for key in LANGUAGES
        }
        link.save(update_fields=["labels"])
