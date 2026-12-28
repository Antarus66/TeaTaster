"""Publish Flowing hues without editing shared data."""

from django.core.exceptions import ValidationError
from django.db import transaction

from ..models import (
    Aroma,
    CatalogNode,
    Family,
    FamilyAroma,
    Head,
    Wheel,
    WheelFamily,
    WheelVersion,
)
from ..queries import read_seed
from ..services import publish_wheel
from ..snapshots import build_composition
from ..types import GLAZED_CUP, LANGUAGES, display_edition
from . import label_aliases

SKIPPED = "Skipped Flowing hues. Review local Glazed Cup edits before publishing."


def _labels(raw):
    return {key: raw[key] for key in LANGUAGES}


def _categories(artwork):
    """Reuse versioned labels by seed key."""
    original = read_seed("minimalist")
    if artwork == 1:
        for i, row in enumerate(original):
            yield f"minimal-family-{i}", None, i, row, row["notes"]
        return
    for i, (row, family) in enumerate(
        zip(original, read_seed("flowing-hues"), strict=True)
    ):
        key = f"flowing-family-{i}"
        yield key, None, i, row | {"color": family["color"]}, []
        choices = {note["id"]: note for note in row["notes"]}
        for j, group in enumerate(family["groups"]):
            notes = [choices[seed] for seed in group["aromas"]]
            yield f"flowing-group-{i}-{j}", key, j, group, notes


def _membership(wheel, artwork, *, create=False):
    """Match the expected membership to existing UUIDs."""
    rows = list(_categories(artwork))
    families = {}
    if not create:
        families = {
            family.node.seed: family
            for family in Family.objects.select_for_update()
            .select_related("node")
            .filter(node__seed__in=[row[0] for row in rows])
        }
    aromas = {
        item.node.seed: item
        for item in Aroma.objects.select_for_update()
        .select_related("node")
        .filter(node__seed__in=[n["id"] for *_, notes in rows for n in notes])
    }
    groups = []
    links = []
    for key, parent, position, raw, notes in rows:
        fields = dict(
            seed=key,
            kind="category",
            position=position,
            color=raw["color"],
            standalone=True,
            **_labels(raw),
        )
        if create:
            families[key] = Family(node=CatalogNode(**fields))
        family = families.get(key)
        if (
            not family
            or family.node.retired
            or family.node.ring
            or family.node.parent_id
            or any(getattr(family.node, k) != v for k, v in fields.items())
        ):
            raise ValidationError(SKIPPED)
        groups.append(
            WheelFamily(
                wheel=wheel,
                family=family,
                parent=families.get(parent),
                position=position,
            )
        )
        for index, note in enumerate(notes):
            aroma = aromas.get(note["id"])
            if not aroma or aroma.node.retired or aroma.node.color or aroma.node.ring:
                raise ValidationError(SKIPPED)
            links.append(
                FamilyAroma(
                    family=family,
                    aroma=aroma,
                    position=index,
                    labels=label_aliases(aroma.node, _labels(note)),
                )
            )
    return groups, links


def verified_stock_groups(wheel, version, *, active=True):
    """Check the frozen tree, editable relations and aliases."""
    artwork = version.edition.get("artwork_version")
    expected = dict(
        key="minimal",
        name=GLAZED_CUP,
        style="minimalist",
        artwork_version=artwork,
    )
    if version.display_edition != expected or not version.selectable or wheel.premium:
        raise ValidationError(SKIPPED)
    if active and (
        wheel.current_id != version.pk or display_edition(wheel.edition) != expected
    ):
        raise ValidationError(SKIPPED)
    groups, links = _membership(wheel, artwork)
    if version.root != build_composition(groups, links):
        raise ValidationError(SKIPPED)
    if active:
        actual = wheel.wheelfamily_set.select_for_update().values_list(
            "family_id", "parent_id", "position"
        )
        if set(actual) != {(g.family_id, g.parent_id, g.position) for g in groups}:
            raise ValidationError(SKIPPED)
    memberships = FamilyAroma.objects.select_for_update().filter(
        family_id__in=[g.family_id for g in groups]
    )
    if {(m.family_id, m.aroma_id): (m.position, m.labels) for m in memberships} != {
        (m.family_id, m.aroma_id): (m.position, m.labels) for m in links
    }:
        raise ValidationError(SKIPPED)
    return groups


def _replace_groups(wheel, groups, artwork):
    # Only wheel-local links change. Shared families keep their aromas.
    wheel.wheelfamily_set.all().delete()
    WheelFamily.objects.bulk_create(groups)
    wheel.artwork_version = artwork
    wheel.save(update_fields=["artwork_version"])


@transaction.atomic
def update_minimalist(*, restore=False):
    """Serialize with admin edits, publication and default changes."""
    if not Head.objects.select_for_update().filter(pk=1).first():
        return SKIPPED
    wheel = Wheel.objects.select_for_update().filter(key="minimal").first()
    versions = list(
        WheelVersion.objects.filter(edition__key="minimal").order_by("pk")[:3]
    )
    if not wheel or not versions or versions[0].revision != 1:
        return SKIPPED
    if not restore and any(v.revision == 3 for v in versions):
        return None
    if len(versions) != (2 if restore else 1):
        return SKIPPED
    try:
        original = verified_stock_groups(wheel, versions[0], active=not restore)
        if restore:
            if versions[1].revision != 3:
                return SKIPPED
            verified_stock_groups(wheel, versions[1])
    except ValidationError:
        return SKIPPED
    if restore:
        _replace_groups(wheel, original, 1)
        wheel.current = versions[0]
        wheel.save(update_fields=["current"])
        return None

    return _publish_stock(wheel)


def _publish_stock(wheel):
    groups, links = _membership(wheel, 2, create=True)
    if len(groups) != 60 or len(links) != 136:
        raise ValidationError("Incomplete Flowing hues stock composition.")
    if CatalogNode.objects.filter(
        seed__in=[g.family.node.seed for g in groups]
    ).exists():
        return SKIPPED
    CatalogNode.objects.bulk_create([g.family.node for g in groups])
    Family.objects.bulk_create([g.family for g in groups])
    FamilyAroma.objects.bulk_create(links)
    _replace_groups(wheel, groups, 2)
    publish_wheel(wheel.pk)
    return None
