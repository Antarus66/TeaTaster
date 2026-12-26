from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from allauth.socialaccount.models import SocialAccount
from django.contrib.auth.models import User
from django.db import connection, connections
from django.test import Client, TestCase, TransactionTestCase
from django.test.utils import CaptureQueriesContext

from tea.features.accounts.models import Identity

SESSION = "/api/v1/session/"


class SessionContractTests(TestCase):
    def session_user(self):
        response = self.client.get(SESSION)
        self.assertEqual(response.status_code, 200)
        self.assertIn("Cookie", response["Vary"])
        self.assertIn("no-store", response["Cache-Control"])
        body = response.json()
        self.assertEqual(set(body), {"user", "csrf"})
        self.assertTrue(body["csrf"])
        return body["user"]

    def test_login_provisions_before_safe_reads(self):
        def read_session():
            with CaptureQueriesContext(connection) as captured:
                self.session_user()
                head = self.client.head(SESSION)
            self.assertEqual(head.status_code, 200)
            self.assertEqual(head.content, b"")
            self.assertIn("no-store", head["Cache-Control"])
            self.assertIn("Cookie", head["Vary"])
            self.assertIn("HEAD", head["Allow"])
            for query in captured:
                self.assertNotRegex(query["sql"], r"^(INSERT|UPDATE|DELETE)")

        read_session()
        self.assertIn("csrftoken", self.client.cookies)
        member = User.objects.create_user("member")
        self.assertFalse(Identity.objects.exists())
        self.client.force_login(member)
        original = Identity.objects.get(user=member)
        read_session()
        self.client.force_login(member)
        read_session()
        self.assertEqual(Identity.objects.get(user=member), original)

    def test_missing_identity_is_not_repaired_on_read(self):
        member = User.objects.create_user("member")
        self.client.force_login(member)
        Identity.objects.filter(user=member).delete()
        for method in ("get", "head"):
            response = getattr(self.client, method)(SESSION)
            self.assertEqual(response.status_code, 503)
            self.assertIn("no-store", response["Cache-Control"])
            self.assertIn("Cookie", response["Vary"])
            if method == "get":
                self.assertEqual(response.json(), {"detail": "Session unavailable"})
            else:
                self.assertEqual(response.content, b"")
            self.assertFalse(Identity.objects.exists())

    def test_guest_and_returning_member(self):
        self.assertIsNone(self.session_user())
        self.assertFalse(Identity.objects.exists())
        member = User.objects.create_user("member")
        self.client.force_login(member)
        user = self.session_user()
        self.assertEqual(
            user,
            {
                "id": str(Identity.objects.get(user=member).pk),
                "name": "member",
                "image": None,
                "role": "member",
            },
        )
        self.assertEqual(self.session_user(), user)
        self.assertEqual(Identity.objects.count(), 1)

    def test_full_name_and_first_social_image(self):
        member = User.objects.create_user("member", first_name="Pat", last_name="Green")
        first = SocialAccount.objects.create(user=member, provider="github", uid="1")
        SocialAccount.objects.create(user=member, provider="google", uid="2")
        self.client.force_login(member)
        image = "https://example.org/avatar.png"
        with patch.object(
            SocialAccount, "get_avatar_url", autospec=True, return_value=image
        ) as avatar:
            user = self.session_user()
        avatar.assert_called_once_with(first)
        self.assertEqual(user["name"], "Pat Green")
        self.assertEqual(user["image"], image)

    def test_administration_requires_both_flags(self):
        for staff, superuser in ((True, False), (False, True), (True, True)):
            with self.subTest(staff=staff, superuser=superuser):
                user = User.objects.create_user(
                    f"staff-{staff}-{superuser}", is_staff=staff, is_superuser=superuser
                )
                self.client.force_login(user)
                admin = staff and superuser
                self.assertEqual(
                    self.session_user()["role"], "admin" if admin else "member"
                )
                self.assertEqual(
                    self.client.get("/admin/auth/user/").status_code,
                    200 if admin else 302,
                )
                self.client.logout()

    def test_options_metadata(self):
        self.client.force_login(User.objects.create_user("member"))
        for path, name in ((SESSION, "Session"), ("/api/v1/logout/", "Sign Out")):
            metadata = self.client.options(path).json()
            self.assertEqual(metadata["name"], name)
            self.assertEqual(metadata["description"], "")


class IdentityProvisioningTests(TransactionTestCase):
    def test_concurrent_logins_share_an_identity(self):
        member = User.objects.create_user("member")
        ready = Barrier(2, timeout=10)

        def login(_):
            try:
                user = User.objects.get(pk=member.pk)
                ready.wait()
                Client().force_login(user)
                return Identity.objects.get(user=user).pk
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            identities = list(pool.map(login, range(2)))
        self.assertEqual(identities, [Identity.objects.get(user=member).pk] * 2)
