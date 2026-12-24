from django.core.management.base import BaseCommand

from tea.features.wheels.seeding import print_edition, seed


class Command(BaseCommand):
    help = "Initialize the original wheel once."

    def handle(self, **options):
        seed()
        print_edition()
