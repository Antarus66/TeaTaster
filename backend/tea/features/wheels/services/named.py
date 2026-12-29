"""Transactional assignments in the protected wheel manager."""

from unicodedata import normalize
from uuid import uuid4

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import transaction

from ..models import Composition, Head, Wheel, WheelName, WheelOperation, WheelVersion
from ..queries import catalog_version, eligible_editions, restricted_style, section_ids
from ..snapshots import source_id
from ..types import ASSIGNMENTS
from ..validators import validate_label
from .compositions import issue


class AssignmentError(Exception):
    """Report a safe field or conflict code to the management page."""


def comparison(name):
    return normalize("NFC", name.strip().casefold())


def reserve_names():
    """Initialize claims for fresh installs and deferred seed runs."""
    for wheel in Wheel.objects.filter(wheelname__isnull=True).order_by("pk"):
        WheelName.objects.create(wheel=wheel, normalized=comparison(wheel.name))


def available_name(value, pk):
    name = normalize("NFC", value.strip())
    try:
        validate_label(name)
    except ValidationError as error:
        raise AssignmentError("name") from error
    if WheelName.objects.exclude(pk=pk).filter(normalized=comparison(name)).exists():
        raise AssignmentError("name")
    return name


def new_key():
    while True:
        key = f"wheel-{uuid4().hex}"
        if not Wheel.objects.filter(key=key).exists():
            return key


def target_wheel(choice, publication):
    if choice is None:
        return Wheel(key=new_key())
    wheel = Wheel.objects.select_for_update().filter(pk=choice).first()
    if not wheel or wheel.current_id != publication:
        raise AssignmentError("conflict")
    if (
        wheel.key in settings.EXCLUDED_WHEEL_KEYS
        or restricted_style(wheel.current.edition.get("style"))
        or not wheel.current.issued
        or wheel.current.issuer_id != wheel.pk
    ):
        raise AssignmentError("unsupported")
    return wheel


def design_overrides(style):
    # The original published design carries the verified, ID-based
    # captions and pigments, even if its first wheel was reassigned.
    return (
        WheelVersion.objects.filter(shared__isnull=False, edition__style=style)
        .order_by("pk")
        .values_list("overrides", flat=True)
        .first()
        or {}
    )


def update_sections(head, wheel, previous):
    if previous is None:
        head.hidden_choices.append(wheel.pk)
    if previous == wheel.premium:
        return
    editions = eligible_editions()
    section = "premium" if wheel.premium else "free"
    if previous is not None:
        source = "premium" if previous else "free"
        head.picker_order[source] = section_ids(head.picker_order, source, editions)
    keys = section_ids(head.picker_order, section, editions)
    keys.remove(str(wheel.pk))
    keys.append(str(wheel.pk))
    head.picker_order[section] = keys
    head.save(update_fields=["picker_order", "hidden_choices"])


@transaction.atomic
def assign_wheel(
    *,
    actor,
    operation,
    name,
    design,
    collection,
    composition_version,
    catalog,
    choice=None,
    publication=None,
):
    """Reconcile a lost confirmation before testing current versions."""
    head = Head.objects.select_for_update().get(pk=1)
    payload = source_id(
        [choice, publication, name, design, collection, composition_version, catalog]
    )
    receipt = (
        WheelOperation.objects.filter(pk=operation)
        .select_related("publication")
        .first()
    )
    if receipt:
        if receipt.actor != actor or receipt.payload != payload:
            raise AssignmentError("conflict")
        return receipt.publication
    if catalog != catalog_version():
        raise AssignmentError("conflict")
    spec = ASSIGNMENTS.get((design, collection))
    if not spec or restricted_style(design):
        raise AssignmentError("unsupported")
    _, artwork, premium = spec
    collections = {
        row.pk: row for row in Composition.objects.select_for_update().order_by("pk")
    }
    target = collections.get(collection)
    if not target or not target.current_id or target.current_id != composition_version:
        raise AssignmentError("conflict")
    wheel = target_wheel(choice, publication)
    if premium and wheel.pk == head.default_wheel_id:
        raise AssignmentError("default")
    previous = wheel.premium if wheel.pk else None
    wheel.name = available_name(name, wheel.pk)
    if wheel.style != design:
        wheel.overrides = design_overrides(design)
    wheel.style = design
    wheel.artwork_version = artwork
    wheel.premium = premium
    wheel.composition = target
    wheel.save()
    WheelName.objects.update_or_create(
        wheel=wheel, defaults={"normalized": comparison(wheel.name)}
    )
    result = issue(wheel, target.current)
    update_sections(head, wheel, previous)
    WheelOperation.objects.create(
        token=operation, actor=actor, payload=payload, publication=result
    )
    return result
