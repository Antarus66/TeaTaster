"""Private outbox, independent of user and tasting lifetimes."""

from django.db import models


class RecoveryPosition(models.Model):
    committed = models.PositiveBigIntegerField(default=0)
    delivered = models.PositiveBigIntegerField(default=0)

    def __str__(self):
        return "Recovery position"


class RemovalEvent(models.Model):
    class Kind(models.TextChoices):
        ACCOUNT = "account"
        TASTING = "tasting"
        GRANT = "grant"

    position = models.PositiveBigIntegerField(primary_key=True)
    kind = models.CharField(max_length=8, choices=Kind)
    reference = models.UUIDField()
    expires = models.DateTimeField()

    def __str__(self):
        return "Protected removal"
