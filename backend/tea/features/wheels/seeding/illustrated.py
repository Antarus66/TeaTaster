"""Promote fixed samples to independent, issued publications."""

from django.apps import apps
from django.core.exceptions import ValidationError
from django.db import transaction

from ..types import ILLUSTRATED

CONFLICT = "Review conflicting illustrated keys, versions or picker metadata."


def replace_slots(head, keys):
    original = head.picker_order.get("premium", [])
    hidden = head.hidden_choices
    if len(set(original)) != len(original) or len(set(hidden)) != len(hidden):
        raise ValidationError(CONFLICT)
    if set(original).intersection(str(pk) for pk in keys.values()) or set(
        hidden
    ).intersection(keys.values()):
        raise ValidationError(CONFLICT)
    if original:
        head.picker_order["premium"] = [
            str(keys.get(value, value)) for value in original
        ]
    head.hidden_choices = [keys.get(value, value) for value in hidden]
    head.save(update_fields=["picker_order", "hidden_choices"])


@transaction.atomic
def promote(registry=apps):
    head = (
        registry.get_model("tea", "Head")
        .objects.select_for_update()
        .filter(pk=1)
        .first()
    )
    if not head:
        return
    collection = (
        registry.get_model("tea", "Composition")
        .objects.select_for_update()
        .get(pk="TeaWheel")
    )
    if not collection.current_id:
        return
    wheels = registry.get_model("tea", "Wheel").objects
    versions = registry.get_model("tea", "WheelVersion").objects
    keys = [key for key, _, _ in ILLUSTRATED.values()]
    reserved = versions.filter(revision__in=[7, 8, 9])
    existing = wheels.filter(key__in=keys)
    if (
        existing.exists()
        or reserved.exists()
        or versions.filter(edition__key__in=keys).exists()
    ):
        # Check lineage, even after administrators rename or reassign.
        for key, _, revision in ILLUSTRATED.values():
            if not reserved.filter(
                revision=revision, issuer__key=key, edition__key=key
            ).exists():
                raise ValidationError(CONFLICT)
        return
    if not wheels.filter(key="minimal", current__shared=collection.current).exists():
        raise ValidationError(CONFLICT)
    slots = {}
    for style, (key, name, revision) in ILLUSTRATED.items():
        wheel = wheels.create(
            key=key, name=name, style=style, premium=True, composition=collection
        )
        wheel.current = versions.create(
            revision=revision,
            premium=True,
            issuer=wheel,
            shared=collection.current,
            edition=dict(
                key=key,
                name=name,
                style=style,
                premium=True,
                artwork_version=1,
                composition="TeaWheel",
            ),
        )
        wheel.save(update_fields=["current"])
        slots[style] = wheel.pk
    replace_slots(head, slots)
