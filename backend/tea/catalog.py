import json
from collections import defaultdict
from pathlib import Path

from django.core.exceptions import ValidationError
from django.db import transaction

from .models import CatalogNode, Head, WheelVersion


def snapshot(head, revision=None):
    children = defaultdict(list)
    for node in CatalogNode.objects.filter(retired=False).order_by("position", "id"):
        children[node.parent_id].append(node)

    def branch(parent):
        result = []
        for n in children[parent]:
            item = {
                "id": str(n.pk),
                "kind": n.kind,
                "en": n.en,
                "ua": n.ua,
                "color": n.color,
            }
            if n.ring:
                item["ring"] = n.ring
            if n.kind == "category":
                item["children"] = branch(n.pk)
            result.append(item)
        return result

    head.current = WheelVersion.objects.create(
        revision=revision or (head.current.revision if head.current else 1),
        root={"color": "white", "children": branch(None)},
    )
    head.save()
    return head.current


def read(name):
    return json.loads((Path(__file__).parent / "seed" / (name + ".json")).read_text())


@transaction.atomic
def seed():
    head, _ = Head.objects.select_for_update().get_or_create(pk=1)
    if head.current_id:
        return head.current
    en, ua = (read(lang)["aromas"] for lang in ("en", "ua"))

    def insert(raw, parent=None):
        for index, item in enumerate(raw.get("children", [])):
            key = item["name"]
            node = CatalogNode.objects.create(
                seed=key,
                en=en[key],
                ua=ua[key],
                parent=parent,
                kind="category" if "children" in item else "leaf",
                position=index,
                color=item.get("color", ""),
            )
            insert(item, node)

    insert(read("aroma-schema"))
    return snapshot(head)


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
    return snapshot(head)


@transaction.atomic
def print_edition():
    head = Head.objects.select_for_update().get(pk=1)
    if CatalogNode.objects.filter(seed="taste").exists():
        return head.current
    data = read("print")
    original = read("ua")["aromas"]
    for raw in read("aroma-schema")["children"]:
        key = raw["name"]
        CatalogNode.objects.filter(seed=key, color=raw["color"]).update(
            color=data["colors"][key]
        )
    for key, label in data["ua"].items():
        CatalogNode.objects.filter(seed=key, ua=original[key]).update(ua=label)
    for position, branch in enumerate(data["branches"], 14):
        root, *leaves = branch["nodes"]
        parent = CatalogNode.objects.create(
            **root, position=position, kind="category", ring=branch["ring"]
        )
        for i, leaf in enumerate(leaves):
            CatalogNode.objects.create(**leaf, parent=parent, position=i, kind="leaf")

    # The left half of the source catalog was transcribed counterclockwise.
    def reverse(item):
        children = item.get("children", [])
        for index, child in enumerate(children):
            CatalogNode.objects.filter(
                seed=child["name"], parent__seed=item["name"], position=index
            ).update(position=len(children) - index - 1)
            reverse(child)

    for family in read("aroma-schema")["children"][7:]:
        reverse(family)
    return snapshot(head, revision=2)
