"""Render and deliver membership invitations through the account mail transport."""

from dataclasses import dataclass
from email.mime.image import MIMEImage
from pathlib import Path
from smtplib import SMTPException
from urllib.parse import urlsplit

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string


class InvitationMailUnavailable(Exception):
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


def send_invitation(invitation):
    """Send one invitation; return only transport acceptance, not delivery."""
    if not settings.PASSWORD_AUTH_MAIL:
        raise InvitationMailUnavailable("Mail delivery is disabled")
    subject, body, html = render_invitation(invitation)
    message = EmailMultiAlternatives(subject, body, None, [invitation.recipient])
    message.attach_alternative(html, "text/html")
    message.mixed_subtype = "related"
    image = MIMEImage((Path(__file__).parent / "mail_assets/terraces.png").read_bytes())
    image.add_header("Content-ID", "<membership-terraces>")
    image.add_header("Content-Disposition", "inline", filename="terraces.png")
    message.attach(image)
    try:
        sent = message.send()
    except (OSError, SMTPException) as error:
        raise InvitationMailUnavailable("Mail delivery failed") from error
    if sent != 1:
        raise InvitationMailUnavailable("Mail delivery failed")
