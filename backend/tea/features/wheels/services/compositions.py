"""Collection publication under the catalog lock."""

from django.core.exceptions import ValidationError

from ..models import (
    Composition,
    CompositionVersion,
    FamilyMembership,
    Placement,
    Wheel,
    WheelVersion,
)
from ..snapshots import apply_overrides, build_composition, named_nodes
from ..types import ASSIGNMENTS, LANGUAGES, shared_edition, supported_assignment
from ..validators import validate_grouped_wheel, validate_label

STANDARD = "TeaWheel"
REFERENCE = "TeaRoom"


def validate_structure(collection, root):
    """Check rendering assumptions independently of membership count."""
    if not isinstance(root, dict) or not root.get("children"):
        raise ValidationError("Empty composition.")
    ids = set()
    for node in named_nodes(root):
        if not node.get("id") or node["id"] in ids:
            raise ValidationError("A published node needs a distinct identity.")
        ids.add(node["id"])
        for language in LANGUAGES:
            validate_label(node.get(language))
        if node.get("ring") not in (None, "taste", "character"):
            raise ValidationError("Unrecognized ring.")
    if collection == STANDARD:
        validate_grouped_wheel(root)


def issue(wheel, shared, *, force=False):
    edition = shared_edition(wheel)
    spec = ASSIGNMENTS.get((wheel.style, shared.composition_id))
    if (
        not spec
        or shared.composition_id != wheel.composition_id
        or not supported_assignment(edition, spec[0])
    ):
        raise ValidationError("Unsupported artwork version or collection.")
    revision = spec[0]
    wheel.full_clean()
    validate_structure(shared.composition_id, shared.root)
    apply_overrides(shared.root, wheel.overrides)
    current = wheel.current
    if (
        not force
        and current
        and current.shared_id == shared.pk
        and current.edition == edition
        and current.premium == wheel.premium
        and current.overrides == wheel.overrides
        and current.revision == revision
    ):
        return current
    wheel.current = WheelVersion.objects.create(
        issuer=wheel,
        edition=edition,
        premium=wheel.premium,
        revision=revision,
        shared=shared,
        overrides=wheel.overrides,
    )
    wheel.save(update_fields=["current"])
    return wheel.current


def publish_collection(name, root, *, expected=None, family_keys=None):
    collection = Composition.objects.select_for_update().get(pk=name)
    if expected is not None and expected != collection.current_id:
        raise ValidationError("Collection changed. Reload before publishing.")
    validate_structure(name, root)
    if name == STANDARD:
        keys = family_keys or {
            str(row.family_id): row.family.node.seed
            for row in Placement.objects.filter(
                composition_id=name, parent=None
            ).select_related("family")
        }
        for node in root["children"]:
            identity = keys[node["id"]]
            if identity and identity.startswith("flowing-family-"):
                node["family_key"] = identity
    if not collection.current_id or collection.current.root != root:
        collection.current = CompositionVersion.objects.create(
            composition=collection, root=root
        )
        collection.save(update_fields=["current"])
    return collection.current


def republish(wheel):
    collection = Composition.objects.select_for_update().get(pk=wheel.composition_id)
    if collection.pk == REFERENCE:
        raise ValidationError("Use the reference editor for TeaRoom.")
    groups = (
        Placement.objects.select_for_update(of=("self",))
        .filter(composition=collection)
        .select_related("family", "parent")
        .order_by("pk")
    )
    links = (
        FamilyMembership.objects.select_for_update(of=("self",))
        .filter(placement__composition=collection)
        .select_related("descriptor", "placement")
        .order_by("pk")
    )
    if any(row.retired or row.family.retired for row in groups) or any(
        row.retired or row.descriptor.retired for row in links
    ):
        raise ValidationError("Remove retired composition members before publication.")
    root = build_composition(groups, links)
    shared = publish_collection(collection.pk, root)
    if shared.pk == collection.current_id:
        return issue(wheel, shared)
    for bound in (
        Wheel.objects.select_for_update().filter(composition=collection).order_by("pk")
    ):
        issue(bound, shared)
    wheel.refresh_from_db()
    return wheel.current
