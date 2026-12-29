import uuid

from django.conf import settings
from django.contrib.postgres.functions import RandomUUID
from django.db import models


class Tasting(models.Model):
    share_revision = models.UUIDField(default=uuid.uuid4, editable=False)
    lifecycle_version = models.UUIDField(db_default=RandomUUID(), editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    draft_id = models.UUIDField()
    fingerprint = models.CharField(max_length=64)
    tea = models.ForeignKey("tea.Tea", on_delete=models.PROTECT)
    wheel = models.ForeignKey("tea.WheelVersion", on_delete=models.PROTECT)
    started_at = models.DateTimeField()
    deleted_at = models.DateTimeField(null=True)
    entry_version = models.UUIDField(null=True, editable=False)
    saved_at = models.DateTimeField(auto_now_add=True)
    tracking = models.BooleanField()
    rating = models.PositiveSmallIntegerField(null=True)
    notes = models.TextField(blank=True)

    class Meta:
        indexes = [models.Index(fields=["owner", "deleted_at", "-started_at", "-id"])]
        constraints = [
            models.UniqueConstraint(fields=["owner", "draft_id"], name="one_save"),
            models.CheckConstraint(
                condition=models.Q(rating__range=(1, 5)), name="stars"
            ),
        ]

    def __str__(self):
        return f"Tasting object ({self.pk})"

    @property
    def display_wheel(self):
        if hasattr(self, "wheel_translations"):
            self.wheel.loaded_translations = self.wheel_translations
        return self.wheel


class ObservationGroup(models.Model):
    tasting = models.ForeignKey(
        Tasting, on_delete=models.CASCADE, related_name="groups"
    )
    key = models.PositiveSmallIntegerField()
    temperature = models.FloatField(null=True)
    volume = models.FloatField(null=True)
    weight = models.FloatField(null=True)
    seconds = models.FloatField(null=True)

    class Meta:
        ordering = ["key"]
        constraints = [
            models.UniqueConstraint(fields=["tasting", "key"], name="one_group"),
            models.CheckConstraint(
                condition=models.Q(key__range=(0, 20)), name="infusion_bounds"
            ),
        ]

    def __str__(self):
        return f"ObservationGroup object ({self.pk})"


class Pick(models.Model):
    group = models.ForeignKey(
        ObservationGroup, on_delete=models.CASCADE, related_name="picks"
    )
    node = models.ForeignKey("tea.SensoryDescriptor", on_delete=models.PROTECT)
    intensity = models.PositiveSmallIntegerField(null=True, blank=True)

    class Meta:
        indexes = [models.Index(fields=["node", "group"])]
        constraints = [
            models.UniqueConstraint(fields=["group", "node"], name="one_pick"),
            models.CheckConstraint(
                condition=models.Q(intensity__range=(1, 5)),
                name="pick_intensity_bounds",
            ),
        ]

    def __str__(self):
        return f"Pick object ({self.pk})"


class PurgedReceipt(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    draft_id = models.UUIDField()
    tasting_id = models.BigIntegerField()
    fingerprint = models.CharField(max_length=64)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["owner", "draft_id"], name="one_purged_receipt"
            )
        ]

    def __str__(self):
        return f"PurgedReceipt object ({self.pk})"
