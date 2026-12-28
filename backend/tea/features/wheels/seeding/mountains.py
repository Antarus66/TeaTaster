"""Publish a separate edition on the verified Glazed Cup relations."""

from django.core.exceptions import ValidationError
from django.db import transaction

from ..models import Head, Wheel, WheelFamily, WheelVersion
from ..services import publish_wheel
from ..types import CLOUDY
from .flowing import verified_stock_groups

CONFLICT = "Skipped Cloudy Mountains. Review the existing cloudy-mountains key."
CUSTOM = "Skipped Cloudy Mountains. Review local Glazed Cup edits and memberships."


@transaction.atomic
def add_cloudy_mountains():
    """Only add a new wheel. Never refresh an existing composition."""
    Head.objects.select_for_update().get(pk=1)
    wheels = Wheel.objects.select_for_update()
    existing = wheels.filter(key=CLOUDY).first()
    if existing:
        version = existing.current
        if (
            version
            and version.selectable
            and version.revision == 4
            and existing.style == CLOUDY
        ):
            return None
        return CONFLICT
    if WheelVersion.objects.filter(edition__key=CLOUDY).exists():
        return CONFLICT

    source = wheels.filter(key="minimal").first()
    if not source or not source.current_id or source.current.revision != 3:
        return CUSTOM
    try:
        groups = verified_stock_groups(source, source.current)
    except ValidationError:
        return CUSTOM

    wheel = Wheel.objects.create(key=CLOUDY, name="Cloudy Mountains", style=CLOUDY)
    for group in groups:
        group.wheel = wheel
    WheelFamily.objects.bulk_create(groups)
    version = publish_wheel(wheel.pk)
    if version.root != source.current.root:
        raise ValidationError("Cloudy Mountains differs from the verified stock tree.")
    return None
