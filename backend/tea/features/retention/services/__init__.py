"""Lock the counter until commit to serialize removals."""

import json
from datetime import datetime
from pathlib import Path
from uuid import NAMESPACE_OID, UUID, uuid5

from django.db import connection, transaction
from django.db.models import F
from django.utils.timezone import is_aware, now

from ..models import RecoveryPosition, RemovalEvent
from .journal import FileJournal, RecoveryGapError, S3Journal, configured_journal
from .policy import COPIES

__all__ = [
    "RecoveryGapError",
    "S3Journal",
    "deliver_through",
    "deliver_pending",
    "ensure_delivery",
    "record_account_erasure",
    "record_grant_revocation",
    "record_tasting_removals",
    "reconcile",
    "tasting_reference",
]


def tasting_reference(row):
    return uuid5(NAMESPACE_OID, f"{row.pk}/{row.draft_id}")


def _append(kind, references):
    if not connection.in_atomic_block:
        raise RecoveryGapError
    if not references:
        ensure_delivery()
        return None
    RecoveryPosition.objects.get_or_create(pk=1)
    counter = RecoveryPosition.objects.filter(pk=1)
    counter.update(committed=F("committed") + len(references))
    end = counter.get().committed
    expires = now() + COPIES
    RemovalEvent.objects.bulk_create(
        [
            RemovalEvent(position=i, kind=kind, reference=reference, expires=expires)
            for i, reference in enumerate(references, start=end - len(references) + 1)
        ]
    )
    ensure_delivery()
    return end


def record_account_erasure(identity_id):
    return _append(RemovalEvent.Kind.ACCOUNT, [identity_id])


def record_tasting_removals(rows):
    return _append(RemovalEvent.Kind.TASTING, [tasting_reference(row) for row in rows])


def record_grant_revocation(tasting):
    return _append(RemovalEvent.Kind.GRANT, [tasting_reference(tasting)])


def _storage(journal):
    if isinstance(journal, FileJournal):
        # Recheck the mounted directory at delivery and replay.
        journal = journal.root
    if isinstance(journal, (str, Path)):
        return FileJournal(journal)
    if not isinstance(journal, S3Journal):
        raise RecoveryGapError
    return journal


def _encode(event):
    return json.dumps(
        [event.pk, event.kind, str(event.reference), event.expires.isoformat()]
    ).encode()


def _decode(data, position):
    number, kind, reference, deadline = json.loads(data)
    event = RemovalEvent(
        position=number,
        kind=RemovalEvent.Kind(kind),
        reference=UUID(reference),
        expires=datetime.fromisoformat(deadline),
    )
    if number != position or not is_aware(event.expires) or data != _encode(event):
        raise RecoveryGapError
    return event


@transaction.atomic
def deliver_through(journal, position):
    """Retry after lost acknowledgments without overwriting events."""
    storage = _storage(journal)
    counter = RecoveryPosition.objects.select_for_update().get(pk=1)
    if not 0 < position <= counter.committed:
        raise RecoveryGapError
    end = max(counter.delivered, position)
    events = RemovalEvent.objects.filter(pk__lte=end).order_by("pk")
    last = 0
    for event in events.iterator():
        if event.pk != last + 1:
            raise RecoveryGapError
        data = _encode(event)
        if event.pk > counter.delivered:
            storage.put(event.pk, data)
        if storage.read(event.pk) != data:
            raise RecoveryGapError
        last = event.pk
    if last != end:
        raise RecoveryGapError
    counter.delivered = end
    counter.save(update_fields=["delivered"])
    return end


@transaction.atomic
def reconcile(journal, watermark, apply_event, *, isolated):
    """Caller attests isolation and provides independent proof."""
    if not isolated or type(watermark) is not int:
        raise RecoveryGapError
    storage = _storage(journal)
    counter, _ = RecoveryPosition.objects.select_for_update().get_or_create(pk=1)
    if watermark < counter.committed:
        raise RecoveryGapError
    for position in range(1, watermark + 1):
        event = _decode(storage.read(position), position)
        if position <= counter.committed:
            if _encode(RemovalEvent.objects.get(pk=position)) != _encode(event):
                raise RecoveryGapError
        else:
            apply_event(event)
            event.save(force_insert=True)
    counter.committed = counter.delivered = watermark
    counter.save()


def deliver_pending(journal):
    state = RecoveryPosition.objects.filter(pk=1).first()
    if not state or not state.committed:
        return 0
    return deliver_through(journal, state.committed)


def ensure_delivery():
    """Never acknowledge a protected write before verified delivery."""
    journal = configured_journal()
    if journal is None:
        return

    def send():
        try:
            deliver_pending(journal)
        except Exception:
            raise RecoveryGapError("Removal acknowledgment unavailable") from None

    transaction.on_commit(send)
