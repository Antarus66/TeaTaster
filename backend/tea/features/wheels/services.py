from django.core.exceptions import ValidationError
from django.db import transaction

from .models import CatalogNode, Head, WheelTranslation, WheelVersion
from .queries import export_review
from .snapshots import build_snapshot, named_nodes
from .types import LANGUAGES, catalog_labels
from .validators import validate_label, validate_review


def publish_snapshot(head, revision=None):
    """Freeze every configured language in the same version."""
    nodes = CatalogNode.objects.filter(retired=False).order_by("position", "id")
    for node in nodes:
        for value in catalog_labels(node).values():
            validate_label(value)
    head.current = WheelVersion.objects.create(
        revision=revision or (head.current.revision if head.current else 1),
        root=build_snapshot(nodes),
    )
    head.save()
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
    siblings = list(
        CatalogNode.objects.filter(parent=node.parent)
        .exclude(pk=node.pk)
        .order_by("position", "id")
    )
    siblings.insert(node.position, node)
    for position, item in enumerate(siblings):
        item.position = position
    node.save()
    CatalogNode.objects.bulk_update(siblings, ["position"])
    return publish_snapshot(head)


@transaction.atomic
def import_review(manifest, *, dry_run=False):
    Head.objects.select_for_update().get(pk=1)
    expected = export_review()
    current, versions = validate_review(expected, manifest)
    pending = []
    batches = {batch["id"]: batch for batch in manifest["versions"]}
    for version in WheelVersion.objects.prefetch_related("translations"):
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
        CatalogNode.objects.bulk_update(changed, list(LANGUAGES))
        WheelTranslation.objects.bulk_create(pending)
    return len(pending), len(changed)
