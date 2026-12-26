import hashlib
import json
from contextlib import contextmanager
from dataclasses import dataclass
from uuid import UUID

from django.contrib.auth.models import User
from django.db import transaction

from tea.features.collection.models import Tea

from .exceptions import DraftConflictError, TastingInputError
from .models import ObservationGroup, Pick, PurgedReceipt, Tasting
from .queries import active_tastings


@dataclass(frozen=True)
class SaveResult:
    id: int
    draft_id: UUID
    created: bool


def lock_save_owner(owner_id):
    """Serialize saves and purges in the caller's transaction."""
    return User.objects.select_for_update().get(pk=owner_id)


def record_purged_receipts(locked_rows):
    """Retain retry evidence before removing the locked tastings."""
    PurgedReceipt.objects.bulk_create(
        [
            PurgedReceipt(
                owner_id=row.owner_id,
                draft_id=row.draft_id,
                tasting_id=row.pk,
                fingerprint=row.fingerprint,
            )
            for row in locked_rows
        ]
    )


def _saved_receipt(owner, draft):
    # A replay can refer to an archived tea or a deleted tasting.
    tasting = Tasting.objects.filter(owner=owner, draft_id=draft)
    existing = tasting.values_list("pk", "fingerprint").first()
    if existing:
        return existing
    purged = PurgedReceipt.objects.filter(owner=owner, draft_id=draft)
    return purged.values_list("tasting_id", "fingerprint").first()


def _submission_fingerprint(payload):
    encoded = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode()
    return hashlib.sha256(encoded).hexdigest()


def _resolve_tea(owner, data):
    if "inline" in data:
        return Tea.objects.create(owner=owner, **data.pop("inline"))
    tea = (
        Tea.objects.select_for_update()
        .filter(owner=owner, pk=data.pop("tea"), archived_at=None)
        .first()
    )
    if tea is None:
        raise TastingInputError("Tea unavailable. Choose another tea.")
    return tea


def _save_observations(tasting, groups):
    for group in groups:
        measurements = group.copy()
        ids = measurements.pop("picks")
        strengths = measurements.pop("intensities", {})
        row = ObservationGroup.objects.create(
            tasting=tasting, key=measurements.pop("number", 0), **measurements
        )
        Pick.objects.bulk_create(
            [
                Pick(group=row, node_id=node, intensity=strengths.get(node))
                for node in ids
            ]
        )


@transaction.atomic
def save_tasting(owner_id, payload, *, parse_draft_id, parse_submission):
    """Check the raw draft before validating or writing a submission."""
    owner = lock_save_owner(owner_id)
    fingerprint = _submission_fingerprint(payload)
    draft = parse_draft_id(payload)
    existing = _saved_receipt(owner, draft)
    if existing:
        tasting_id, saved_fingerprint = existing
        if saved_fingerprint != fingerprint:
            raise DraftConflictError("Draft already saved with different content")
        return SaveResult(tasting_id, draft, created=False)

    data = parse_submission(payload).copy()
    tea = _resolve_tea(owner, data)
    groups = data.pop("groups")
    tasting = Tasting.objects.create(
        owner=owner,
        tea=tea,
        wheel_id=data.pop("wheel"),
        fingerprint=fingerprint,
        **data,
    )
    _save_observations(tasting, groups)
    return SaveResult(tasting.pk, tasting.draft_id, created=True)


@contextmanager
def locked_tastings(user):
    """Keep the selected row locked through validation and output."""
    with transaction.atomic():
        yield active_tastings(user).select_for_update()


def locked_tea_reference(tasting):
    """Keep live tea and type stable after locking the tasting."""
    return (
        Tea.objects.filter(pk=tasting.tea_id, owner_id=tasting.owner_id)
        .select_related("type")
        .select_for_update(no_key=True)
    )


def correct_metadata(row, changes):
    """Apply validated changes to one locked tasting."""
    data = changes.copy()
    seen = set()
    for group in data.pop("groups", []):
        measurements = group.copy()
        key = measurements.pop("number", 0)
        if (
            key in seen
            or not measurements
            or not row.groups.filter(key=key).update(**measurements)
        ):
            raise TastingInputError(
                "Expected distinct existing groups and measurements"
            )
        seen.add(key)
    for field, value in data.items():
        setattr(row, field, value)
    row.save(update_fields=list(data))
