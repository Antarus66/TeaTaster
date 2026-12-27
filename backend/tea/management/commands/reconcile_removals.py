"""Reconcile a closed restore. This command never opens access."""

from uuid import uuid4

from django.contrib.sessions.models import Session
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from tea.features.accounts.models import Identity
from tea.features.collection.models import Tea
from tea.features.retention.models import RemovalEvent
from tea.features.retention.services import reconcile, tasting_reference
from tea.features.retention.services.journal import configured_journal
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.features.tastings.services import record_purged_receipts


def _erase_account(reference):
    identity = Identity.objects.select_related("user").filter(pk=reference).first()
    if identity:
        Tasting.objects.filter(owner=identity.user).delete()
        Tea.objects.filter(owner=identity.user).delete()
        identity.user.delete()


def _apply(event):
    if event.kind == RemovalEvent.Kind.ACCOUNT:
        _erase_account(event.reference)
        return
    for row in Tasting.objects.only("draft_id", "owner_id", "fingerprint").iterator():
        if tasting_reference(row) == event.reference:
            if event.kind == RemovalEvent.Kind.TASTING:
                record_purged_receipts([row])
                row.delete()
            else:
                ShareLink.objects.filter(tasting=row).delete()
                row.share_revision = uuid4()
                row.save(update_fields=["share_revision"])
            return


@transaction.atomic
def recover(journal, watermark, *, isolated):
    reconcile(journal, watermark, _apply, isolated=isolated)
    Session.objects.all().delete()


class Command(BaseCommand):
    help = "Reconcile a closed, isolated recovery database."

    def add_arguments(self, parser):
        parser.add_argument("--isolated", action="store_true", required=True)
        parser.add_argument("--watermark", type=int, required=True)
        parser.add_argument("--journal")

    def handle(self, *args, **options):
        try:
            recover(
                options["journal"] or configured_journal(),
                options["watermark"],
                isolated=options["isolated"],
            )
        except Exception:
            raise CommandError(
                "Recovery verification failed. Keep access closed."
            ) from None
