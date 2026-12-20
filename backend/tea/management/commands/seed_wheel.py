from django.core.management.base import BaseCommand
from tea.catalog import seed, print_edition


class Command(BaseCommand):
    help = "Initialize the original wheel once."

    def handle(self, **options):
        seed()
        self.stdout.write(str(print_edition().pk))
