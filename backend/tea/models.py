import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models


class Identity(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)


class CatalogNode(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    seed = models.CharField(max_length=100, unique=True, null=True, editable=False)
    kind = models.CharField(
        max_length=8, choices=[("leaf", "Leaf"), ("category", "Category")]
    )
    parent = models.ForeignKey("self", on_delete=models.PROTECT, null=True, blank=True)
    position = models.PositiveIntegerField()
    en = models.CharField(max_length=100)
    ua = models.CharField(max_length=100)
    color = models.CharField(
        max_length=7, blank=True, validators=[RegexValidator(r"^#[0-9a-fA-F]{6}$")]
    )
    retired = models.BooleanField(default=False)
    ring = models.CharField(max_length=10, blank=True, editable=False)

    def __str__(self):
        return self.en

    def clean(self):
        if not self.en.strip() or not self.ua.strip():
            raise ValidationError("Both labels required")
        if (
            not self._state.adding
            and type(self).objects.exclude(kind=self.kind).filter(pk=self.pk).exists()
        ):
            raise ValidationError("Kind is immutable")
        seen = {self.pk}
        parent = self.parent if self.parent_id else None
        while parent:
            if parent.pk in seen or parent.kind != "category":
                raise ValidationError("Invalid parent or cycle")
            seen.add(parent.pk)
            parent = parent.parent


class WheelVersion(models.Model):
    published = models.DateTimeField(auto_now_add=True)
    revision = models.PositiveIntegerField(default=1)
    root = models.JSONField()


class Head(models.Model):
    current = models.ForeignKey(WheelVersion, on_delete=models.PROTECT, null=True)


class TeaType(models.Model):
    name = models.CharField(max_length=80, unique=True)

    def __str__(self):
        return self.name


class Tea(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    name = models.CharField(max_length=160)
    type = models.ForeignKey(TeaType, on_delete=models.PROTECT)
    producer = models.CharField(max_length=160, blank=True)
    year = models.PositiveSmallIntegerField(null=True, blank=True)
    archived_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.name

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=~models.Q(name__regex=r"^\s*$"), name="tea_name_required"
            )
        ]


class Tasting(models.Model):
    share_revision = models.UUIDField(default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    draft_id = models.UUIDField()
    fingerprint = models.CharField(max_length=64)
    tea = models.ForeignKey(Tea, on_delete=models.PROTECT)
    wheel = models.ForeignKey(WheelVersion, on_delete=models.PROTECT)
    started_at = models.DateTimeField()
    deleted_at = models.DateTimeField(null=True)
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


class Pick(models.Model):
    group = models.ForeignKey(
        ObservationGroup, on_delete=models.CASCADE, related_name="picks"
    )
    node = models.ForeignKey(CatalogNode, on_delete=models.PROTECT)
    intensity = models.PositiveSmallIntegerField(null=True, blank=True)

    class Meta:
        indexes = [models.Index(fields=["node", "group"])]
        constraints = [
            models.UniqueConstraint(fields=["group", "node"], name="one_pick"),
            models.CheckConstraint(
                condition=models.Q(intensity__range=(1, 5)), name="pick_intensity_bounds"
            ),
        ]


def share_token():
    import secrets

    return secrets.token_urlsafe(32)


class ShareLink(models.Model):
    include_notes = models.BooleanField(default=False)
    tasting = models.OneToOneField(Tasting, on_delete=models.CASCADE)
    token = models.CharField(
        max_length=64, unique=True, default=share_token, editable=False
    )
