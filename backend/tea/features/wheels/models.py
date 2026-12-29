import uuid

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, RegexValidator
from django.db import models

from .snapshots import project_root
from .types import (
    CITRUS,
    CITRUS_REVISION,
    FREE_STYLES,
    PREMIUM_STYLES,
    catalog_labels,
    display_edition,
    edition_metadata,
    room_edition,
)
from .validators import supports_artwork, validate_artwork_version, validate_label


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
    standalone = models.BooleanField(
        default=False,
        help_text="Use only in composed wheels. Exclude from the T room editor.",
    )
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
        if self.standalone and self.parent_id:
            raise ValidationError("Standalone nodes use ordered memberships.")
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
    edition = models.JSONField(default=room_edition)
    premium = models.BooleanField(default=False)

    def __str__(self):
        return f"WheelVersion object ({self.pk})"

    @property
    def conflicting_citrus(self):
        reserved = self.revision == CITRUS_REVISION or CITRUS in (
            self.edition.get("key"),
            self.edition.get("style"),
        )
        return reserved and not self.selectable

    @property
    def selectable(self):
        return (
            not self.premium
            and self.edition.get("style") in FREE_STYLES
            and supports_artwork(self.edition, self.revision)
        )

    @property
    def premium_option(self):
        return (
            self.premium
            and (self.edition.get("key"), self.edition.get("style"))
            in (("minimal", "minimalist"), ("lotus", "lotus"))
            and supports_artwork(self.edition, self.revision)
        )

    @property
    def display_edition(self):
        return display_edition(self.edition)

    @property
    def display_root(self):
        translations = getattr(self, "loaded_translations", None)
        if translations is None:
            translations = self.translations.values("language", "labels")
        return project_root(self.root, translations)


class Head(models.Model):
    # Stable wheel IDs and built-in sample keys share the default lock.
    hidden_choices = models.JSONField(default=list, editable=False)
    picker_order = models.JSONField(default=dict, editable=False)

    default_wheel = models.ForeignKey(
        "Wheel", on_delete=models.PROTECT, null=True, editable=False
    )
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


class Aroma(models.Model):
    node = models.OneToOneField(
        CatalogNode,
        primary_key=True,
        on_delete=models.PROTECT,
        limit_choices_to={"kind": "leaf"},
    )

    def __str__(self):
        if self.node.parent_id:
            return f"{self.node.en} ({self.node.parent.en})"
        return self.node.en


class Family(models.Model):
    node = models.OneToOneField(
        CatalogNode,
        primary_key=True,
        on_delete=models.PROTECT,
        limit_choices_to={"kind": "category"},
    )
    aromas = models.ManyToManyField(Aroma, through="FamilyAroma")

    class Meta:
        verbose_name_plural = "families"

    def __str__(self):
        return self.node.en


class Wheel(models.Model):
    key = models.SlugField(unique=True)
    name = models.CharField(max_length=100, validators=[validate_label])
    style = models.CharField(
        max_length=20,
        choices=[(style, style) for style in (*FREE_STYLES, *PREMIUM_STYLES)],
    )
    artwork_version = models.PositiveIntegerField(
        default=1, validators=[MinValueValidator(1)]
    )
    premium = models.BooleanField(default=False)
    current = models.OneToOneField(
        WheelVersion, on_delete=models.PROTECT, null=True, editable=False
    )
    families = models.ManyToManyField(
        Family, through="WheelFamily", through_fields=("wheel", "family")
    )

    def __str__(self):
        return self.name

    @property
    def edition(self):
        return edition_metadata(self)

    def clean(self):
        validate_artwork_version(self)
        if self.key in ("minimal", "lotus") and not self.premium and self.pk:
            if Wheel.objects.filter(pk=self.pk, premium=True).exists():
                raise ValidationError("This wheel requires premium access.")
        if self.style in PREMIUM_STYLES and not self.premium:
            raise ValidationError("This style requires a premium edition.")
        if (
            self.premium
            and self.pk
            and Head.objects.filter(default_wheel_id=self.pk).exists()
        ):
            raise ValidationError("Choose a different free default first.")


class WheelFamily(models.Model):
    wheel = models.ForeignKey(Wheel, on_delete=models.CASCADE)
    family = models.ForeignKey(Family, on_delete=models.PROTECT)
    parent = models.ForeignKey(
        Family,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="subfamilies",
    )
    position = models.PositiveIntegerField()

    class Meta:
        ordering = ["position", "family"]
        constraints = [
            models.UniqueConstraint(fields=["wheel", "family"], name="one_family"),
        ]

    def __str__(self):
        return f"{self.wheel} / {self.family}"


class FamilyAroma(models.Model):
    family = models.ForeignKey(Family, on_delete=models.CASCADE)
    aroma = models.ForeignKey(Aroma, on_delete=models.PROTECT)
    position = models.PositiveIntegerField()
    # An edition may display a shorter name for an existing aroma.
    labels = models.JSONField(default=dict, blank=True, editable=False)

    class Meta:
        ordering = ["position", "aroma"]
        constraints = [
            models.UniqueConstraint(fields=["family", "aroma"], name="one_aroma"),
        ]

    def __str__(self):
        return f"{self.family} / {self.aroma}"

    def save(self, *args, **kwargs):
        # Seed labels belong to one aroma, never to its position.
        fields = kwargs.get("update_fields")
        if (
            self.labels
            and not self._state.adding
            and (fields is None or {"aroma", "aroma_id"}.intersection(fields))
            and type(self)
            .objects.filter(pk=self.pk)
            .exclude(aroma_id=self.aroma_id)
            .exists()
        ):
            self.labels = {}
            if fields is not None:
                kwargs["update_fields"] = {*fields, "labels"}
        return super().save(*args, **kwargs)
