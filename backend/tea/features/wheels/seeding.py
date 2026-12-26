from django.db import transaction

from .models import CatalogNode, Head
from .queries import read_seed, seed_labels
from .services import publish_snapshot
from .types import LANGUAGES


@transaction.atomic
def seed():
    head, _ = Head.objects.select_for_update().get_or_create(pk=1)
    if head.current_id:
        return head.current
    labels = {key: seed_labels(key) for key in LANGUAGES}

    def insert(raw, parent=None):
        for index, item in enumerate(raw.get("children", [])):
            key = item["name"]
            node = CatalogNode.objects.create(
                seed=key,
                **{language: values[key] for language, values in labels.items()},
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


def _update_print_labels(data, labels):
    for language, original in labels.items():
        for key, label in data.get(language, {}).items():
            CatalogNode.objects.filter(seed=key, **{language: original[key]}).update(
                **{language: label}
            )


def _insert_print_branches(branches, labels):
    def additions(node):
        return {key: labels[key][node["seed"]] for key in LANGUAGES if key not in node}

    for position, branch in enumerate(branches, 14):
        root, *leaves = branch["nodes"]
        parent = CatalogNode.objects.create(
            **root,
            **additions(root),
            position=position,
            kind="category",
            ring=branch["ring"],
        )
        for i, leaf in enumerate(leaves):
            CatalogNode.objects.create(
                **leaf, **additions(leaf), parent=parent, position=i, kind="leaf"
            )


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
    # Upgrade a pre-print catalog only after its old names are covered.
    if any(None in values for values in CatalogNode.objects.values_list(*LANGUAGES)):
        return head.current
    data = read_seed("print")
    labels = {key: seed_labels(key) for key in LANGUAGES}
    families = read_seed("aroma-schema")["children"]
    _update_family_colors(families, data["colors"])
    _update_print_labels(data, labels)
    _insert_print_branches(data["branches"], labels)
    # The original left half uses counterclockwise positions.
    for family in families[7:]:
        _reverse_original_positions(family)
    return publish_snapshot(head, revision=2)
