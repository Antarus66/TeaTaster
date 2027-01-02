import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

from allauth.account.models import EmailAddress
from allauth.socialaccount.models import SocialAccount, SocialToken
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.db import DatabaseError, connections, transaction
from django.test import Client, TestCase, TransactionTestCase, override_settings
from django.utils.timezone import now

from tea.features.accounts.data.serializers import ExportBuffer
from tea.features.accounts.data.services import erase_account, export_snapshot
from tea.features.accounts.models import Identity
from tea.features.accounts.terms.models import TermsReceipt
from tea.features.collection.models import Tea
from tea.features.memberships.models import (
    InvitationProof,
    MembershipGrant,
    MembershipInvitation,
    SubscriptionPlan,
)
from tea.features.memberships.services import grant_membership
from tea.features.memberships.services.invitations import accept_invitation
from tea.features.retention.models import RemovalEvent
from tea.features.retention.services import deliver_through
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Pick, PurgedReceipt, Tasting
from tea.features.tastings.serializers.submission import (
    parse_draft_id,
    parse_submission,
)
from tea.features.tastings.services import save_tasting
from tea.management.commands.reconcile_removals import recover
from tea.tests.fixtures import PROVIDERS, accepted_member, payload

from .registration import MEDIA, SESSION, TERMS, agreement
from .test_terms import verified_callback

ACCOUNT = "/api/v2/account/"
EXPORT = ACCOUNT + "export/"
JSON = "application/json"


def register(test):
    client = Client(enforce_csrf_checks=True)
    verified_callback(client, "github", "/")
    csrf = client.get(SESSION).json()["csrf"]
    response = client.post(TERMS, agreement(), content_type=JSON, HTTP_X_CSRFTOKEN=csrf)
    test.assertEqual(response.status_code, 200)
    return client


