"""Manage grants while the caller holds the owner's tasting lock."""

from uuid import uuid4

from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied
from django.db import transaction
from django.utils.timezone import now

from tea.features.retention.services import ensure_delivery, record_grant_revocation
from tea.features.tastings.models import Tasting

from .models import ShareLink


def _rotate_revision(tasting):
    """Assign the next revision for the caller's pending write."""
    tasting.share_revision = uuid4()


def revoke_locked_link(tasting):
    """Delete the grant and rotate the revision once, even if private.

    The caller must save the tasting in the same transaction.
    """
    if _invalidate(tasting):
        record_grant_revocation(tasting)


def _invalidate(tasting):
    count, _ = ShareLink.objects.filter(tasting=tasting).delete()
    tasting.sharelink = None
    _rotate_revision(tasting)
    return count


def invalidate_restored_link(tasting):
    """Apply a confirmed event without generating a second one."""
    _invalidate(tasting)
    tasting.save(update_fields=["share_revision"])


class ShareConflictError(Exception):
    """The client must refresh the current grant and revision."""


def _check_revision(tasting, revision):
    if revision != str(tasting.share_revision):
        raise ShareConflictError


def issue_link(tasting, revision):
    _check_revision(tasting, revision)
    link = getattr(tasting, "sharelink", None)
    if link:
        return link
    link = ShareLink.objects.create(tasting=tasting)
    _rotate_revision(tasting)
    tasting.save(update_fields=["share_revision"])
    return link


def change_note_consent(tasting, revision, *, read_consent):
    _check_revision(tasting, revision)
    link = getattr(tasting, "sharelink", None)
    if not link:
        raise ShareConflictError
    consent = read_consent()
    if link.include_notes and not consent:
        record_grant_revocation(tasting)
    link.include_notes = consent
    link.save(update_fields=["include_notes"])
    _rotate_revision(tasting)
    tasting.save(update_fields=["share_revision"])
    return link


def withdraw_link(tasting, revision):
    _check_revision(tasting, revision)
    if getattr(tasting, "sharelink", None) is None:
        ensure_delivery()
        return
    revoke_locked_link(tasting)
    tasting.save(update_fields=["share_revision"])


def _fresh(verified_at):
    return 0 <= now().timestamp() - verified_at < 300


@transaction.atomic
def withdraw_approved_grant(operator_id, tasting_id, revision, verified_at):
    """Recheck the admitted operator before locking the exact grant."""
    operator = User.objects.select_for_update().filter(
        pk=operator_id, is_active=True, is_staff=True, is_superuser=True
    )
    if not operator.exists() or not _fresh(verified_at):
        raise PermissionDenied
    tasting = (
        Tasting.objects.select_for_update()
        .only("draft_id", "share_revision")
        .filter(pk=tasting_id, deleted_at=None)
        .first()
    )
    if (
        tasting is None
        or not _fresh(verified_at)
        or getattr(tasting, "sharelink", None) is None
    ):
        raise ShareConflictError
    withdraw_link(tasting, revision)


def update_sharing(tasting, revision, change):
    """Apply a validated single-field change under the tasting lock."""
    if "enabled" in change:
        operation = issue_link if change["enabled"] else withdraw_link
        return operation(tasting, revision)
    return change_note_consent(
        tasting, revision, read_consent=lambda: change["include_notes"]
    )
