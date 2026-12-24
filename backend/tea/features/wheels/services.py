from django.core.exceptions import ValidationError
from django.db import transaction

from tea.models import CatalogNode, Head, WheelVersion

from .snapshots import build_snapshot


def publish_snapshot(head, revision=None):
    """Write a version and advance the caller's locked catalog head."""
    nodes = CatalogNode.objects.filter(retired=False).order_by("position", "id")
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
