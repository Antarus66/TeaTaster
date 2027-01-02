"""Render and deliver membership invitations."""

from dataclasses import dataclass
from email.mime.image import MIMEImage
from pathlib import Path
from smtplib import SMTPException
from urllib.parse import urlsplit

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string


class InvitationMailUnavailableError(Exception):
    """Mail is disabled or the transport failed."""


@dataclass(frozen=True)
class InvitationMail:
    recipient: str
    plan: str
    duration: str
    deadline: str
    link: str
    origin: str
    locale: str = "en"
    note: str = ""


_COPY = {
    "en": {
        "subject": "A place for you at the tea table",
        "title": "A place for you at the tea table",
        "message": "I would love to share a cup with you. I hope these wheels help "
        "you find something new in a tea you already love.",
        "gift": "Your gift",
        "terms": "Your membership begins when you accept. No payment or renewal.",
        "action": "Open my invitation",
        "deadline": "Accept by",
        "image": "Illustration of tea terraces",
    },
    "ua": {
        "subject": "За чайним столом на вас чекає місце",
        "title": "За чайним столом на вас чекає місце",
        "message": "Хочеться випити з вами чаю. Нехай ці кола допоможуть "
        "відкрити щось нове в улюбленому чаї.",
        "gift": "Ваш подарунок",
        "terms": "Членство почнеться після прийняття. Без оплати й автоподовження.",
        "action": "Відкрити запрошення",
        "deadline": "Прийміть до",
        "image": "Ілюстрація чайних терас",
    },
    "cs": {
        "subject": "U čajového stolu je pro vás místo",
        "title": "U čajového stolu je pro vás místo",
        "message": "Rád bych s vámi sdílel šálek čaje. Ať vám tato kola pomohou "
        "objevit něco nového ve vašem oblíbeném čaji.",
        "gift": "Váš dárek",
        "terms": "Členství začne přijetím pozvánky. Bez platby a obnovení.",
        "action": "Otevřít pozvánku",
        "deadline": "Přijměte do",
        "image": "Ilustrace čajových teras",
    },
}


def _context(invitation):
    link = urlsplit(invitation.link)
    origin = urlsplit(invitation.origin)
    if (
        link.scheme != "https"
        or link.netloc != origin.netloc
        or origin.scheme != "https"
        or link.username
        or link.password
        or origin.path not in ("", "/")
        or origin.query
        or origin.fragment
    ):
        raise ValueError("The invitation link must use the configured HTTPS origin")
    return {
        "copy": _COPY.get(invitation.locale, _COPY["en"]),
        "plan": invitation.plan,
        "duration": invitation.duration,
        "deadline": invitation.deadline,
        "link": invitation.link,
        "note": invitation.note,
    }


def render_invitation(invitation):
    """Return subject, plain text and HTML without sending mail."""
    context = _context(invitation)
    return (
        context["copy"]["subject"],
        render_to_string("membership/invitation.txt", context),
        render_to_string("membership/invitation.html", context),
    )


def require_mail_delivery():
    """Reject delivery before changing invitation state when disabled."""
    if not settings.PASSWORD_AUTH_MAIL:
        raise InvitationMailUnavailableError("Mail delivery is disabled")


def send_invitation(invitation):
    """Send an invitation and report transport acceptance only."""
    require_mail_delivery()
    subject, body, html = render_invitation(invitation)
    message = EmailMultiAlternatives(subject, body, None, [invitation.recipient])
    message.attach_alternative(html, "text/html")
    message.mixed_subtype = "related"
    image = MIMEImage(
        (Path(__file__).parent.parent / "mail_assets/terraces.png").read_bytes()
    )
    image.add_header("Content-ID", "<membership-terraces>")
    image.add_header("Content-Disposition", "inline", filename="terraces.png")
    message.attach(image)
    try:
        sent = message.send()
    except (OSError, SMTPException):
        raise InvitationMailUnavailableError("Mail delivery failed") from None
    if sent != 1:
        raise InvitationMailUnavailableError("Mail delivery failed")


_PROOF_COPY = {
    "en": (
        "Your Tea Wheel verification code",
        "Your invitation verification code is {code}. It expires in 10 minutes.",
    ),
    "ua": (
        "Ваш код підтвердження Tea Wheel",
        "Ваш код для запрошення: {code}. Він дійсний 10 хвилин.",
    ),
    "cs": (
        "Váš ověřovací kód Tea Wheel",
        "Váš kód k pozvánce: {code}. Je platný 10 minut.",
    ),
}


def send_invitation_proof(recipient, code, *, locale="en"):
    """Send invitation-bound proof using the existing mail transport."""
    require_mail_delivery()
    subject, body = _PROOF_COPY.get(locale, _PROOF_COPY["en"])
    message = EmailMultiAlternatives(subject, body.format(code=code), None, [recipient])
    try:
        sent = message.send()
    except (OSError, SMTPException):
        raise InvitationMailUnavailableError("Mail delivery failed") from None
    if sent != 1:
        raise InvitationMailUnavailableError("Mail delivery failed")
