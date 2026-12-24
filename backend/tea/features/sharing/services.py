"""Manage grants while the caller holds the owner's tasting lock."""

from uuid import uuid4

from tea.models import ShareLink


def revoke_locked_link(tasting):
    """Delete the grant and rotate the revision once, even if private.

    The caller must save the tasting in the same transaction.
    """
    ShareLink.objects.filter(tasting=tasting).delete()
    tasting.share_revision = uuid4()


class ShareConflictError(Exception):
    """The client must refresh the current grant and revision."""


def _check_revision(tasting, revision):
    if revision != str(tasting.share_revision):
        raise ShareConflictError


def _rotate_revision(tasting):
    tasting.share_revision = uuid4()
    tasting.save(update_fields=["share_revision"])


def issue_link(tasting, revision):
    link = ShareLink.objects.filter(tasting=tasting).first()
    # Legacy clients can omit the revision on issue only.
    if revision is not None:
        _check_revision(tasting, revision)
    if link:
        return link
    link = ShareLink.objects.create(tasting=tasting)
    _rotate_revision(tasting)
    return link


def change_note_consent(tasting, revision, *, read_consent):
    link = ShareLink.objects.filter(tasting=tasting).first()
    _check_revision(tasting, revision)
    if not link:
        raise ShareConflictError
    link.include_notes = read_consent()
    link.save(update_fields=["include_notes"])
    _rotate_revision(tasting)
    return link


def withdraw_link(tasting, revision):
    if not ShareLink.objects.filter(tasting=tasting).exists():
        return
    _check_revision(tasting, revision)
    revoke_locked_link(tasting)
    tasting.save(update_fields=["share_revision"])
