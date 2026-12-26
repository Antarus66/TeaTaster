import uuid

from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models

from .snapshots import project_root
from .types import catalog_labels
from .validators import validate_label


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
    # NULL denotes a pre-upgrade row awaiting review.
    cs = models.CharField(max_length=100, null=True)  # noqa: DJ001
    color = models.CharField(
        max_length=7, blank=True, validators=[RegexValidator(r"^#[0-9a-fA-F]{6}$")]
    )
    retired = models.BooleanField(default=False)
    ring = models.CharField(max_length=10, blank=True, editable=False)

    def __str__(self):
        return self.en

    def clean(self):
        for value in catalog_labels(self).values():
            validate_label(value)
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

    @property
    def display_root(self):
        translations = getattr(self, "loaded_translations", None)
        if translations is None:
            translations = self.translations.values("language", "labels")
        return project_root(self.root, translations)


class Head(models.Model):
    current = models.ForeignKey(WheelVersion, on_delete=models.PROTECT, null=True)

    def __str__(self):
        return f"Head object ({self.pk})"


class WheelTranslation(models.Model):
    """An immutable addition for a language absent at publication."""

    version = models.ForeignKey(
        WheelVersion, related_name="translations", on_delete=models.PROTECT
    )
    language = models.CharField(max_length=16)
    source = models.CharField(max_length=64)
    labels = models.JSONField()
    reviewer = models.CharField(max_length=150)
    decision = models.TextField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["version", "language"], name="one_wheel_translation"
            )
        ]

    def __str__(self):
        return f"{self.language} labels for wheel {self.version_id}"
