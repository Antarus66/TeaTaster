"""Resolve immutable wheel seeds against existing aroma identities."""

from django.core.exceptions import ValidationError

from ..models import Aroma, CatalogNode, Family, FamilyAroma, WheelFamily
from ..types import LANGUAGES
from . import label_aliases


def _labels(raw):
    return {key: raw[key] for key in LANGUAGES}


def membership(wheel, rows, error, *, create=False):
    """Lock matching identities and assemble editable memberships."""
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
            raise ValidationError(error)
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
                raise ValidationError(error)
            links.append(
                FamilyAroma(
                    family=family,
                    aroma=aroma,
                    position=index,
                    labels=label_aliases(aroma.node, _labels(note)),
                )
            )
    return groups, links
