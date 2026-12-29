import uuid

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, RegexValidator
from django.db import models, transaction

from .adapters import (
    TYPES,
    EditorQuerySet,
    classification,
    entry_values,
    vocabulary_key,
    write_editor,
)
from .snapshots import apply_overrides, project_root
from .types import (
    CITRUS,
    CITRUS_REVISION,
    FREE_STYLES,
    PREMIUM_STYLES,
    catalog_labels,
    display_edition,
    edition_metadata,
    room_edition,
    shared_edition,
    supported_assignment,
)
from .validators import supports_artwork, validate_artwork_version, validate_label


class CatalogNode(models.Model):
    """Admin and historical review projection."""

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

    objects = EditorQuerySet.as_manager()

    class Meta:
        managed = False

    def __str__(self):
        return self.en

    @transaction.atomic
    def save(self, *args, **kwargs):
        if self.kind not in {"category", "leaf"}:
            raise ValidationError("Invalid vocabulary role.")
        entity = Family if self.kind == "category" else SensoryDescriptor
        write_editor(self, entity)
        self._state.adding = False
        self._state.db = entity.objects.db

    @property
    def family(self):
        return Family.objects.get(pk=self.pk)

    @property
    def aroma(self):
        return Aroma.objects.get(pk=self.pk)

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


class Composition(models.Model):
    name = models.CharField(max_length=8, primary_key=True)
    current = models.ForeignKey(
        "CompositionVersion",
        on_delete=models.PROTECT,
        null=True,
        editable=False,
        related_name="+",
    )
    families = models.ManyToManyField(
        "Family", through="Placement", through_fields=("composition", "family")
    )

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(name__in=["TeaWheel", "TeaRoom"]),
                name="known_composition",
            )
        ]

    def __str__(self):
        return self.name


class CompositionVersion(models.Model):
    composition = models.ForeignKey(Composition, on_delete=models.PROTECT)
    root = models.JSONField()

    def __str__(self):
        return f"{self.composition_id} #{self.pk}"


class PlacementManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(legacy_wheel=None)


class Placement(models.Model):
    composition = models.ForeignKey(Composition, on_delete=models.CASCADE, null=True)
    family = models.ForeignKey("Family", on_delete=models.PROTECT, null=True)
    parent = models.ForeignKey(
        "self", on_delete=models.PROTECT, null=True, blank=True, related_name="children"
    )
    position = models.PositiveIntegerField(null=True)
    color = models.CharField(max_length=7, blank=True, default="", editable=False)
    ring = models.CharField(max_length=10, blank=True, default="", editable=False)
    labels = models.JSONField(default=dict, editable=False)
    retired = models.BooleanField(default=False, editable=False)
    # Only populated by the historical, pre-consolidation installer.
    legacy_wheel = models.ForeignKey(
        "Wheel", on_delete=models.CASCADE, related_name="+", null=True, editable=False
    )
    legacy_parent = models.ForeignKey(
        "Family", on_delete=models.PROTECT, related_name="+", null=True, editable=False
    )

    objects = PlacementManager()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["composition", "family"], name="one_placement_per_family"
            ),
            models.UniqueConstraint(
                fields=["composition", "id"], name="placement_collection_id"
            ),
            models.UniqueConstraint(
                fields=["family"],
                condition=models.Q(composition=None, legacy_wheel=None),
                name="one_unassigned_family",
            ),
            models.UniqueConstraint(
                fields=["composition"],
                condition=models.Q(family=None),
                name="one_reference_root",
            ),
            models.UniqueConstraint(
                fields=["legacy_wheel", "family"], name="legacy_family_once"
            ),
            models.CheckConstraint(
                condition=(
                    models.Q(
                        legacy_wheel__isnull=False,
                        composition=None,
                        parent=None,
                        family__isnull=False,
                        position__isnull=False,
                    )
                    | models.Q(legacy_wheel=None, legacy_parent=None)
                    & (
                        models.Q(
                            composition=None,
                            family__isnull=False,
                            parent=None,
                            position=None,
                        )
                        | models.Q(
                            composition="TeaRoom",
                            family=None,
                            parent=None,
                            position=None,
                        )
                        | models.Q(
                            composition__isnull=False,
                            family__isnull=False,
                            position__isnull=False,
                        )
                    )
                ),
                name="valid_placement_scope",
            ),
        ]

    def __str__(self):
        return f"{self.composition_id} / {self.family}"

    def save(self, *args, **kwargs):
        if self._state.adding and self.composition_id and self.family_id:
            draft = Placement.objects.filter(
                family_id=self.family_id, composition=None
            ).first()
            if draft:
                self.pk = draft.pk
                for field in ("color", "ring", "labels", "retired"):
                    setattr(self, field, getattr(draft, field))
                kwargs.pop("force_insert", None)
            else:
                self.color = self.color or self.family.color
                self.ring = self.ring or self.family.ring
        super().save(*args, **kwargs)

    def clean(self):
        seen = {self.pk}
        cursor = self.parent
        while cursor:
            if (
                cursor.pk in seen
                or not cursor.family_id
                or not self.composition_id
                or cursor.composition_id != self.composition_id
            ):
                raise ValidationError("Choose a parent from this composition.")
            seen.add(cursor.pk)
            cursor = cursor.parent

    def unplace(self):
        if not self.composition_id or not self.family_id or self.children.exists():
            raise ValidationError("Move the children before removing this placement.")
        self.composition = self.parent = self.position = None
        self.save(update_fields=["composition", "parent", "position"])


