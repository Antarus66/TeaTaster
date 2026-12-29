"""Stable keys and reviewed stock classifications."""

from django.core.exceptions import ValidationError
from django.db import models, transaction

TASTES = frozenset({"sweet", "salty", "sour", "bitter", "umami"})
TEXTURES = frozenset({"astringent", "viscous", "buttery", "velvety", "rough"})
TYPES = ("aroma", "taste", "texture", "character")
ATTRIBUTES = (
    "seed",
    "en",
    "ua",
    "cs",
    "retired",
    "standalone",
    "parent_id",
    "position",
    "ring",
    "color",
)


def classification(seed, ring, *, legacy=False):
    """Classify by source key and branch."""
    if seed and seed.startswith("taste-"):
        suffix = seed.removeprefix("taste-")
        if suffix in TASTES:
            return "taste", False
        if suffix in TEXTURES:
            return "texture", False
    if ring == "taste":
        if legacy:
            raise ValidationError("Review this mixed-ring choice before migration.")
        return "taste", True
    if ring == "character" or (seed or "").startswith("character-"):
        return "character", False
    return "aroma", False


def vocabulary_key(kind, seed, identity):
    namespace = "family" if kind == "category" else "descriptor"
    return f"{namespace}:seed:{seed}" if seed else f"{namespace}:uuid:{identity}"


CONTEXT = ("position", "ring", "color")
LABELS = ("en", "ua", "cs")


def entry_values(node):
    fields = ("seed", "standalone", *LABELS)
    values = {name: getattr(node, name) for name in fields}
    if node.standalone:
        values.update(
            retired=node.retired,
            editor_defaults={name: getattr(node, name) for name in CONTEXT},
        )
    return values


def reference_occurrence(ids):
    return models.Q(source_descriptor_id__in=ids) | models.Q(
        descriptor_id__in=ids, source_descriptor=None
    )


def _reference_target(node):
    from .models import FamilyMembership, Placement

    if node.kind == "category":
        return Placement.objects.filter(composition_id="TeaRoom", family_id=node.pk)
    return FamilyMembership.objects.filter(
        reference_occurrence([node.pk]), placement__composition_id="TeaRoom"
    )


def _place_reference(node):
    from .models import Composition, FamilyMembership, Placement

    Composition.objects.get_or_create(pk="TeaRoom")
    values = {name: getattr(node, name) for name in (*CONTEXT, "retired")}
    parent = None
    if node.parent_id:
        parent = Placement.objects.get(
            composition_id="TeaRoom", family_id=node.parent_id
        )
    if node.kind == "category":
        Placement.objects.update_or_create(
            composition_id="TeaRoom",
            family_id=node.pk,
            defaults=values | {"parent": parent},
        )
        return
    if parent is None:
        parent, _ = Placement.objects.get_or_create(
            composition_id="TeaRoom", family=None
        )
    member = _reference_target(node).first()
    if member:
        _reference_target(node).update(placement=parent, **values)
    else:
        FamilyMembership.objects.create(
            placement=parent, descriptor_id=node.pk, **values
        )


def _update_editor(node, entity):
    from .models import Family, FamilyMembership, Placement

    entry = entity.objects.filter(pk=node.pk, standalone=node.standalone).first()
    if entry is None:
        raise ValidationError("Unknown vocabulary entry.")
    if node.standalone:
        if getattr(entry, "canonical_id", None):
            raise ValidationError("Use the reviewed descriptor.")
        entity.objects.filter(pk=node.pk).update(**entry_values(node))
        if entity is Family:
            Placement.objects.filter(family_id=node.pk).exclude(
                composition_id="TeaRoom"
            ).update(color=node.color, ring=node.ring)
        return
    if entity is Family:
        shared = (
            Placement.objects.filter(family_id=node.pk)
            .exclude(composition_id="TeaRoom")
            .exists()
        )
    else:
        shared = (
            entry.canonical_id
            or FamilyMembership.objects.filter(descriptor_id=node.pk)
            .exclude(placement__composition_id="TeaRoom")
            .exists()
        )
    target = _reference_target(node)
    if shared:
        prior = target.get()
        default = entry.canonical or entry if entity is not Family else entry
        values = {
            k: getattr(node, k)
            for k in LABELS
            if k in prior.labels or getattr(node, k) != getattr(default, k)
        }
        target.update(labels=values)
    else:
        entity.objects.filter(pk=node.pk).update(**entry_values(node))
        target.update(labels={})


def write_editor(node, entity):
    """Keep shared reference edits local."""
    if node._state.adding:
        conflicts = models.Q(pk=node.pk)
        if node.seed:
            conflicts |= models.Q(seed=node.seed)
        if type(node).objects.filter(conflicts).exists():
            raise ValidationError("This identity is already in use.")
        entity(node=node).save(force_insert=True)
    else:
        _update_editor(node, entity)
    if not node.standalone:
        _place_reference(node)


class EditorQuerySet(models.QuerySet):
    """Translate legacy edits to the single authoritative occurrence."""

    @transaction.atomic
    def update(self, **kwargs):
        from .models import Family, SensoryDescriptor

        if set(kwargs) - set(ATTRIBUTES):
            raise ValidationError("Identity and kind are immutable.")
        by_kind = {"category": [], "leaf": []}
        for kind, pk, standalone in self.values_list("kind", "pk", "standalone"):
            by_kind[kind].append((pk, standalone))
        for entity in (Family, SensoryDescriptor):
            rows = by_kind[entity.kind]
            if not rows:
                continue
            simple = {k: v for k, v in kwargs.items() if k not in (*CONTEXT, "retired")}
            if simple:
                entity.objects.filter(pk__in=[pk for pk, _ in rows]).update(**simple)
            values = {k: v for k, v in kwargs.items() if k not in simple}
            if values:
                update_context(entity, rows, values)
        return sum(map(len, by_kind.values()))


def update_context(entity, rows, values):
    from .models import Family, FamilyMembership, Placement

    active = [pk for pk, standalone in rows if not standalone]
    if active:
        if entity is Family:
            Placement.objects.filter(
                composition_id="TeaRoom", family_id__in=active
            ).update(**values)
        else:
            FamilyMembership.objects.filter(
                reference_occurrence(active), placement__composition_id="TeaRoom"
            ).update(**values)
    for entry in entity.objects.filter(
        pk__in=[pk for pk, standalone in rows if standalone]
    ):
        updates = {k: v for k, v in values.items() if k in CONTEXT}
        entry.editor_defaults.update(updates)
        entry.retired = values.get("retired", entry.retired)
        entry.save(update_fields=["retired", "editor_defaults"])
