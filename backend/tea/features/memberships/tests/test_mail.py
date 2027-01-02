from dataclasses import replace
from smtplib import SMTPException
from unittest.mock import patch

from django.core import mail
from django.test import SimpleTestCase, override_settings

from tea.features.memberships.adapters.mail import (
    InvitationMail,
    InvitationMailUnavailableError,
    render_invitation,
    send_invitation,
    send_invitation_proof,
)


class InvitationMailTests(SimpleTestCase):
    def setUp(self):
        self.invitation = InvitationMail(
            recipient="friend@example.test",
            plan="Tea Lover",
            duration="6 months",
            deadline="14 January 2027",
            link="https://www.teawheel.com/invitation/#secret",
            origin="https://www.teawheel.com",
            note="<script>unsafe</script> & hello",
        )

    def test_locales_and_durations_render_both_formats(self):
        for locale in ("en", "ua", "cs"):
            for duration in ("6 months", "Lifetime"):
                with self.subTest(locale=locale, duration=duration):
                    subject, body, html = render_invitation(
                        replace(self.invitation, locale=locale, duration=duration)
                    )
                    self.assertTrue(subject)
                    for part in (body, html):
                        self.assertIn("Tea Lover", part)
                        self.assertIn(duration, part)
                        self.assertIn("14 January 2027", part)
                        self.assertIn(self.invitation.link, part)
                    self.assertIn("&lt;script&gt;", html)
                    self.assertNotIn("<script>", html)
                    self.assertIn('alt="', html)
                    self.assertIn("cid:membership-terraces", html)
                    self.assertIn("<script>unsafe</script>", body)

    def test_rejects_external_or_insecure_links(self):
        for link in ("http://www.teawheel.com/x", "https://evil.test/x"):
            with self.subTest(link=link), self.assertRaises(ValueError):
                render_invitation(replace(self.invitation, link=link))

    @override_settings(
        PASSWORD_AUTH_MAIL=True,
        EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    )
    def test_sends_html_text_and_inline_image(self):
        send_invitation(self.invitation)
        self.assertEqual(len(mail.outbox), 1)
        message = mail.outbox[0]
        self.assertEqual(message.to, [self.invitation.recipient])
        self.assertEqual(message.alternatives[0].mimetype, "text/html")
        self.assertEqual(message.attachments[0]["Content-ID"], "<membership-terraces>")

    @override_settings(PASSWORD_AUTH_MAIL=False)
    def test_disabled_delivery_fails_before_sending(self):
        with self.assertRaises(InvitationMailUnavailableError):
            send_invitation(self.invitation)

    @override_settings(PASSWORD_AUTH_MAIL=True)
    def test_transport_failure_has_safe_error_message(self):
        with patch(
            "tea.features.memberships.adapters.mail.EmailMultiAlternatives.send",
            side_effect=SMTPException("recipient and token"),
        ):
            with self.assertRaises(InvitationMailUnavailableError) as error:
                send_invitation(self.invitation)
        self.assertNotIn("recipient and token", str(error.exception))

    @override_settings(
        PASSWORD_AUTH_MAIL=True,
        EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    )
    def test_proof_mail_uses_same_transport(self):
        for locale in ("en", "ua", "cs"):
            send_invitation_proof(self.invitation.recipient, "123456", locale=locale)
        self.assertEqual(len(mail.outbox), 3)
        for message in mail.outbox:
            self.assertEqual(message.to, [self.invitation.recipient])
            self.assertIn("123456", message.body)

    @override_settings(PASSWORD_AUTH_MAIL=False)
    def test_proof_mail_respects_delivery_switch(self):
        with self.assertRaises(InvitationMailUnavailableError):
            send_invitation_proof(self.invitation.recipient, "123456")
