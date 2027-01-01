import json
from concurrent.futures import ThreadPoolExecutor
from smtplib import SMTPException
from threading import Barrier
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

from allauth.account.models import EmailAddress
from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.db import connections
from django.test import Client, TestCase, TransactionTestCase, override_settings

from tea.features.accounts.models import Identity

_AUTH = "/api/v2/account/auth/"
_PASSWORD = "A quiet ceramic tea cup 2026!"
_EMAIL = "reader@example.test"


@override_settings(
    PASSWORD_AUTH=True,
    PASSWORD_AUTH_MAIL=True,
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
)
class PasswordTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = Client(enforce_csrf_checks=True)
        self.token = self.client.get("/api/v2/session/").json()["csrf"]
        self.credentials = {"email": _EMAIL, "password": _PASSWORD}

    def post(self, path, body, client=None):
        target = client or self.client
        token = target.get("/api/v2/session/").json()["csrf"]
        return target.post(
            _AUTH + path,
            json.dumps(body),
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )

    def mail_key(self):
        link = next(
            line.rsplit(" ", 1)[-1]
            for line in mail.outbox[-1].body.splitlines()
            if "#key=" in line
        )
        return parse_qs(urlsplit(link).fragment)["key"][0]

    def confirmed_account(self):
        self.assertEqual(
            self.post("signup/", self.credentials).json()["state"], "check-email"
        )
        # A separate browser can authorize the link without logging in.
        visitor = Client(enforce_csrf_checks=True)
        key = self.mail_key()
        self.assertEqual(
            self.post("verify-email/", {"key": key}, visitor).json()["state"],
            "confirmed",
        )
        self.assertIsNone(visitor.get("/api/v2/session/").json()["user"])
        self.assertEqual(
            self.post("sign-in/", self.credentials).json()["state"], "signed-in"
        )
        return key

    def test_confirmation_requires_post_and_does_not_create_a_session(self):
        self.assertEqual(self.post("signup/", self.credentials).status_code, 200)
        key = self.mail_key()
        response = self.client.get(
            _AUTH + "verify-email/", HTTP_X_EMAIL_VERIFICATION_KEY=key
        )
        self.assertEqual(response.json(), {"email": _EMAIL, "state": "valid-link"})
        self.assertIn("no-store", response.headers["Cache-Control"])
        self.assertEqual(response.headers["Referrer-Policy"], "no-referrer")
        self.assertFalse(EmailAddress.objects.get(email=_EMAIL).verified)
        self.assertEqual(
            self.post("sign-in/", self.credentials).json()["state"], "check-email"
        )
        self.assertFalse(Identity.objects.exists())

    def test_browser_with_pending_sign_in_can_confirm_without_logging_in(self):
        self.assertEqual(self.post("signup/", self.credentials).status_code, 200)
        key = self.mail_key()
        self.assertEqual(
            self.post("verify-email/", {"key": key}).json(), {"state": "confirmed"}
        )
        self.assertIsNone(self.client.get("/api/v2/session/").json()["user"])
        self.assertTrue(EmailAddress.objects.get(email=_EMAIL).verified)

    def test_completed_confirmation_and_terms(self):
        key = self.confirmed_account()
        stranger = Client(enforce_csrf_checks=True)
        self.assertEqual(
            self.post("verify-email/", {"key": key}, stranger).status_code, 404
        )
        self.assertEqual(self.client.get("/api/v2/teas/").status_code, 403)
        terms = self.client.get("/api/v2/account/terms/").json()
        self.assertEqual(terms["state"], "registration")
        document = next(row for row in terms["documents"] if row["locale"] == "en")
        payload = {
            field: document[field] for field in ("version", "digest", "kind", "locale")
        }
        response = self.client.post(
            "/api/v2/account/terms/",
            json.dumps({**payload, "accepted": True}),
            content_type="application/json",
            HTTP_X_CSRFTOKEN=self.client.cookies["csrftoken"].value,
        )
        self.assertEqual(response.json()["state"], "current")
        self.assertEqual(self.client.get("/api/v2/teas/").status_code, 200)
        self.assertEqual(Identity.objects.count(), 1)

    def test_expired_confirmation_keeps_the_account_unverified(self):
        self.assertEqual(self.post("signup/", self.credentials).status_code, 200)
        key = self.mail_key()
        with override_settings(ACCOUNT_EMAIL_CONFIRMATION_EXPIRE_DAYS=-1):
            self.assertEqual(
                self.client.get(
                    _AUTH + "verify-email/", HTTP_X_EMAIL_VERIFICATION_KEY=key
                ).status_code,
                404,
            )
            self.assertEqual(self.post("verify-email/", {"key": key}).status_code, 404)
        self.assertFalse(EmailAddress.objects.get(email=_EMAIL).verified)
        self.assertIsNone(self.client.get("/api/v2/session/").json()["user"])

    def test_expired_password_reset_preserves_the_original_credentials(self):
        self.confirmed_account()
        visitor = Client(enforce_csrf_checks=True)
        self.assertEqual(
            self.post("password-reset/", {"email": _EMAIL}, visitor).status_code, 200
        )
        key = self.mail_key()
        with override_settings(PASSWORD_RESET_TIMEOUT=-1):
            self.assertEqual(
                visitor.get(
                    _AUTH + "password-reset/confirm/", HTTP_X_PASSWORD_RESET_KEY=key
                ).status_code,
                404,
            )
            self.assertEqual(
                self.post(
                    "password-reset/confirm/",
                    {"key": key, "password": "Replacement password 529!"},
                    visitor,
                ).status_code,
                404,
            )
        self.assertEqual(
            self.post("sign-in/", self.credentials, visitor).json()["state"],
            "signed-in",
        )

    def test_staff_credentials_are_rejected_by_email_sign_in(self):
        user = get_user_model().objects.create_superuser(
            "staff", password=_PASSWORD, email=_EMAIL
        )
        EmailAddress.objects.create(
            user=user, email=_EMAIL, primary=True, verified=True
        )
        self.assertEqual(self.post("sign-in/", self.credentials).status_code, 400)
        user.is_staff = False
        user.save(update_fields=["is_staff"])
        self.assertEqual(self.post("sign-in/", self.credentials).status_code, 400)
        self.assertIsNone(self.client.get("/api/v2/session/").json()["user"])

    @override_settings(PROVIDERS=())
    def test_guest_discovery_offers_email_even_without_providers(self):
        guest = self.client.get(
            "/api/v2/session/", HTTP_ACCEPT="application/vnd.tea-taster+json"
        )
        self.assertEqual(
            set(guest.json()["_actions"]),
            {"sign-in-email", "sign-up-email", "reset-password"},
        )

    def test_signup_requires_csrf(self):
        response = self.client.post(
            _AUTH + "signup/", self.credentials, content_type="application/json"
        )
        self.assertEqual(response.status_code, 403)
        self.assertFalse(EmailAddress.objects.exists())

    def test_case_variant_signup_keeps_one_password_account(self):
        self.confirmed_account()
        visitor = Client(enforce_csrf_checks=True)
        duplicate = {**self.credentials, "email": _EMAIL.upper()}
        response = self.post("signup/", duplicate, visitor)
        self.assertEqual(response.json(), {"state": "check-email"})
        self.assertEqual(EmailAddress.objects.filter(email__iexact=_EMAIL).count(), 1)
        self.assertEqual(Identity.objects.count(), 1)

    def test_unavailable_smtp_never_creates_a_signed_in_session(self):
        with patch("django.core.mail.EmailMessage.send", side_effect=SMTPException):
            self.assertEqual(self.post("signup/", self.credentials).status_code, 503)
        self.assertIsNone(self.client.get("/api/v2/session/").json()["user"])
        self.assertFalse(EmailAddress.objects.filter(verified=True).exists())

    @override_settings(PASSWORD_AUTH_MAIL=False)
    def test_mail_disabled_blocks_signup_and_reset(self):
        self.assertEqual(self.post("signup/", self.credentials).status_code, 503)
        self.assertEqual(
            self.post("password-reset/", {"email": _EMAIL}).status_code, 503
        )
        self.assertEqual(EmailAddress.objects.count(), 0)
        guest = self.client.get(
            "/api/v2/session/", HTTP_ACCEPT="application/vnd.tea-taster+json"
        ).json()["_actions"]
        self.assertIn("sign-in-email", guest)
        self.assertNotIn("sign-up-email", guest)
        self.assertNotIn("reset-password", guest)
        user = get_user_model().objects.create_user(
            "reader", email=_EMAIL, password=_PASSWORD
        )
        address = EmailAddress.objects.create(user=user, email=_EMAIL, primary=True)
        unverified_client = Client(enforce_csrf_checks=True)
        response = self.post("sign-in/", self.credentials, unverified_client)
        self.assertEqual(response.status_code, 503)
        self.assertIsNone(unverified_client.get("/api/v2/session/").json()["user"])
        address.verified = True
        address.save(update_fields=["verified"])
        self.assertEqual(
            self.post("sign-in/", self.credentials).json()["state"], "signed-in"
        )

    def test_reset_acknowledgement_does_not_expose_social_only_credentials(self):
        user = get_user_model().objects.create_user("social", email=_EMAIL)
        EmailAddress.objects.create(
            user=user, email=_EMAIL, primary=True, verified=True
        )
        self.assertEqual(
            self.post("password-reset/", {"email": _EMAIL}).json(),
            self.post("password-reset/", {"email": "absent@example.test"}).json(),
        )
        self.assertFalse(any("#key=" in message.body for message in mail.outbox))

    @override_settings(ACCOUNT_EMAIL_VERIFICATION="none")
    def test_isolated_no_verification_signup_can_sign_in_without_mail(self):
        response = self.post("signup/", self.credentials)
        self.assertEqual(response.json()["state"], "signed-in")
        self.assertFalse(EmailAddress.objects.get(email=_EMAIL).verified)
        self.assertEqual(mail.outbox, [])


