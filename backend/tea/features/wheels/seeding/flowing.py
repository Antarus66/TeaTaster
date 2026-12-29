"""Publish Flowing hues without editing shared data."""

from django.core.exceptions import ValidationError
from django.db import transaction

from ..models import (
    CatalogNode,
    Family,
    FamilyAroma,
    Head,
    Wheel,
    WheelFamily,
    WheelVersion,
)
from ..queries import read_migration_fixture
from ..services import publish_wheel
from ..snapshots import build_composition
from ..types import GLAZED_CUP, catalog_labels, display_edition
from .membership import membership, stage_members

SKIPPED = "Skipped Flowing hues. Review local Glazed Cup edits before publishing."


def _categories(artwork):
    """Reuse versioned labels by seed key."""
    original = read_migration_fixture("minimalist")
    if artwork == 1:
        for i, row in enumerate(original):
            yield f"minimal-family-{i}", None, i, row, row["notes"]
        return
    for i, (row, family) in enumerate(
        zip(original, read_migration_fixture("flowing-hues"), strict=True)
    ):
        key = f"flowing-family-{i}"
        yield key, None, i, row | {"color": family["color"]}, []
        choices = {note["id"]: note for note in row["notes"]}
        for j, group in enumerate(family["groups"]):
            notes = [choices[seed] for seed in group["aromas"]]
            yield f"flowing-group-{i}-{j}", key, j, group, notes


def verified_stock_groups(wheel, version, *, active=True):
    """Check the frozen tree, editable relations and aliases."""
    artwork = version.edition.get("artwork_version")
    expected = dict(
        key="minimal",
        name=GLAZED_CUP,
        style="minimalist",
        artwork_version=artwork,
    )
    if version.display_edition != expected or not (
        version.selectable or version.premium_option
    ):
        raise ValidationError(SKIPPED)
    if active and (
        wheel.current_id != version.pk or display_edition(wheel.edition) != expected
    ):
        raise ValidationError(SKIPPED)
    groups, links = membership(wheel, list(_categories(artwork)), SKIPPED)
    if version.root != build_composition(groups, links):
        raise ValidationError(SKIPPED)
    if active:
        actual = wheel.wheelfamily_set.select_for_update().values_list(
            "family_id", "parent_id", "position"
        )
        if set(actual) != {(g.family_id, g.parent_id, g.position) for g in groups}:
            raise ValidationError(SKIPPED)
    memberships = (
        FamilyAroma.objects.select_for_update()
        .filter(placement__family_id__in=[g.family_id for g in groups])
        .select_related("descriptor", "placement")
    )

    def snapshot(rows):
        # Translation review can make an explicit label redundant.
        # Compare the effective language values, including all aliases.
        return {
            (m.family_id, m.aroma_id): (
                m.position,
                catalog_labels(m.aroma.node) | m.labels,
            )
            for m in rows
        }

    if snapshot(memberships) != snapshot(links):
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
    if not wheel:
        return SKIPPED
    versions = list(
        WheelVersion.objects.filter(
            edition__key="minimal", premium=wheel.premium
        ).order_by("pk")[:3]
    )
    if not versions or versions[0].revision != 1:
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


def stage_grouped_source(wheel):
    groups, links = membership(wheel, list(_categories(2)), SKIPPED, create=True)
    if len(groups) != 60 or len(links) != 136:
        raise ValidationError("Incomplete Flowing hues stock composition.")
    if CatalogNode.objects.filter(
        seed__in=[g.family.node.seed for g in groups]
    ).exists():
        return SKIPPED
    Family.objects.bulk_create([g.family for g in groups])
    stage_members(links)
    _replace_groups(wheel, groups, 2)
    return None


def _publish_stock(wheel):
    if warning := stage_grouped_source(wheel):
        return warning
    publish_wheel(wheel.pk)
    return None
