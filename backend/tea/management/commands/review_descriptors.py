"""Private, read-only by default descriptor review."""

import json
from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import IntegrityError, connection, transaction

from tea.features.tastings.queries import descriptor_usage
from tea.features.wheels.services.audit import descriptor_inventory
from tea.features.wheels.services.decisions import review_descriptors

from .wheel_translations import unique_fields


class Command(BaseCommand):
    help = "Audit vocabulary, preview exact decisions or apply a reviewed batch."

    def add_arguments(self, parser):
        parser.add_argument(
            "operation",
            choices=("audit", "dry-run", "apply"),
            nargs="?",
            default="audit",
        )
        parser.add_argument("file", nargs="?")
        parser.add_argument("--pair", nargs=2, action="append", default=[])
        parser.add_argument("--actor", help="Operator accountable for an applied batch")

    def handle(self, operation, file, pair, actor, **options):
        try:
            outermost = not connection.in_atomic_block
            with transaction.atomic():
                if operation != "apply" and outermost:
                    with connection.cursor() as cursor:
                        cursor.execute(
                            "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY"
                        )
                result = self._run(operation, file, pair, actor)
            return json.dumps(result, indent=2, ensure_ascii=False, sort_keys=True)
        except ValidationError as error:
            raise CommandError(" ".join(error.messages)) from error
        except (ValueError, OSError) as error:
            raise CommandError(str(error)) from error
        except IntegrityError as error:
            raise CommandError(
                "Conflicting change. Audit the current inventory."
            ) from error

    def _run(self, operation, file, pair, actor):
        if operation == "audit":
            if actor or file:
                raise CommandError("Audit accepts --pair and writes to stdout.")
            return descriptor_inventory(descriptor_usage, nominations=pair)
        if not file or pair:
            raise CommandError("Supply one reviewed manifest without --pair.")
        if operation == "apply" and not actor:
            raise CommandError("Supply --actor when applying decisions.")
        manifest = json.loads(
            Path(file).read_text(encoding="utf-8"), object_pairs_hook=unique_fields
        )
        return review_descriptors(
            manifest,
            descriptor_usage,
            actor=actor or "dry-run",
            apply=operation == "apply",
        )
