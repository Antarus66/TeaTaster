from django.apps import apps
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import transaction

from ..models import (
    CatalogNode,
    FamilyAroma,
    Head,
    Wheel,
    WheelFamily,
    WheelTranslation,
    WheelVersion,
)
from ..queries import (
    eligible_editions,
    export_review,
    offered_editions,
    restricted_style,
    section_ids,
)
from ..snapshots import build_composition, build_snapshot, named_nodes, project_root
from ..types import (
    CITRUS_REVISION,
    LANGUAGES,
    PREMIUM_STYLES,
    catalog_labels,
    edition_metadata,
)
from ..validators import (
    publication_revision,
    validate_artwork_version,
    validate_grouped_wheel,
    validate_label,
    validate_review,
)


def publish_snapshot(head, revision=None):
    """Freeze every configured language in the same version."""
    nodes = CatalogNode.objects.filter(retired=False, standalone=False).order_by(
        "position", "id"
    )
    for node in nodes:
        for value in catalog_labels(node).values():
            validate_label(value)
    root = build_snapshot(nodes, omit_empty=True)
    if not root["children"]:
        raise ValidationError("Keep at least one active choice in Tea Room.")
    if head.default_wheel_id and head.current.shared_id:
        return publish_reference(head, root)
    head.current = WheelVersion.objects.create(
        revision=revision or (head.current.revision if head.current else 1),
        root=root,
    )
    head.save(update_fields=["current"])
    if head.default_wheel_id:
        refresh_reference(apps, head)
    return head.current


def lock_head(expected):
    head = Head.objects.select_for_update().get(pk=1)
    if head.current_id != expected:
        raise ValidationError("Catalog changed. Reload before editing.")
    return head


@transaction.atomic
def publish(node, expected):
    head = lock_head(expected)
    node.full_clean()
    if node.kind == "leaf" and node._state.adding and not node.seed:
        from ..models import SensoryDescriptor
        from .decisions import guard_unkeyed_creation

        guard_unkeyed_creation(
            standalone=node.standalone,
            parent_id=node.parent_id,
            descriptor_type=SensoryDescriptor(node=node).descriptor_type,
            labels=catalog_labels(node),
        )
    if node.standalone:
        node.save()
        return head.current
    siblings = list(
        CatalogNode.objects.filter(parent=node.parent, standalone=False)
        .exclude(pk=node.pk)
        .order_by("position", "id")
    )
    siblings.insert(node.position, node)
    node.position = siblings.index(node)
    node.save()
    for position, item in enumerate(siblings):
        if item.position != position:
            CatalogNode.objects.filter(pk=item.pk).update(position=position)
    return publish_snapshot(head)


@transaction.atomic
def import_review(manifest, *, dry_run=False):
    Head.objects.select_for_update().get(pk=1)
    expected = export_review()
    current, versions = validate_review(expected, manifest)
    pending = []
    batches = {batch["id"]: batch for batch in manifest["versions"]}
    for version in WheelVersion.objects.select_related("shared").prefetch_related(
        "translations"
    ):
        batch = batches[version.pk]
        existing = {row.language: row for row in version.translations.all()}
        nodes = list(named_nodes(version.root))
        for key in LANGUAGES:
            if key in existing or all(key in node for node in nodes):
                continue
            if any(key in node for node in nodes):
                raise ValueError(f"Partial {key} column on version {version.pk}")
            pending.append(
                WheelTranslation(
                    version=version,
                    language=key,
                    source=batch["source"],
                    labels={
                        pk: values[key] for pk, values in versions[version.pk].items()
                    },
                    reviewer=batch["reviewer"],
                    decision=batch["decision"],
                )
            )
    changed = []
    for node in CatalogNode.objects.all():
        values = current[str(node.pk)]
        if catalog_labels(node) != values:
            for key, label in values.items():
                setattr(node, key, label)
            changed.append(node)
    if not dry_run:
        _write_reviewed_labels(changed)
        WheelTranslation.objects.bulk_create(pending)
    return len(pending), len(changed)


def _write_reviewed_labels(changed):
    from ..models import SensoryDescriptor

    if not changed:
        return
    redirected = set(
        SensoryDescriptor.objects.exclude(canonical=None).values_list("pk", flat=True)
    )
    ordinary = []
    for node in changed:
        if node.pk in redirected:
            if node.standalone:
                raise ValidationError("Translate the reviewed descriptor.")
            node.save()
        else:
            ordinary.append(node)
    CatalogNode.objects.bulk_update(ordinary, list(LANGUAGES))


class StaleOrderError(Exception):
    """Another administrator changed this section since it was read."""


@transaction.atomic
def reorder_choices(section, before, order):
    """Only replace the reviewed section under the catalog lock."""
    if section not in ("free", "premium"):
        raise ValidationError("Invalid wheel section.")
    head = Head.objects.select_for_update().get(pk=1)
    editions = eligible_editions()
    current = section_ids(head.picker_order, section, editions)
    for ids in (before, order):
        if not ids or len(ids) != len(current) or set(ids) != set(current):
            raise ValidationError("Supply the complete wheel section once.")
    if before != current:
        raise StaleOrderError
    if order != current:
        head.picker_order[section] = order
        head.save(update_fields=["picker_order"])