class MembershipArchive(models.Model):
    key = models.CharField(unique=True, max_length=128)
    payload = models.JSONField()
    digest = models.CharField(max_length=64)

    def __str__(self):
        return self.key


class WheelVersion(models.Model):
    published = models.DateTimeField(auto_now_add=True)
    revision = models.PositiveIntegerField(default=1)
    legacy_root = models.JSONField(null=True, db_column="root")
    shared = models.ForeignKey(
        CompositionVersion, on_delete=models.PROTECT, null=True, editable=False
    )
    overrides = models.JSONField(default=dict, editable=False)

    issuer = models.ForeignKey(
        "Wheel",
        on_delete=models.PROTECT,
        null=True,
        editable=False,
        related_name="publications",
    )
    edition = models.JSONField(default=room_edition)
    premium = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(shared=None, legacy_root__isnull=False)
                | models.Q(shared__isnull=False, legacy_root__isnull=True),
                name="one_publication_source",
            )
        ]

    def __str__(self):
        return f"WheelVersion object ({self.pk})"

    @property
    def issued(self):
        return bool(
            self.issuer_id
            and self.shared_id
            and self.issuer.key == self.edition.get("key")
            and self.shared.composition_id == self.edition.get("composition")
            and self.premium is self.edition.get("premium")
            and supported_assignment(self.edition, self.revision)
        )

    @property
    def root(self):
        if self.shared_id:
            return apply_overrides(self.shared.root, self.overrides)
        return self.legacy_root

    @root.setter
    def root(self, value):
        self.legacy_root = value

    @property
    def conflicting_citrus(self):
        if self.issued:
            return False
        reserved = self.revision == CITRUS_REVISION or CITRUS in (
            self.edition.get("key"),
            self.edition.get("style"),
        )
        return reserved and not self.selectable

    @property
    def legacy_publication(self):
        return (
            not self.shared_id
            and self.revision in (1, 2, 3, 4, 5)
            and "composition" not in self.edition
            and "premium" not in self.edition
        )

    @property
    def selectable(self):
        if not self.legacy_publication:
            return self.issued and not self.premium
        return (
            not self.premium
            and self.edition.get("style") in FREE_STYLES
            and supports_artwork(self.edition, self.revision)
        )

    @property
    def premium_option(self):
        if not self.legacy_publication:
            return self.issued and self.premium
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


