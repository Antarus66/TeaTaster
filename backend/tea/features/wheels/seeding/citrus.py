"""Publish the first Citrus print once, initially hidden."""

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Q

from ..models import (
    CatalogNode,
    Family,
    FamilyAroma,
    Head,
    Wheel,
    WheelFamily,
    WheelVersion,
)
from ..queries import read_seed
from ..services import publish_wheel, set_availability
from ..snapshots import source_id
from ..types import CITRUS, CITRUS_REVISION
from .membership import membership

# Frozen labels, colors, ordered group membership and leaf seed keys.
PRINT = "941b766f74a28c8f12a823b8564c390065b4875f3635e19ff763292c14539663"


def _categories():
    families = read_seed(CITRUS)
    if source_id(families) != PRINT:
        raise ValidationError("Check the approved Citrus vocabulary.")
    for i, family in enumerate(families):
        key = f"citrus-family-{i}"
        yield key, None, i, family, []
        for j, group in enumerate(family["groups"]):
            yield f"citrus-group-{i}-{j}", key, j, group, group["aromas"]


@transaction.atomic
def initialize_citrus():
    """Preserve publications, pending edits and availability."""
    Head.objects.select_for_update().get(pk=1)
    wheel = Wheel.objects.select_for_update().filter(key=CITRUS).first()
    if wheel:
        current = wheel.current
        if current and current.edition.get("key") == CITRUS and current.selectable:
            return
        raise ValidationError("The Citrus wheel key is already in use.")
    if (
        WheelVersion.objects.filter(
            Q(edition__key=CITRUS) | Q(revision=CITRUS_REVISION)
        ).exists()
        or Wheel.objects.filter(style=CITRUS).exists()
    ):
        raise ValidationError("Check the reserved Citrus edition and revision.")
    rows = list(_categories())
    if CatalogNode.objects.filter(seed__in=[row[0] for row in rows]).exists():
        raise ValidationError("The Citrus family keys are already in use.")
    wheel = Wheel.objects.create(key=CITRUS, name="Citrus", style=CITRUS)
    groups, links = membership(
        wheel, rows, "Check the shared Citrus aroma identities.", create=True
    )
    CatalogNode.objects.bulk_create([g.family.node for g in groups])
    Family.objects.bulk_create([g.family for g in groups])
    FamilyAroma.objects.bulk_create(links)
    WheelFamily.objects.bulk_create(groups)
    publish_wheel(wheel.pk)
    set_availability(wheel.pk, False)
