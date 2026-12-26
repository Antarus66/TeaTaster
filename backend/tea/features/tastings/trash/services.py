from contextlib import contextmanager
from uuid import uuid4

from django.db import transaction
from django.utils.timezone import now

from tea.features.sharing.services import revoke_locked_link
from tea.features.tastings.services import (
    lock_save_owner,
    locked_tastings,
    record_purged_receipts,
)

from .queries import trashed_tastings


class StaleEntryError(Exception):
    """A confirmed tasting was restored and moved to trash again."""


@contextmanager
def locked_move_candidates(user, *, restore):
    """Lock the selected owner row in its expected source state."""
    if restore:
        with transaction.atomic():
            yield trashed_tastings(user).select_for_update()
    else:
        with locked_tastings(user) as rows:
            yield rows


def trash_tasting(tasting):
    """Trash a locked tasting and permanently invalidate its link."""
    tasting.deleted_at = now()
    tasting.entry_version = uuid4()
    revoke_locked_link(tasting)
    tasting.save(update_fields=["deleted_at", "entry_version", "share_revision"])


def restore_tasting(tasting):
    """Restore a locked tasting without creating a grant."""
    tasting.deleted_at = None
    tasting.entry_version = None
    tasting.save(update_fields=["deleted_at", "entry_version"])


@transaction.atomic
def purge_tastings(user, ids, entry_versions):
    owner = lock_save_owner(user.pk)
    rows = trashed_tastings(owner).filter(pk__in=ids)
    locked = list(
        rows.select_for_update()
        .order_by("pk")
        .only("owner_id", "draft_id", "fingerprint", "entry_version")
    )
    if any(row.entry_version != entry_versions[str(row.pk)] for row in locked):
        raise StaleEntryError
    record_purged_receipts(locked)
    rows.filter(pk__in=[row.pk for row in locked]).delete()
