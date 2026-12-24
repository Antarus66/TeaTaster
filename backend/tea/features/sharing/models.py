import secrets

from django.db import models


def share_token():
    return secrets.token_urlsafe(32)


class ShareLink(models.Model):
    include_notes = models.BooleanField(default=False)
    tasting = models.OneToOneField("tea.Tasting", on_delete=models.CASCADE)
    token = models.CharField(
        max_length=64, unique=True, default=share_token, editable=False
    )

    def __str__(self):
        return f"ShareLink object ({self.pk})"