@transaction.atomic
def set_availability(choice, enabled):
    """Update one offer under the same lock as default selection."""
    head = Head.objects.select_for_update().get(pk=1)
    if choice in PREMIUM_STYLES:
        if choice not in section_ids(head.picker_order, "premium", eligible_editions()):
            raise ValidationError("This sample is now a named wheel.")
    else:
        if type(choice) is not int or choice not in offered_editions():
            raise ValidationError("Choose a published wheel.")
        if not enabled and choice == head.default_wheel_id:
            raise ValidationError("Choose another default first.")
    if enabled == (choice not in head.hidden_choices):
        return
    if enabled:
        head.hidden_choices.remove(choice)
    else:
        head.hidden_choices.append(choice)
    head.save(update_fields=["hidden_choices"])


@transaction.atomic
def choose_default(wheel_id):
    """Serialize the choice with every publication and seeding run."""
    head = Head.objects.select_for_update().get(pk=1)
    wheel = Wheel.objects.select_related("current").filter(pk=wheel_id).first()
    if (
        not wheel
        or wheel.key in settings.EXCLUDED_WHEEL_KEYS
        or wheel.pk in head.hidden_choices
        or not wheel.current_id
        or wheel.premium
        or restricted_style(wheel.current.edition.get("style"))
        or not wheel.current.selectable
    ):
        raise ValidationError("Choose one published free wheel.")
    validate_artwork_version(wheel)
    head.default_wheel = wheel
    head.save(update_fields=["default_wheel"])


@transaction.atomic
def publish_wheel(wheel_id):
    """Freeze a composed wheel after all membership edits are ready."""
    Head.objects.select_for_update().get(pk=1)
    from ..models import Composition

    # Acquire collection rows in the assignment writer's lock order.
    list(Composition.objects.select_for_update().order_by("pk"))
    wheel = Wheel.objects.select_for_update().get(pk=wheel_id)
    if wheel.composition.current_id:
        from .compositions import republish

        return republish(wheel)
    if wheel.key in ("room", "lotus"):
        raise ValidationError("Edit the reference catalog to republish this wheel.")
    wheel.full_clean()
    families = WheelFamily.objects.filter(
        wheel=wheel, family__retired=False
    ).select_related("family")
    choices = FamilyAroma.objects.filter(
        placement__family_id__in=[row.family_id for row in families],
        descriptor__retired=False,
    ).select_related("descriptor", "placement")
    root = build_composition(families, choices)
    revision = publication_revision(wheel)
    if revision in (3, 4, CITRUS_REVISION):
        validate_grouped_wheel(root)
    wheel.current = WheelVersion.objects.create(
        edition=wheel.edition,
        premium=wheel.premium,
        revision=revision,
        root=root,
    )
    wheel.save(update_fields=["current"])
    return wheel.current


def refresh_reference(registry, head):
    """Mirror the existing editor under its Head lock, also for 0018."""
    wheels = registry.get_model("tea", "Wheel").objects
    versions = registry.get_model("tea", "WheelVersion").objects
    room = wheels.get(key="room")
    lotus = wheels.get(key="lotus")
    validate_artwork_version(lotus)
    room.current = head.current
    room.save(update_fields=["current"])
    lotus.current = versions.create(
        edition=edition_metadata(lotus),
        premium=lotus.premium,
        revision=room.current.revision,
        root=project_root(
            room.current.root, room.current.translations.values("language", "labels")
        ),
    )
    lotus.save(update_fields=["current"])
    visible = {node["id"] for node in named_nodes(room.current.root)}
    _reference_rows(registry, [room, lotus], visible)


def _reference_rows(registry, wheels, visible):
    nodes = registry.get_model("tea", "CatalogNode").objects.filter(standalone=False)
    families = registry.get_model("tea", "Family")
    aromas = registry.get_model("tea", "Aroma")
    groups = registry.get_model("tea", "WheelFamily")
    links = registry.get_model("tea", "FamilyAroma")
    if registry is not apps:
        families.objects.bulk_create(
            [families(node=n) for n in nodes if n.kind == "category"],
            ignore_conflicts=True,
        )
        aromas.objects.bulk_create(
            [aromas(node=n) for n in nodes if n.kind == "leaf"], ignore_conflicts=True
        )
    groups.objects.filter(wheel__in=wheels).delete()
    if registry is not apps:
        links.objects.filter(family__node__standalone=False).delete()
    groups.objects.bulk_create(
        [
            groups(
                wheel=wheel, family_id=n.pk, parent_id=n.parent_id, position=n.position
            )
            for n in nodes
            if n.kind == "category" and str(n.pk) in visible
            for wheel in wheels
        ]
    )
    if registry is not apps:
        links.objects.bulk_create(
            [
                links(family_id=n.parent_id, aroma_id=n.pk, position=n.position)
                for n in nodes
                if n.kind == "leaf" and n.parent_id and str(n.pk) in visible
            ]
        )


def publish_reference(head, root):
    from .compositions import REFERENCE, issue, publish_collection

    shared = publish_collection(REFERENCE, root)
    editor = None
    for wheel in (
        Wheel.objects.select_for_update()
        .filter(composition_id=REFERENCE)
        .order_by("pk")
    ):
        publication = issue(wheel, shared, force=True)
        if editor is None or wheel.key == "room":
            editor = publication
    # Keep the protected catalog editor available with no consumers.
    # An unissued editor cursor is never eligible for a tasting.
    head.current = editor or WheelVersion.objects.create(
        issuer=Wheel.objects.get(key="room"), shared=shared, revision=2
    )
    head.save(update_fields=["current"])
    return head.current
