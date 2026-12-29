"""Reproduce the 0025 installation before testing historical updates."""

from django.db import transaction

from ..seeding import (
    initialize_catalog,
    print_edition,
    refresh_labels,
    refresh_offers,
    seed,
    seed_shino,
)
from ..seeding.citrus import initialize_citrus
from ..seeding.flowing import update_minimalist
from ..seeding.mountains import add_cloudy_mountains


@transaction.atomic
def seed_legacy(stderr=None):
    seed()
    print_edition()
    initialize_catalog(premium=True)
    refresh_labels()
    if warning := update_minimalist():
        if stderr:
            stderr.write(warning)
    seed_shino()
    if warning := add_cloudy_mountains():
        if stderr:
            stderr.write(warning)
    initialize_citrus()
    refresh_offers()


def seed_archived_catalog():
    """Recreate an archived catalog for migration tests."""
    from ..seeding.consolidation import consolidate

    seed_legacy()
    consolidate()
