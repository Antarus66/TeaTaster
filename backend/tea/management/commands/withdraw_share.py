"""Use a protected, short-lived staff approval for one revision."""

import json
import os
import stat
from pathlib import Path
from uuid import UUID, uuid4

from django.core.exceptions import PermissionDenied
from django.core.management.base import BaseCommand, CommandError
from django.utils.timezone import now

from tea.features.sharing.services import withdraw_approved_grant

_APPROVALS = Path("/run/tea-share-approvals")


def _read_approval():
    # The independent MFA verifier installs files here. A web worker
    # runs as nobody. Neither it nor a caller-selected UID is eligible.
    uid = os.geteuid()
    if uid in (0, 65534) or uid != os.getuid():
        raise PermissionDenied
    directory = _APPROVALS.lstat()
    if (
        not stat.S_ISDIR(directory.st_mode)
        or directory.st_uid != 0
        or directory.st_mode & 0o022
    ):
        raise PermissionDenied
    path = _APPROVALS / f"{uid}.json"
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, "rb") as stream:
        info = os.fstat(fd)
        if (
            not stat.S_ISREG(info.st_mode)
            or info.st_uid != 0
            or info.st_gid != os.getegid()
            or stat.S_IMODE(info.st_mode) != 0o440
            or info.st_nlink != 1
            or info.st_size > 1024
        ):
            raise PermissionDenied
        return json.loads(stream.read(1024))


def _withdraw(tasting, revision):
    approval = _read_approval()
    operator = approval["operator_id"]
    verified = approval["verified_at"]
    if (
        type(operator) is not int
        or type(verified) is not int
        or type(approval["tasting_id"]) is not int
        or approval["staff_mfa"] is not True
        or approval["tasting_id"] != int(tasting)
        or approval["revision"] != str(UUID(revision))
    ):
        raise PermissionDenied
    withdraw_approved_grant(operator, int(tasting), revision, verified)


class Command(BaseCommand):
    help = "Withdraw one approved sharing grant. Never pass a public link."

    def add_arguments(self, parser):
        parser.add_argument("--tasting", required=True)
        parser.add_argument("--revision", required=True)
        parser.add_argument("--confirm", action="store_true", required=True)

    def handle(self, *args, **options):
        reference = uuid4().hex
        try:
            if options["confirm"] is not True:
                raise PermissionDenied
            _withdraw(options["tasting"], options["revision"])
        except Exception:
            # A delivery failure can follow a committed revocation.
            # Never include credentials, grant state or database errors.
            raise CommandError(f"Unconfirmed {now().isoformat()} {reference}") from None
        self.stdout.write(f"Withdrawn {now().isoformat()} {reference}")
