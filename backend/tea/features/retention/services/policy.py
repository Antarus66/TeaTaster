"""The application fixes these deadlines. Jobs cannot override them."""

from datetime import timedelta

from django.db.migrations.recorder import MigrationRecorder

TRASH = timedelta(days=30)
LOGS = timedelta(days=30)
SECURITY = timedelta(days=90)
COPIES = timedelta(days=30)


def activation():
    return MigrationRecorder.Migration.objects.get(
        app="tea", name="0015_retention"
    ).applied


def deletion_cutoff(instant):
    """No automatic purges until a full window after activation."""
    cutoff = instant - TRASH
    return cutoff if activation() <= cutoff else None
