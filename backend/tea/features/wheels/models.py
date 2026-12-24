import uuid

from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models


class CatalogNode(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Multiple unseeded nodes need SQL NULL. Seed keys stay unique.
    seed = models.CharField(  # noqa: DJ001
        max_length=100, unique=True, null=True, editable=False
    )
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

    def __str__(self):
        return f"WheelVersion object ({self.pk})"


class Head(models.Model):
    current = models.ForeignKey(WheelVersion, on_delete=models.PROTECT, null=True)

    def __str__(self):
        return f"Head object ({self.pk})"
