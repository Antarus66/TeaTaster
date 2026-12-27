"""The application fixes these deadlines. Jobs cannot override them."""

from django.db.migrations.recorder import MigrationRecorder

from .. import COPIES, LOGS, SECURITY, TRASH

__all__ = ["COPIES", "LOGS", "SECURITY", "TRASH", "activation", "deletion_cutoff"]


def activation():
    return MigrationRecorder.Migration.objects.get(
        app="tea", name="0015_retention"
    ).applied


def deletion_cutoff(instant):
    """No automatic purges until a full window after activation."""
    cutoff = instant - TRASH
    return cutoff if activation() <= cutoff else None
