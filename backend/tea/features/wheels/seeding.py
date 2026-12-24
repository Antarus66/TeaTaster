import json
from pathlib import Path

from django.apps import apps
from django.db import transaction

from .models import CatalogNode, Head
from .services import publish_snapshot


def read_seed(name):
    directory = Path(apps.get_app_config("tea").path) / "seed"
    return json.loads((directory / f"{name}.json").read_text(encoding="utf-8"))


@transaction.atomic
def seed():
    head, _ = Head.objects.select_for_update().get_or_create(pk=1)
    if head.current_id:
        return head.current
    en, ua = (read_seed(lang)["aromas"] for lang in ("en", "ua"))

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

    insert(read_seed("aroma-schema"))
    return publish_snapshot(head)


def _update_family_colors(families, colors):
    for raw in families:
        key = raw["name"]
        CatalogNode.objects.filter(seed=key, color=raw["color"]).update(
            color=colors[key]
        )


def _update_ukrainian_labels(original, labels):
    for key, label in labels.items():
        CatalogNode.objects.filter(seed=key, ua=original[key]).update(ua=label)


def _insert_print_branches(branches):
    for position, branch in enumerate(branches, 14):
        root, *leaves = branch["nodes"]
        parent = CatalogNode.objects.create(
            **root, position=position, kind="category", ring=branch["ring"]
        )
        for i, leaf in enumerate(leaves):
            CatalogNode.objects.create(**leaf, parent=parent, position=i, kind="leaf")


def _reverse_original_positions(item):
    children = item.get("children", [])
    for index, child in enumerate(children):
        CatalogNode.objects.filter(
            seed=child["name"], parent__seed=item["name"], position=index
        ).update(position=len(children) - index - 1)
        _reverse_original_positions(child)


@transaction.atomic
def print_edition():
    head = Head.objects.select_for_update().get(pk=1)
    if CatalogNode.objects.filter(seed="taste").exists():
        return head.current
    data = read_seed("print")
    original = read_seed("ua")["aromas"]
    families = read_seed("aroma-schema")["children"]
    _update_family_colors(families, data["colors"])
    _update_ukrainian_labels(original, data["ua"])
    _insert_print_branches(data["branches"])
    # The original left half uses counterclockwise positions.
    for family in families[7:]:
        _reverse_original_positions(family)
    return publish_snapshot(head, revision=2)
