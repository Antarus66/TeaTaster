from contextlib import contextmanager

from django.db import transaction
from django.utils import timezone

from .models import Tea


@contextmanager
def locked_teas(owner_id):
    """Lock the owned tea and current type through output."""
    with transaction.atomic():
        yield (
            Tea.objects.filter(owner_id=owner_id)
            .select_related("type")
            .select_for_update(no_key=True)
        )


def update_tea(instance, changes):
    """Reload a v1 serializer's instance before applying changes."""
    with locked_teas(instance.owner_id) as rows:
        return update_locked_tea(rows.get(pk=instance.pk), changes)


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
