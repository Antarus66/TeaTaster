import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError

from tea.features.wheels.queries import export_review
from tea.features.wheels.services import import_review
from tea.features.wheels.types import LANGUAGES
from tea.features.wheels.validators import validate_review


def unique_fields(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate field {key}")
        result[key] = value
    return result


class Command(BaseCommand):
    help = "Export, validate or import reviewed labels for an exact catalog."

    def add_arguments(self, parser):
        parser.add_argument(
            "operation", choices=("export", "dry-run", "import", "check")
        )
        parser.add_argument("file", nargs="?")

    def handle(self, operation, file, **options):
        try:
            if operation == "export":
                data = json.dumps(export_review(), indent=2, ensure_ascii=False)
                if file:
                    with Path(file).open("x", encoding="utf-8") as target:
                        target.write(data + "\n")
                    return
                return data
            if operation == "check":
                stored = export_review(stored_only=True)
                for batch in stored["versions"]:
                    count = sum(
                        all(n[key] for key in LANGUAGES) for n in batch["entries"]
                    )
                    self.stdout.write(
                        f"Version {batch['id']}: {count}/{len(batch['entries'])}"
                    )
                validate_review(stored, stored)
                return f"Covered {len(stored['catalog']['entries'])} catalog rows"
            if not file:
                raise CommandError("Supply the reviewed export.")
            manifest = json.loads(
                Path(file).read_text(encoding="utf-8"), object_pairs_hook=unique_fields
            )
            versions, rows = import_review(manifest, dry_run=operation == "dry-run")
            return f"{operation}: {versions} versions, {rows} catalog rows"
        except (ValueError, OSError) as error:
            raise CommandError(str(error)) from error
