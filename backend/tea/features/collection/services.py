from contextlib import contextmanager

from django.db import transaction
from django.utils import timezone

from .models import Tea, TeaType


def lock_tea_type(pk):
    """Keep a type label stable without serializing tea edits.

    Django has no FOR SHARE option. These locks block renames and
    deletes, but are compatible even for reciprocal type changes.
    """
    rows = TeaType.objects.raw(
        "SELECT id, name FROM tea_teatype WHERE id = %s FOR SHARE", [pk]
    )
    kind = next(iter(rows), None)
    if kind is None:
        raise TeaType.DoesNotExist
    return kind


@transaction.atomic
def create_tea(owner_id, data, *, parse):
    """Keep the selected type locked through insertion."""
    return Tea.objects.create(owner_id=owner_id, **parse(data))


@contextmanager
def locked_tea(owner_id, pk):
    """Lock the owned tea before reading its current type."""
    with transaction.atomic():
        tea = Tea.objects.select_for_update(no_key=True).get(owner_id=owner_id, pk=pk)
        tea.type = lock_tea_type(tea.type_id)
        yield tea


def update_tea(instance, changes):
    """Reload a v1 serializer's instance before applying changes."""
    with locked_tea(instance.owner_id, instance.pk) as tea:
        if "type" in changes:
            changes = {**changes, "type": lock_tea_type(changes["type"].pk)}
        return update_locked_tea(tea, changes)


def update_locked_tea(tea, changes):
    """Apply only supplied fields after any required version check."""
    fields = changes.copy()
    archive = fields.pop("archive", None)
    if archive is not None and archive != (tea.archived_at is not None):
        fields["archived_at"] = timezone.now() if archive else None
    for field, value in fields.items():
        setattr(tea, field, value)
    tea.save(update_fields=list(fields))
    return tea
