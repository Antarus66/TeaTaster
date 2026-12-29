from django.core.management import BaseCommand
from django.db import transaction

from tea.features.wheels.models import CatalogNode, Composition
from tea.features.wheels.seeding import (
    print_edition,
    refresh_labels,
    refresh_offers,
    seed,
)
from tea.features.wheels.seeding.illustrated import promote
from tea.features.wheels.seeding.standard import install_fresh
from tea.features.wheels.services.named import reserve_names


class Command(BaseCommand):
    help = "Initialize TeaRoom and the shared 128-aroma TeaWheel once."

    @transaction.atomic
    def handle(self, **options):
        seed()
        for name in ("TeaWheel", "TeaRoom"):
            Composition.objects.get_or_create(name=name)
        if not Composition.objects.get(pk="TeaWheel").current_id:
            print_edition()
            if CatalogNode.objects.filter(cs=None).exists():
                self.stderr.write("Complete translation review before consolidation.")
                return
            install_fresh()
        refresh_labels()
        promote()
        reserve_names()
        refresh_offers()
