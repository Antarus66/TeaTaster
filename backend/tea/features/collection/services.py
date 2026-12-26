from django.db import transaction
from django.utils import timezone

from .models import Tea


@transaction.atomic
def update_tea(instance, changes):
    """Apply validated changes against the latest owned row."""
    tea = Tea.objects.select_for_update().get(
        owner_id=instance.owner_id, pk=instance.pk
    )
    fields = changes.copy()
    archive = fields.pop("archive", None)
    if archive is not None and archive != (tea.archived_at is not None):
        fields["archived_at"] = timezone.now() if archive else None
    for field, value in fields.items():
        setattr(tea, field, value)
    tea.save(update_fields=list(fields))
    return tea
