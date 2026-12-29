from django.core.management import BaseCommand, CommandError
from django.db import transaction

from tea.features.wheels.models import CatalogNode, Composition
from tea.features.wheels.seeding import (
    initialize_catalog,
    print_edition,
    refresh_labels,
    refresh_offers,
    seed,
    seed_shino,
)
from tea.features.wheels.seeding.citrus import initialize_citrus
from tea.features.wheels.seeding.consolidation import consolidate, install_fresh
from tea.features.wheels.seeding.flowing import update_minimalist
from tea.features.wheels.seeding.illustrated import promote
from tea.features.wheels.seeding.mountains import add_cloudy_mountains
from tea.features.wheels.services.named import reserve_names


class Command(BaseCommand):
    help = "Initialize the two shared collections and their publications once."

    def add_arguments(self, parser):
        parser.add_argument(
            "--restore-minimalist-v1",
            action="store_true",
            help="Explain why the archived version must stay pinned only.",
        )

    @transaction.atomic
    def handle(self, **options):
        if options["restore_minimalist_v1"]:
            raise CommandError("The archived Minimalist cannot replace TeaWheel.")
        seed()
        for name in ("TeaWheel", "TeaRoom"):
            Composition.objects.get_or_create(name=name)
        if Composition.objects.get(pk="TeaWheel").current_id:
            refresh_labels()
            promote()
            reserve_names()
            refresh_offers()
            return
        print_edition()
        fresh = initialize_catalog(premium=True)
        refresh_labels()
        if CatalogNode.objects.filter(cs=None).exists():
            self.stderr.write("Complete translation review before consolidation.")
            return
        if fresh:
            install_fresh()
        else:
            if warning := update_minimalist():
                raise CommandError(warning)
            seed_shino()
            if warning := add_cloudy_mountains():
                raise CommandError(warning)
            initialize_citrus()
            consolidate()
        promote()
        reserve_names()
        refresh_offers()