class VocabularyEntry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    key = models.CharField(max_length=128, unique=True, editable=False)
    seed = models.CharField(max_length=100, unique=True, null=True, editable=False)  # noqa: DJ001
    en = models.CharField(max_length=100)
    ua = models.CharField(max_length=100)
    cs = models.CharField(max_length=100, null=True)  # noqa: DJ001
    retired = models.BooleanField(default=False)
    standalone = models.BooleanField(default=False)
    editor_defaults = models.JSONField(default=dict, editable=False)

    class Meta:
        abstract = True

    def __init__(self, *args, **kwargs):
        # Reuse the editor ID during seed replay.
        if "node" in kwargs:
            kwargs["id"] = kwargs["node"].pk
        super().__init__(*args, **kwargs)

    def __str__(self):
        return self.en

    def save(self, *args, **kwargs):
        if not self.key:
            self.key = vocabulary_key(self.kind, self.seed, self.pk)
        return super().save(*args, **kwargs)

    @property
    def parent_id(self):
        return None

    @property
    def color(self):
        return self.editor_defaults.get("color", "")

    @property
    def ring(self):
        return self.editor_defaults.get("ring", "")

    @property
    def position(self):
        return self.editor_defaults.get("position", 0)

    @property
    def node(self):
        return self

    @node.setter
    def node(self, source):
        if source.kind != self.kind:
            raise ValidationError("Incorrect vocabulary role.")
        self.id = source.pk
        self.key = vocabulary_key(self.kind, source.seed, source.pk)
        for field, value in entry_values(source).items():
            setattr(self, field, value)
        if self.kind == "leaf":
            parent = source.parent
            while parent and not parent.ring:
                parent = parent.parent
            self.descriptor_type, self.provisional = classification(
                source.seed, parent.ring if parent else ""
            )


class SensoryDescriptor(VocabularyEntry):
    canonical = models.ForeignKey(
        "self", on_delete=models.PROTECT, null=True, related_name="aliases"
    )
    kind = "leaf"
    descriptor_type = models.CharField(
        max_length=10, default="aroma", choices=[(value, value) for value in TYPES]
    )
    provisional = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(descriptor_type__in=TYPES),
                name="valid_descriptor_type",
            ),
            models.CheckConstraint(
                condition=models.Q(key__startswith="descriptor:"),
                name="descriptor_key_namespace",
            ),
        ]

    def __str__(self):
        return self.en

    def resolved(self):
        """Resolve the identity of a new editable assignment."""
        target = self.canonical or self
        if self.retired or target.retired or target.canonical_id:
            raise ValidationError("Review retired or superseded descriptor.")
        if self.canonical_id and (
            self.provisional
            or target.provisional
            or target.descriptor_type != self.descriptor_type
        ):
            raise ValidationError("Incompatible descriptor alias.")
        return target


class Aroma(SensoryDescriptor):
    """Retain the existing admin permission, route and autocomplete."""

    class Meta:
        proxy = True


class Family(VocabularyEntry):
    kind = "category"

    class Meta:
        verbose_name_plural = "families"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(key__startswith="family:"),
                name="family_key_namespace",
            ),
        ]


class Wheel(models.Model):
    composition = models.ForeignKey(
        Composition, on_delete=models.PROTECT, default="TeaWheel"
    )
    overrides = models.JSONField(default=dict, editable=False)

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
        if self.current_id and self.current.shared_id:
            return shared_edition(self)
        return edition_metadata(self)

    def clean(self):
        validate_artwork_version(self)
        if (
            self.key in ("minimal", "lotus")
            and not self.premium
            and self.pk
            and not (self.current_id and self.current.shared_id)
        ):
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


class LegacyGroupManager(models.Manager):
    def get_queryset(self):
        return super().get_queryset().filter(wheel__isnull=False)


