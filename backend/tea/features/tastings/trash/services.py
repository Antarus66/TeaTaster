from contextlib import contextmanager
from uuid import uuid4

from django.db import transaction
from django.utils.timezone import now

from tea.features.retention.services import record_tasting_removals
from tea.features.retention.services.policy import deletion_cutoff
from tea.features.sharing.services import revoke_locked_link
from tea.features.tastings.models import Tasting
from tea.features.tastings.services import (
    lock_save_owner,
    record_purged_receipts,
)

from .queries import owner_tastings, trashed_tastings


class StaleEntryError(Exception):
    """A confirmed tasting was restored and moved to trash again."""


@contextmanager
def locked_state_candidates(user):
    """Lock either state before testing the requested transition."""
    with transaction.atomic():
        yield owner_tastings(user).select_for_update()


def set_tasting_state(tasting, *, trashed: bool):
    """Apply a transition in the caller's locked transaction."""
    if (tasting.deleted_at is not None) == trashed:
        return
    fields = ["deleted_at", "entry_version", "lifecycle_version"]
    if trashed:
        tasting.deleted_at = now()
        tasting.entry_version = uuid4()
        revoke_locked_link(tasting)
        fields.append("share_revision")
    else:
        tasting.deleted_at = None
        tasting.entry_version = None
    tasting.lifecycle_version = uuid4()
    tasting.save(update_fields=fields)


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
    _remove(rows, locked)


def _remove(rows, locked):
    record_purged_receipts(locked)
    record_tasting_removals(locked)
    rows.filter(pk__in=[row.pk for row in locked]).delete()


@transaction.atomic
def _expire_owner(owner_id, candidates, cutoff):
    from django.contrib.auth.models import User

    try:
        owner = lock_save_owner(owner_id)
    except User.DoesNotExist:
        return 0
    rows = trashed_tastings(owner).filter(pk__in=candidates, deleted_at__lte=cutoff)
    locked = [
        row
        for row in rows.order_by("pk").select_for_update()
        if row.entry_version
        and (row.deleted_at, row.entry_version) == candidates[row.pk]
    ]
    _remove(rows, locked)
    return len(locked)


def expire_trash(*, dry_run):
    cutoff = deletion_cutoff(now())
    if cutoff is None:
        return 0
    rows = Tasting.objects.filter(deleted_at__lte=cutoff, entry_version__isnull=False)
    if dry_run:
        return rows.count()
    count = last = 0
    while True:
        batch = (
            rows.filter(pk__gt=last)
            .order_by("pk")
            .values_list("pk", "owner_id", "deleted_at", "entry_version")[:100]
        )
        owners = {}
        for last, owner, deleted, version in batch:
            owners.setdefault(owner, {})[last] = (deleted, version)
        if not owners:
            return count
        for owner in sorted(owners):
            count += _expire_owner(owner, owners[owner], cutoff)
