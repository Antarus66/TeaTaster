from django.core.management.base import BaseCommand

from tea.features.accounts.services import obsolete_tokens


class Command(BaseCommand):
    help = "Count unused provider tokens. Supply --apply to delete them."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true")

    def handle(self, *args, **options):
        tokens = obsolete_tokens()
        if options["apply"]:
            self.stdout.write(f"Removed {tokens.delete()[0]} tokens.")
        else:
            self.stdout.write(f"Found {tokens.count()} unused tokens.")
