from django.core.management.base import BaseCommand, CommandError

from tea.features.tastings.trash.services import expire_trash


class Command(BaseCommand):
    help = "Count or remove eligible trash in bounded transactions."

    def add_arguments(self, parser):
        mode = parser.add_mutually_exclusive_group(required=True)
        mode.add_argument("--dry-run", action="store_true")
        mode.add_argument("--apply", action="store_true")

    def handle(self, *args, **options):
        try:
            count = expire_trash(dry_run=options["dry_run"])
        except Exception:
            raise CommandError("Trash cleanup failed.") from None
        self.stdout.write(str(count))
