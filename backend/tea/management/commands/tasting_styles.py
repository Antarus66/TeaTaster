from uuid import UUID

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError

from tea.features.accounts.models import Identity
from tea.features.memberships.services import set_premium_styles


class Command(BaseCommand):
    help = "Grant or revoke the three premium tasting styles for one account."

    def add_arguments(self, parser):
        parser.add_argument("action", choices=("grant", "revoke"))
        parser.add_argument("identity", type=UUID)

    def handle(self, *args, **options):
        enabled = options["action"] == "grant"
        try:
            set_premium_styles(options["identity"], enabled=enabled)
        except (Identity.DoesNotExist, User.DoesNotExist) as error:
            raise CommandError("Account not found.") from error
        return "Premium styles enabled." if enabled else "Premium styles disabled."
