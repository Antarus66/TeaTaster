from django.core.management.base import BaseCommand
from django.db import transaction

from tea.features.wheels.seeding import initialize_catalog, print_edition, seed


class Command(BaseCommand):
    help = "Initialize the reference catalog and three published wheels once."

    @transaction.atomic
    def handle(self, **options):
        seed()
        print_edition()
        initialize_catalog()