@override_settings(
    PASSWORD_AUTH=True,
    PASSWORD_AUTH_MAIL=True,
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
)
class ConcurrentSignupTests(TransactionTestCase):
    def test_concurrent_signup_keeps_a_single_verified_address(self):
        cache.clear()
        mail.get_connection()
        mail.outbox.clear()
        gate = Barrier(2)

        def signup(email):
            try:
                client = Client(enforce_csrf_checks=True)
                csrf = client.get("/api/v2/session/").json()["csrf"]
                gate.wait(timeout=10)
                response = client.post(
                    _AUTH + "signup/",
                    {"email": email, "password": _PASSWORD},
                    content_type="application/json",
                    HTTP_X_CSRFTOKEN=csrf,
                )
                return response.status_code, response.json()
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = list(pool.map(signup, (_EMAIL, _EMAIL.upper())))
        self.assertEqual(outcomes, [(200, {"state": "check-email"})] * 2)
        self.assertTrue(mail.outbox)

        visitor = Client(enforce_csrf_checks=True)
        token = visitor.get("/api/v2/session/").json()["csrf"]
        for message in mail.outbox:
            for line in message.body.splitlines():
                if "#key=" not in line:
                    continue
                link = line.rsplit(" ", 1)[-1]
                key = parse_qs(urlsplit(link).fragment)["key"][0]
                response = visitor.post(
                    _AUTH + "verify-email/",
                    {"key": key},
                    content_type="application/json",
                    HTTP_X_CSRFTOKEN=token,
                )
                self.assertIn(response.status_code, (200, 404))

        self.assertEqual(
            EmailAddress.objects.filter(email__iexact=_EMAIL, verified=True).count(), 1
        )
        self.assertFalse(Identity.objects.exists())
