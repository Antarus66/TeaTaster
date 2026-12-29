"""Preview conversion of a 0029 installation without writing data."""

import json

from django.core.exceptions import ValidationError
from django.core.management import BaseCommand, CommandError
from django.db import connection, transaction
from django.db.migrations.loader import MigrationLoader
from django.db.migrations.recorder import MigrationRecorder

from tea.features.wheels.seeding.reconciliation import audit

SOURCE = ("tea", "0029_sensory_vocabulary")


class Command(BaseCommand):
    help = "Check collection membership sources before upgrading 0029."

    @transaction.atomic
    def handle(self, **options):
        with connection.cursor() as cursor:
            cursor.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
        ledger = MigrationRecorder(connection).applied_migrations()
        if SOURCE not in ledger or any(
            app == "tea" and name > SOURCE[1] for app, name in ledger
        ):
            raise CommandError("Run on a restored 0029_sensory_vocabulary database.")
        loader = MigrationLoader(None, replace_migrations=False)
        registry = loader.project_state([SOURCE]).apps
        try:
            result = audit(registry)
        except ValidationError as error:
            raise CommandError(" ".join(error.messages)) from error
        return json.dumps(result, sort_keys=True)
