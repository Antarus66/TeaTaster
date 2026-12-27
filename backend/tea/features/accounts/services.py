from .models import Identity


def provision_identity(*, user, **kwargs):
    """Provision a stable identifier on successful login."""
    Identity.objects.get_or_create(user=user)