class WheelFamily(models.Model):
    """Old bootstrap adapter over unissued staging placements."""

    wheel = models.ForeignKey(
        Wheel, db_column="legacy_wheel_id", on_delete=models.CASCADE
    )
    family = models.ForeignKey(Family, on_delete=models.PROTECT)
    parent = models.ForeignKey(
        Family,
        db_column="legacy_parent_id",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="subfamilies",
    )
    position = models.PositiveIntegerField()
    color = models.CharField(max_length=7, default="")
    ring = models.CharField(max_length=10, default="")
    labels = models.JSONField(default=dict)
    retired = models.BooleanField(default=False)
    objects = LegacyGroupManager()

    class Meta:
        managed = False
        db_table = "tea_placement"
        ordering = ["position", "family"]

    def __str__(self):
        return f"{self.wheel} / {self.family}"


class FamilyMembership(models.Model):
    source_descriptor = models.ForeignKey(
        SensoryDescriptor, on_delete=models.PROTECT, null=True, related_name="+"
    )
    placement = models.ForeignKey(
        Placement, on_delete=models.CASCADE, related_name="members"
    )
    descriptor = models.ForeignKey(Aroma, on_delete=models.PROTECT)
    position = models.PositiveIntegerField()
    labels = models.JSONField(default=dict, blank=True, editable=False)
    color = models.CharField(max_length=7, default="", blank=True, editable=False)
    ring = models.CharField(max_length=10, default="", blank=True, editable=False)
    retired = models.BooleanField(default=False, editable=False)

    class Meta:
        ordering = ["position", "descriptor"]
        constraints = [
            models.UniqueConstraint(
                fields=["placement", "descriptor"], name="one_member"
            ),
            models.UniqueConstraint(
                fields=["placement", "position"],
                name="member_slot",
                deferrable=models.Deferrable.DEFERRED,
            ),
        ]

    def __str__(self):
        return f"{self.placement} / {self.descriptor}"

    def save(self, *args, **kwargs):
        fields = kwargs.get("update_fields")
        if fields is None or {"descriptor", "descriptor_id"}.intersection(fields):
            requested = self.descriptor
            target = requested.resolved()
            if (
                self.pk
                and type(self)
                .objects.filter(pk=self.pk)
                .exclude(descriptor_id=target.pk)
                .exists()
            ):
                self.labels = {}
                self.color = self.ring = ""
                self.source_descriptor_id = None
                if fields is not None:
                    kwargs["update_fields"] = {
                        *fields,
                        "labels",
                        "ring",
                        "color",
                        "source_descriptor",
                    }
            self.descriptor_id = target.pk
        super().save(*args, **kwargs)


class FamilyAroma(FamilyMembership):
    """Legacy form permissions and pre-publication seed adapter."""

    class Meta:
        proxy = True

    @property
    def aroma(self):
        return self.descriptor

    @aroma.setter
    def aroma(self, value):
        self.descriptor = value

    @property
    def aroma_id(self):
        return self.descriptor_id

    @aroma_id.setter
    def aroma_id(self, value):
        self.descriptor_id = value

    @property
    def family(self):
        return self.placement.family

    @family.setter
    def family(self, value):
        self.placement = Placement(family=value)

    @property
    def family_id(self):
        return self.placement.family_id


class WheelName(models.Model):
    """The Unicode comparison value for each current wheel name."""

    wheel = models.OneToOneField(Wheel, on_delete=models.CASCADE, primary_key=True)
    normalized = models.CharField(max_length=400, unique=True)

    def __str__(self):
        return f"Wheel name {self.wheel_id}"


class WheelOperation(models.Model):
    """An acknowledged change, retrievable by its initiating actor."""

    token = models.UUIDField(primary_key=True)
    actor = models.PositiveBigIntegerField()
    payload = models.CharField(max_length=64)
    publication = models.ForeignKey(WheelVersion, on_delete=models.PROTECT)

    def __str__(self):
        return f"Wheel operation {self.token}"


class DescriptorDecision(models.Model):
    id = models.UUIDField(primary_key=True)
    source_digest = models.CharField(max_length=64)
    payload_digest = models.CharField(max_length=64)
    outcome = models.CharField(max_length=16)
    reviewer = models.CharField(max_length=150)
    evidence = models.JSONField()
    changes = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)
    batch_id = models.UUIDField()

    def __str__(self):
        return f"{self.outcome} / {self.pk}"
