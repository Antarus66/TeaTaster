"""Lock the account before the same rows used by saves and trash."""

from django.contrib.auth import SESSION_KEY
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.core.exceptions import PermissionDenied
from django.db import connection, transaction

from tea.features.accounts.models import Identity
from tea.features.accounts.services import remove_verification_markers
from tea.features.collection.models import Tea
from tea.features.retention.services import record_account_erasure
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.features.tastings.services import lock_save_owner

from .queries import snapshot


def export_snapshot(user, *, authorize, render):
    # The outermost transaction starts the snapshot before any reads.
    nested = connection.in_atomic_block
    with transaction.atomic():
        if not nested:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY"
                )
        provider = authorize()
        if not provider:
            raise PermissionDenied
        render(snapshot(user, provider))


def _expire_sessions(owner):
    for session in Session.objects.iterator(chunk_size=100):
        data = session.get_decoded()
        if data.get(SESSION_KEY) == str(owner.pk):
            remove_verification_markers(data)
            session.delete()


def _lock_rows(rows):
    for _ in (
        rows.order_by("pk").select_for_update().values_list("pk", flat=True).iterator()
    ):
        pass


@transaction.atomic
def erase_account(owner_id, *, authorize):
    try:
        owner = lock_save_owner(owner_id)
        identity = Identity.objects.select_for_update().get(user=owner)
    except User.DoesNotExist as error:
        raise PermissionDenied from error
    if owner.is_staff or owner.is_superuser or not owner.is_active or not authorize():
        raise PermissionDenied

    teas = Tea.objects.filter(owner=owner)
    tastings = Tasting.objects.filter(owner=owner)
    grants = ShareLink.objects.filter(tasting__owner=owner)
    for rows in (teas, tastings, grants):
        _lock_rows(rows)
    # A single identity event covers every dependent row on restore.
    record_account_erasure(identity.pk)
    _expire_sessions(owner)
    grants.delete()
    tastings.delete()
    teas.delete()
    owner.delete()
