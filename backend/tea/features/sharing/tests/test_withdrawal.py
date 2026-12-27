"""Verify that only an admitted administrator can close one grant."""

import os
import stat
from concurrent.futures import ThreadPoolExecutor
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
from types import SimpleNamespace
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import connections
from django.test import SimpleTestCase, TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.retention.models import RemovalEvent
from tea.features.retention.services import tasting_reference
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.management.commands import withdraw_share
from tea.tests.fixtures import accepted_member, payload


class ExecutionContextTests(SimpleTestCase):
    def test_only_a_protected_regular_file_for_this_uid_is_accepted(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "45.json"
            path.write_text('{"operator_id": 7}')
            directory = SimpleNamespace(st_uid=0, st_mode=stat.S_IFDIR | 0o755)
            valid = {
                "st_uid": 0,
                "st_gid": os.getegid(),
                "st_mode": stat.S_IFREG | 0o440,
                "st_nlink": 1,
                "st_size": path.stat().st_size,
            }
            with (
                patch.object(withdraw_share.os, "getuid", return_value=45),
                patch.object(withdraw_share.os, "geteuid", return_value=45),
                patch.object(withdraw_share, "_APPROVALS", Path(folder)),
                patch.object(Path, "lstat", return_value=directory),
                patch.object(os, "fstat") as details,
            ):
                details.return_value = SimpleNamespace(**valid)
                self.assertEqual(withdraw_share._read_approval(), {"operator_id": 7})
                for bad in (
                    {"st_uid": 45},
                    {"st_gid": os.getegid() + 1},
                    {"st_mode": stat.S_IFREG | 0o660},
                    {"st_mode": stat.S_IFREG | 0o444},
                    {"st_nlink": 2},
                    {"st_size": 1025},
                ):
                    details.return_value = SimpleNamespace(**(valid | bad))
                    with self.assertRaises(PermissionDenied):
                        withdraw_share._read_approval()
                path.unlink()
                path.symlink_to("another.json")
                with self.assertRaises(OSError):
                    withdraw_share._read_approval()

    def test_root_service_and_switched_identities_are_denied(self):
        for real, effective in ((0, 0), (65534, 65534), (45, 99)):
            with (
                patch.object(withdraw_share.os, "getuid", return_value=real),
                patch.object(withdraw_share.os, "geteuid", return_value=effective),
                self.assertRaises(PermissionDenied),
            ):
                withdraw_share._read_approval()

    def test_unprotected_and_redirected_directories_are_denied(self):
        for uid, mode in ((99, 0o755), (0, 0o777), (0, 0o775), (0, 0o755)):
            kind = stat.S_IFLNK if uid == 0 and mode == 0o755 else stat.S_IFDIR
            directory = SimpleNamespace(st_uid=uid, st_mode=kind | mode)
            with (
                patch.object(withdraw_share.os, "getuid", return_value=45),
                patch.object(withdraw_share.os, "geteuid", return_value=45),
                patch.object(withdraw_share, "_APPROVALS") as root,
                self.assertRaises(PermissionDenied),
            ):
                root.lstat.return_value = directory
                withdraw_share._read_approval()


class WithdrawalTests(TransactionTestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser("operator")
        self.owner = accepted_member("owner")
        self.member = APIClient()
        self.member.force_authenticate(self.owner)
        saved = self.member.post(
            "/api/v2/tastings/", dict(payload(), notes="fixture-secret"), format="json"
        )
        self.path = saved["Location"] + "sharing/"
        self.initial = self.update(enabled=True)
        self.row = Tasting.objects.get()
        self.revision = str(self.row.share_revision)
        self.approval = {
            "operator_id": self.admin.pk,
            "tasting_id": self.row.pk,
            "revision": self.revision,
            "staff_mfa": True,
            "verified_at": int(now().timestamp()),
        }
        self.arguments = ("--tasting", str(self.row.pk), "--revision", self.revision)

    def update(self, **body):
        current = self.member.get(self.path)
        result = self.member.patch(
            self.path, body, format="json", HTTP_IF_MATCH=current["ETag"]
        )
        self.assertEqual(result.status_code, 200)
        return result

    def run_command(self):
        output = StringIO()
        call_command("withdraw_share", *self.arguments, "--confirm", stdout=output)
        self.assertRegex(output.getvalue(), r"^Withdrawn \S+ [0-9a-f]{32}\n$")

    def denied(self, **changes):
        with (
            patch.object(
                withdraw_share, "_read_approval", return_value=self.approval | changes
            ),
            self.assertRaisesRegex(CommandError, r"^Unconfirmed \S+ [0-9a-f]{32}$"),
        ):
            self.run_command()

    def test_admission_bound_to_role_revision_and_time(self):
        with self.assertRaises(CommandError):
            call_command("withdraw_share", *self.arguments)
        with self.assertRaisesRegex(CommandError, "^Unconfirmed "):
            self.run_command()
        self.denied(staff_mfa=False)
        self.denied(operator_id=self.owner.pk)
        self.denied(verified_at=self.approval["verified_at"] - 301)
        self.denied(verified_at=self.approval["verified_at"] + 30)
        self.denied(tasting_id=self.row.pk + 1)
        self.denied(revision=str(uuid4()))
        for flag in ("is_active", "is_staff", "is_superuser"):
            User.objects.filter(pk=self.admin.pk).update(**{flag: False})
            self.denied()
            User.objects.filter(pk=self.admin.pk).update(**{flag: True})
        self.assertEqual(self.member.get(self.path).json(), self.initial.json())
        self.assertFalse(RemovalEvent.objects.exists())

    def test_withdrawal_preserves_notes_and_unrelated_grants(self):
        another = self.member.post("/api/v2/tastings/", payload(), format="json")
        other = ShareLink.objects.create(tasting_id=another.json()["id"])
        public = (
            "/api/v2/public/tastings/"
            + self.initial.json()["path"].split("/")[-1]
            + "/"
        )
        previous = Tasting.objects.values().get(pk=self.row.pk)
        with patch.object(withdraw_share, "_read_approval", return_value=self.approval):
            self.run_command()
        self.denied()
        self.assertEqual(APIClient().get(public).status_code, 404)
        self.assertTrue(
            ShareLink.objects.filter(pk=other.pk, token=other.token).exists()
        )
        saved = Tasting.objects.values().get(pk=self.row.pk)
        self.assertNotEqual(saved.pop("share_revision"), previous.pop("share_revision"))
        self.assertEqual(saved, previous)
        event = RemovalEvent.objects.get()
        self.assertEqual(event.kind, RemovalEvent.Kind.GRANT)
        self.assertEqual(event.reference, tasting_reference(self.row))
        stale = self.member.patch(
            self.path,
            {"include_notes": True},
            format="json",
            HTTP_IF_MATCH=self.initial["ETag"],
        )
        self.assertEqual(stale.status_code, 412)
        replacement = self.update(enabled=True).json()
        self.denied()
        self.assertEqual(self.member.get(self.path).json(), replacement)
        self.assertEqual(RemovalEvent.objects.count(), 1)

    def test_reject_consent_change_and_rollback_on_failure(self):
        with patch.object(Tasting, "save", side_effect=RuntimeError("fixture-secret")):
            self.denied()
        self.assertEqual(self.member.get(self.path).json(), self.initial.json())
        changed = self.update(include_notes=True)
        self.denied()
        self.assertEqual(self.member.get(self.path).json(), changed.json())
        self.assertFalse(RemovalEvent.objects.exists())

    def test_concurrent_withdrawal_rotates_once(self):
        barrier = Barrier(2, timeout=10)

        def act(_):
            try:
                barrier.wait()
                self.run_command()
                return True
            except CommandError:
                return False
            finally:
                connections.close_all()

        with (
            patch.object(withdraw_share, "_read_approval", return_value=self.approval),
            ThreadPoolExecutor(max_workers=2) as pool,
        ):
            self.assertCountEqual(pool.map(act, range(2)), [True, False])
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(RemovalEvent.objects.count(), 1)

    def test_concurrent_consent_cannot_modify_a_replacement(self):
        barrier = Barrier(2, timeout=10)

        def act(automatic):
            try:
                barrier.wait()
                if automatic:
                    self.run_command()
                    return "withdrawn"
                member = APIClient()
                member.force_authenticate(self.owner)
                return member.patch(
                    self.path,
                    {"include_notes": True},
                    format="json",
                    HTTP_IF_MATCH=self.initial["ETag"],
                ).status_code
            except CommandError:
                return "denied"
            finally:
                connections.close_all()

        with (
            patch.object(withdraw_share, "_read_approval", return_value=self.approval),
            ThreadPoolExecutor(max_workers=2) as pool,
        ):
            outcomes = list(pool.map(act, (True, False)))
        self.assertIn(outcomes, (["withdrawn", 412], ["denied", 200]))
        self.assertEqual(RemovalEvent.objects.count(), int(outcomes[0] == "withdrawn"))
        self.assertEqual(ShareLink.objects.exists(), outcomes[1] == 200)
