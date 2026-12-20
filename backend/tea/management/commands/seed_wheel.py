from django.core.management.base import BaseCommand
from tea.catalog import seed


class Command(BaseCommand):
    help = "Initialize the original wheel once."

    def handle(self, **options):
        self.stdout.write(str(seed().pk))
