from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from tea.features.wheels.seeding import (
    initialize_catalog,
    print_edition,
    refresh_labels,
    refresh_offers,
    seed,
    seed_shino,
)
from tea.features.wheels.seeding.citrus import initialize_citrus
from tea.features.wheels.seeding.flowing import update_minimalist
from tea.features.wheels.seeding.mountains import add_cloudy_mountains


class Command(BaseCommand):
    help = "Initialize the reference catalog and publish stock wheel updates once."

    def add_arguments(self, parser):
        parser.add_argument(
            "--restore-minimalist-v1",
            action="store_true",
            help="Restore Glazed Cup v1 while keeping both publications.",
        )

    @transaction.atomic
    def handle(self, **options):
        if options["restore_minimalist_v1"]:
            if warning := update_minimalist(restore=True):
                raise CommandError(warning)
            return
        seed()
        print_edition()
        fresh = initialize_catalog(premium=True)
        refresh_labels()
        if warning := update_minimalist():
            self.stderr.write(warning)
        seed_shino()
        if warning := add_cloudy_mountains():
            self.stderr.write(warning)
        initialize_citrus()
        if fresh:
            from tea.features.wheels.models import Head, Wheel

            Head.objects.filter(pk=1).update(
                default_wheel=Wheel.objects.get(key="shino")
            )
        refresh_offers()
