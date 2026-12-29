"""Install TeaWheel under the seed command's Head lock."""

from django.core.exceptions import ValidationError

from ..models import (
    Family,
    FamilyMembership,
    Head,
    Placement,
    SensoryDescriptor,
    Wheel,
    WheelFamily,
)
from ..queries import read_seed
from ..services.compositions import REFERENCE, STANDARD, issue, publish_collection
from ..snapshots import build_composition
from ..types import GLAZED_CUP, LANGUAGES, room_edition

# The first sixteen artwork keys belong to earlier publications.
FIRST = 16


def _labels(row):
    return {language: row[language] for language in LANGUAGES}


def _place(seed, row, position, parent=None):
    family = Family.objects.create(
        seed=seed,
        standalone=True,
        editor_defaults={"color": row["color"], "position": position},
        **_labels(row),
    )
    return Placement.objects.create(
        composition_id=STANDARD, family=family, parent=parent, position=position
    )


def install_standard():
    rows = read_seed("tea-wheel")
    descriptors = {
        item.seed: item.resolved()
        for item in SensoryDescriptor.objects.select_related("canonical").filter(
            seed__in=[
                note["id"]
                for row in rows
                for group in row["groups"]
                for note in group["notes"]
            ]
        )
    }
    groups = []
    members = []
    for i, row in enumerate(rows):
        family = _place(f"flowing-family-{FIRST + i}", row, i)
        groups.append(family)
        for j, group in enumerate(row["groups"]):
            child = _place(f"flowing-group-{FIRST + i}-{j}", group, j, family)
            groups.append(child)
            for position, note in enumerate(group["notes"]):
                descriptor = descriptors.get(note["id"])
                if descriptor is None:
                    descriptor = SensoryDescriptor.objects.create(
                        seed=note["id"], standalone=True, **_labels(note)
                    )
                if descriptor.retired or descriptor.descriptor_type != "aroma":
                    raise ValidationError(f"Check TeaWheel aroma {descriptor.seed}.")
                members.append(
                    FamilyMembership(
                        placement=child,
                        descriptor=descriptor,
                        labels=_labels(note),
                        position=position,
                    )
                )
    root = build_composition(groups, members)
    FamilyMembership.objects.bulk_create(members)
    return root


def install_fresh():
    """Publish each drawing directly against its final composition."""
    head = Head.objects.select_for_update().get(pk=1)
    standard = publish_collection(STANDARD, install_standard())
    reference = publish_collection(REFERENCE, head.current.display_root)
    cup = Wheel.objects.create(
        key="minimal",
        name=GLAZED_CUP,
        style="minimalist",
        premium=True,
        artwork_version=2,
    )
    issue(cup, standard)
    room, created = Wheel.objects.get_or_create(
        key="room", defaults={**room_edition(), "composition_id": REFERENCE}
    )
    if not created:
        # The reference memberships already live on TeaRoom after 0030.
        WheelFamily.objects.filter(wheel=room).delete()
    head.current = issue(room, reference)
    lotus = Wheel.objects.create(
        key="lotus", name="Lotus folio", style="lotus", premium=True, artwork_version=2
    )
    issue(lotus, standard)
    for key, name in (
        ("shino", "Shino"),
        ("cloudy-mountains", "Cloudy Mountains"),
        ("citrus", "Citrus"),
    ):
        wheel = Wheel.objects.create(key=key, name=name, style=key)
        issue(wheel, standard)
        if key == "shino":
            head.default_wheel = wheel
    head.save(update_fields=["current", "default_wheel"])
