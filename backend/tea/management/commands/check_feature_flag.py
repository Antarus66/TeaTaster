from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from config.feature_flags import check_flag
from config.flag_keys import AUTH_PROVIDERS


class Command(BaseCommand):
    help = "Check one boolean flag without sending evaluation events."

    def add_arguments(self, parser):
        parser.add_argument("key")
        parser.add_argument("--subject-id", default="tea-taster-probe")
        parser.add_argument("--datafile", type=Path, help="Local JSON for offline use.")

    def handle(self, *args, **options):
        path = options["datafile"] or settings.FEATURE_FLAGS_FILE
        if (
            options["key"] not in AUTH_PROVIDERS
            and not path
            and not settings.FEATURE_FLAG_SDK_KEY
        ):
            raise CommandError(
                "Configure the feature flag provider or supply --datafile."
            )
        try:
            enabled = check_flag(
                options["key"],
                subject_id=options["subject_id"],
                datafile=str(path) if path else "",
            )
        except Exception:
            raise CommandError(
                "Could not evaluate the flag. Check the key and configuration."
            ) from None
        return "enabled" if enabled else "disabled"
