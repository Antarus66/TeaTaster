from uuid import UUID

from django.db import transaction

from .models import Identity


def provision_identity(*, user, **kwargs):
    """Provision a stable identifier on successful login."""
    Identity.objects.get_or_create(user=user)


@transaction.atomic
def set_premium_styles(identity_id: UUID, *, enabled: bool) -> None:
    identity = Identity.objects.select_for_update().get(pk=identity_id)
    if identity.premium_styles != enabled:
        identity.premium_styles = enabled
        identity.save(update_fields=["premium_styles"])