def save(owner, body):
    return save_tasting(
        owner.pk, body, parse_draft_id=parse_draft_id, parse_submission=parse_submission
    )


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class DataTests(TestCase):
    def setUp(self):
        self.client = register(self)
        self.owner = User.objects.get()

    def authorize(self, purpose):
        response, _ = verified_callback(self.client, "github", "/account", purpose)
        self.assertEqual(response.url, "/account")
        offer = self.client.get(ACCOUNT, HTTP_ACCEPT=MEDIA).json()
        if purpose == "export":
            self.assertIn("export-account", offer["_links"])
            return None
        return {"confirm": True, **offer["_actions"]["delete-account"]["values"]}

    def delete(self, body):
        return self.client.delete(
            ACCOUNT,
            body,
            content_type=JSON,
            HTTP_X_CSRFTOKEN=self.client.get(SESSION).json()["csrf"],
        )

    def populate(self):
        saved = save(self.owner, payload() | {"notes": "Private"})
        save(self.owner, payload())
        other = accepted_member("other")
        save(other, payload() | {"notes": "Different owner"})
        link = ShareLink.objects.create(tasting_id=saved.id, include_notes=True)
        row = Tasting.objects.filter(owner=self.owner).latest("pk")
        Tasting.objects.filter(pk=row.pk).update(
            deleted_at=now(), entry_version=uuid4()
        )
        Tea.objects.filter(pk=row.tea_id).update(archived_at=now())
        PurgedReceipt.objects.create(
            owner=self.owner, draft_id=uuid4(), tasting_id=100, fingerprint="private"
        )
        return link

    def test_details_without_evidence_and_during_terms_review(self):
        TermsReceipt.objects.all().delete()
        email = EmailAddress.objects.create(
            user=self.owner, email="member@example.test"
        )
        self.assertEqual(self.client.get(ACCOUNT + "?owner=1").status_code, 403)
        account = self.client.get(ACCOUNT).json()
        self.assertIsNone(account["email"])
        self.assertIsNone(account["receipt"])
        self.assertEqual(account["method"], "github")
        email.verified = True
        email.save()
        self.assertEqual(self.client.get(ACCOUNT).json()["email"], email.email)
        self.authorize("export")
        self.assertEqual(self.client.get(EXPORT).status_code, 200)
        guest = Client()
        self.assertEqual(guest.get(ACCOUNT).status_code, 403)
        guest.force_login(accepted_member("different"))
        self.assertIsNone(guest.get(ACCOUNT).json()["method"])
        self.assertEqual(guest.get(EXPORT).status_code, 403)

    def test_snapshot_is_complete_without_live_controls(self):
        link = self.populate()
        self.authorize("export")
        buffer = ExportBuffer()
        with patch(
            "tea.features.accounts.data.views.ExportBuffer", return_value=buffer
        ):
            response = self.client.get(EXPORT)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertIn("attachment", response["Content-Disposition"])
        raw = b"".join(response.streaming_content)
        self.assertTrue(buffer.closed)
        for private in (link.token, "Different owner", "fingerprint", "csrf", "_links"):
            self.assertNotIn(private.encode(), raw)
        file = json.loads(raw)
        self.assertEqual(file["tastings"][0]["notes"], "Private")
        self.assertTrue(file["tastings"][1]["deleted_at"])
        self.assertTrue(file["teas"][1]["archived_at"])
        self.assertEqual(len(file["teas"]), 2)
        self.assertEqual(len(file["picks"]), 4)
        self.assertEqual(len(file["observations"]), 4)
        self.assertEqual(len(file["purged"]), 1)
        self.assertTrue(file["grants"][0]["include_notes"])
        vendor = self.client.get(EXPORT, HTTP_ACCEPT=MEDIA)
        negotiated = json.loads(b"".join(vendor.streaming_content))
        file["created_at"] = negotiated["data"]["created_at"]
        self.assertEqual(negotiated, {"data": file, "_actions": {}, "_links": {}})

    def test_export_expiry_and_failure_have_no_attachment(self):
        self.authorize("export")
        with patch("tea.features.accounts.data.serializers.MAX_BYTES", 40):
            response = self.client.get(EXPORT)
            self.assertEqual(response.status_code, 503)
            self.assertNotIn("Content-Disposition", response)
        with patch(
            "tea.features.accounts.services.now",
            return_value=now() + timedelta(minutes=6),
        ):
            self.assertEqual(self.client.get(EXPORT).status_code, 403)

    def test_membership_export_requires_proof_and_excludes_private_data(self):
        plan = SubscriptionPlan.objects.create(key="gift", name="Gift", priority=99)
        other = accepted_member("membership-other")
        other_identity = Identity.objects.create(user=other)
        moment = now()
        for starts, ends, revoked in (
            (moment - timedelta(days=1), None, None),
            (moment - timedelta(days=5), moment - timedelta(days=2), None),
            (moment - timedelta(days=3), None, moment - timedelta(days=1)),
        ):
            MembershipGrant.objects.create(
                identity=self.owner.identity,
                plan=plan,
                starts_at=starts,
                ends_at=ends,
                revoked_at=revoked,
                reason="private-admin-note",
            )
        MembershipGrant.objects.create(
            identity=other_identity,
            plan=plan,
            starts_at=moment,
            reason="other-recipient-private-note",
        )
        invitation = MembershipInvitation.objects.create(
            email="recipient-private@example.test",
            plan=plan,
            token_hash="secret-token-hash",
            expires_at=moment + timedelta(days=1),
        )
        InvitationProof.objects.create(
            invitation=invitation,
            identity=self.owner.identity,
            session_hash="secret-session-hash",
            code_hash="secret-proof-hash",
            expires_at=moment + timedelta(minutes=10),
            sent_at=moment,
            sent_window=moment,
        )
        self.assertEqual(self.client.get(EXPORT).status_code, 403)
        self.authorize("export")
        response = self.client.get(EXPORT)
        raw = b"".join(response.streaming_content)
        for value in (
            "private-admin-note",
            "other-recipient-private-note",
            "recipient-private@example.test",
            "secret-token-hash",
            "secret-session-hash",
            "secret-proof-hash",
        ):
            self.assertNotIn(value.encode(), raw)
        exported = json.loads(raw)
        self.assertEqual(len(exported["memberships"]), 3)
        self.assertTrue(all(item["plan"] == "gift" for item in exported["memberships"]))
        self.assertTrue(any(item["revoked_at"] for item in exported["memberships"]))
        self.assertTrue(any(item["ends_at"] for item in exported["memberships"]))
        self.assertIn("grants", exported)

    def test_confirmation_csrf_identity_staff_and_replay(self):
        body = self.authorize("delete")
        self.assertEqual(
            self.client.delete(ACCOUNT, body, content_type=JSON).status_code, 403
        )
        for bad in (
            {},
            body | {"confirm": 1},
            body | {"owner": 2},
            body | {"confirm": False},
        ):
            self.assertEqual(self.delete(bad).status_code, 400)
        fresh = self.authorize("delete")
        self.assertEqual(self.delete(body).status_code, 403)
        self.owner.is_staff = True
        self.owner.save()
        self.assertEqual(self.delete(fresh).status_code, 403)
        self.owner.is_staff = False
        self.owner.save()
        self.client.force_login(accepted_member("different"))
        self.assertEqual(self.delete(fresh).status_code, 403)
        self.assertEqual(User.objects.count(), 2)

    def test_erasure_removes_another_devices_export_proof(self):
        second = Client()
        verified_callback(second, "github", "/")
        verified_callback(second, "github", "/account", "export")
        self.assertIn(
            "export-account", second.get(ACCOUNT, HTTP_ACCEPT=MEDIA).json()["_links"]
        )
        self.assertEqual(self.delete(self.authorize("delete")).status_code, 204)
        self.assertFalse(Session.objects.exists())
        self.assertEqual(second.get(EXPORT).status_code, 403)

    def test_rollback_sessions_purge_receipts_and_recreation(self):
        link = self.populate()
        public = "/api/v2/public/tastings/" + link.token + "/"
        self.assertEqual(Client().get(public).status_code, 200)
        other = Client()
        other.force_login(User.objects.get(username="other"))
        device = Client()
        device.force_login(self.owner)
        account = SocialAccount.objects.get(user=self.owner)
        SocialToken.objects.create(account=account, token="test")
        body = self.authorize("delete")
        with patch.object(User, "delete", side_effect=DatabaseError):
            self.assertEqual(self.delete(body).status_code, 503)
        self.assertTrue(ShareLink.objects.exists())
        self.assertEqual(device.get(ACCOUNT).status_code, 200)
        self.assertFalse(RemovalEvent.objects.exists())
        result = self.delete(body)
        self.assertEqual(result.status_code, 204)
        self.assertEqual(result.content, b"")
        self.assertEqual(self.delete(body).status_code, 403)
        self.assertEqual(other.get(ACCOUNT).status_code, 200)
        self.assertEqual(device.get(ACCOUNT).status_code, 403)
        self.assertEqual(Client().get(public).status_code, 404)
        for model in (SocialToken, SocialAccount, PurgedReceipt, ShareLink):
            self.assertFalse(model.objects.exists())
        self.assertEqual(Tea.objects.get().owner.username, "other")
        self.assertEqual(Tasting.objects.get().notes, "Different owner")
        self.assertEqual(Pick.objects.count(), 2)
        register(self)
        self.assertNotEqual(SocialAccount.objects.get().user_id, self.owner.pk)

    def test_older_restore_excludes_the_erased_account(self):
        self.populate()
        plan = SubscriptionPlan.objects.create(key="gift", name="Gift", priority=99)
        membership = MembershipGrant.objects.create(
            identity=self.owner.identity, plan=plan, starts_at=now()
        )
        invitation = MembershipInvitation.objects.create(
            email="owner@example.test",
            plan=plan,
            grant=membership,
            token_hash="accepted-invitation-hash",
            expires_at=now() + timedelta(days=1),
        )
        body = self.authorize("delete")
        with TemporaryDirectory() as root:
            original = transaction.savepoint()
            self.assertEqual(self.delete(body).status_code, 204)
            deliver_through(Path(root), 1)
            transaction.savepoint_rollback(original)
            self.assertTrue(ShareLink.objects.exists())
            recover(Path(root), 1, isolated=True)
            self.assertFalse(Session.objects.exists())
            self.assertFalse(ShareLink.objects.exists())
            self.assertFalse(MembershipGrant.objects.exists())
            self.assertFalse(
                MembershipInvitation.objects.filter(pk=invitation.pk).exists()
            )
            self.assertTrue(SubscriptionPlan.objects.filter(pk=plan.pk).exists())
            self.assertEqual(User.objects.get().username, "other")
            self.assertEqual(Tea.objects.get().owner.username, "other")


