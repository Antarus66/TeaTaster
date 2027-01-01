"""Validate production password authentication and SMTP settings."""

import re
from email.utils import parseaddr

from .deployment import InvalidSetting, domain

SMTP_PASSWORD = "SMTP_PASSWORD"
SES_HOST = "email-smtp.eu-central-1.amazonaws.com"
SES_PORT = "587"
SES_FROM = "accounts@notify.teawheel.com"
SMTP_HOST = "TEA_SMTP_HOST"
SMTP_PORT = "TEA_SMTP_PORT"
SMTP_USER = "TEA_SMTP_USER"
SMTP_FROM = "TEA_SMTP_FROM"

SMTP_KEYS = {SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_FROM}


def password_state(values):
    flags = "TEA_PASSWORD_AUTH", "TEA_PASSWORD_AUTH_MAIL"
    login, mail = (values.get(key, "0") for key in flags)
    for key, value in zip(flags, (login, mail), strict=True):
        if value not in ("0", "1"):
            raise InvalidSetting(key)
    if mail == "1" and login != "1":
        raise InvalidSetting(flags[1])
    return login == "1", mail == "1"


def validate_mail_inputs(values, *, managed):
    """Check SMTP startup without including any supplied value in errors."""
    _, mail = password_state(values)
    keys = {key for key in values if key.startswith("TEA_SMTP_")}
    if keys - SMTP_KEYS or (keys and not mail) or SMTP_PASSWORD in values:
        raise InvalidSetting("TEA_SMTP")
    if not mail:
        return
    host = smtp_text(values, SMTP_HOST)
    port = smtp_text(values, SMTP_PORT, default=None if managed else SES_PORT)
    sender = smtp_text(values, SMTP_FROM)
    smtp_text(values, SMTP_USER)
    if managed:
        for key, actual, expected in (
            (SMTP_HOST, host, SES_HOST),
            (SMTP_PORT, port, SES_PORT),
            (SMTP_FROM, sender, SES_FROM),
        ):
            if actual != expected:
                raise InvalidSetting(key)
    else:
        domain(host, SMTP_HOST)
        if not re.fullmatch(r"[1-9][0-9]{0,4}", port) or int(port) > 65535:
            raise InvalidSetting(SMTP_PORT)
        if parseaddr(sender)[1].count("@") != 1:
            raise InvalidSetting(SMTP_FROM)


def smtp_text(values, key, *, default=None):
    value = values.get(key, default)
    if (
        not isinstance(value, str)
        or not value
        or not value.isprintable()
        or value != value.strip()
    ):
        raise InvalidSetting(key)
    return value
