from django.core.management.base import BaseCommand, CommandError

from tea.features.retention.services import deliver_pending
from tea.features.retention.services.journal import configured_journal


class Command(BaseCommand):
    help = "Verify the independent journal and retry unacknowledged deliveries."

    def handle(self, *args, **options):
        try:
            journal = configured_journal()
            if journal is None:
                raise CommandError
            head = deliver_pending(journal)
        except Exception:
            raise CommandError("Delivery incomplete. Keep recovery closed.") from None
        self.stdout.write(str(head))