class AccountRaceTests(TransactionTestCase):
    def setUp(self):
        self.owner = accepted_member("racing")
        self.client.force_login(self.owner)

    def test_read_snapshot_isolation(self):
        body = payload()

        def render(snapshot):
            def concurrent():
                try:
                    save(self.owner, body)
                finally:
                    connections.close_all()

            with ThreadPoolExecutor(1) as pool:
                pool.submit(concurrent).result(timeout=10)
            self.assertFalse(snapshot["teas"].exists())
            self.assertFalse(snapshot["tastings"].exists())

        export_snapshot(self.owner, authorize=lambda: "github", render=render)
        self.assertTrue(Tea.objects.exists())

    def test_simultaneous_save_and_delete(self):
        body = payload()
        gate = Barrier(2, timeout=10)

        def concurrent():
            try:
                gate.wait()
                save(self.owner, body)
            except User.DoesNotExist:
                pass
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            future = pool.submit(concurrent)
            gate.wait()
            erase_account(self.owner.pk, authorize=lambda: True)
            future.result(timeout=10)
        self.assertFalse(User.objects.exists())
        self.assertFalse(Tasting.objects.exists())
        self.assertFalse(Tea.objects.exists())

    def test_erasure_races_membership_writes(self):
        identity = self.owner.identity
        other = accepted_member("other-race")
        other_identity = Identity.objects.create(user=other)
        actor = Identity.objects.create(
            user=User.objects.create_superuser("admin-race")
        )
        plan = SubscriptionPlan.objects.create(key="gift", name="Gift", priority=99)
        other_grant = MembershipGrant.objects.create(
            identity=other_identity, plan=plan, starts_at=now()
        )
        EmailAddress.objects.create(
            user=self.owner, email="race@example.test", verified=True
        )
        token = "race-invitation-token"
        invitation = MembershipInvitation.objects.create(
            email="race@example.test",
            plan=plan,
            token_hash=hashlib.sha256(token.encode()).hexdigest(),
            expires_at=now() + timedelta(days=1),
        )
        gate = Barrier(3, timeout=10)

        def accept():
            try:
                gate.wait()
                try:
                    accept_invitation(
                        token=token, identity=identity, session_key="race"
                    )
                    return True
                except User.DoesNotExist:
                    return False
            finally:
                connections.close_all()

        def grant():
            try:
                gate.wait()
                try:
                    grant_membership(
                        identity=identity,
                        plan=plan,
                        starts_at=now(),
                        ends_at=None,
                        actor=actor,
                        operation_id=uuid4(),
                    )
                except User.DoesNotExist:
                    pass
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            futures = [pool.submit(accept), pool.submit(grant)]
            gate.wait()
            erase_account(self.owner.pk, authorize=lambda: True)
            accepted = futures[0].result(timeout=10)
            futures[1].result(timeout=10)
        self.assertFalse(User.objects.filter(pk=self.owner.pk).exists())
        self.assertFalse(
            MembershipGrant.objects.filter(identity_id=identity.pk).exists()
        )
        self.assertTrue(MembershipGrant.objects.filter(pk=other_grant.pk).exists())
        self.assertTrue(SubscriptionPlan.objects.filter(pk=plan.pk).exists())
        replacement = accepted_member("racing")
        replacement_identity = Identity.objects.create(user=replacement)
        self.assertFalse(
            MembershipGrant.objects.filter(identity=replacement_identity).exists()
        )
        if accepted:
            self.assertFalse(
                MembershipInvitation.objects.filter(pk=invitation.pk).exists()
            )
