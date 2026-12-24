from contextlib import contextmanager

from django.db import transaction
from django.utils.timezone import now

from tea.features.sharing.services import revoke_locked_link
from tea.features.tastings.services import locked_tastings

from .queries import trashed_tastings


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
    revoke_locked_link(tasting)
    tasting.save(update_fields=["deleted_at", "share_revision"])


def restore_tasting(tasting):
    """Restore a locked tasting without creating a grant."""
    tasting.deleted_at = None
    tasting.save(update_fields=["deleted_at", "share_revision"])


@transaction.atomic
def purge_tastings(user, confirmed_ids):
    rows = trashed_tastings(user).filter(pk__in=confirmed_ids)
    ids = list(rows.select_for_update().order_by("pk").values_list("pk", flat=True))
    rows.filter(pk__in=ids).delete()
