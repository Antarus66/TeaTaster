"""Fixed elapsed periods shared by Django and offline verification."""

from datetime import timedelta

TRASH = timedelta(days=30)
LOGS = timedelta(days=30)
SECURITY = timedelta(days=90)
COPIES = timedelta(days=30)
