"""Build and read wheel snapshots without database access."""

import json
import re
from collections import defaultdict
from copy import deepcopy
from hashlib import sha256
from types import SimpleNamespace

from django.core.exceptions import ValidationError

from .types import LANGUAGES, available_labels, catalog_labels
from .validators import validate_label


def build_snapshot(nodes, *, omit_empty=False):
    """Build the tree from active catalog rows in publication order."""
    children = defaultdict(list)
    for node in nodes:
        children[node.parent_id].append(node)

    def branch(parent_id):
        result = []
        for node in children[parent_id]:
            item = {
                "id": str(node.pk),
                "kind": node.kind,
                **catalog_labels(node),
                "color": node.color,
            }
            if node.ring:
                item["ring"] = node.ring
            if node.kind == "category":
                item["children"] = branch(node.pk)
                if omit_empty and not item["children"]:
                    continue
            result.append(item)
        return result

    return {"color": "white", "children": branch(None)}


def _group(row):
    if hasattr(row, "composition_id"):
        parent = row.parent.family_id if row.parent_id else None
        return row.family, parent, row.position, "category", row.labels, row
    source = getattr(row, "editor", row.family.node)
    return source, row.parent_id, row.position, "category", {}


def _choice(row):
    if hasattr(row, "descriptor_id"):
        return (
            row.descriptor,
            row.placement.family_id,
            row.position,
            "leaf",
            row.labels,
            row,
        )
    return row.aroma.node, row.family_id, row.position, "leaf", row.labels


def _distinct_memberships(memberships):
    seen = set()
    for row in memberships:
        if hasattr(row, "descriptor_id"):
            if row.descriptor_id in seen:
                raise ValidationError("Every family and aroma must occur exactly once.")
            seen.add(row.descriptor_id)
        yield row


def build_composition(families, memberships):
    """Build a snapshot without modifying shared catalog rows."""
    nodes = {}
    slots = set()

    def insert(source, parent, position, kind, labels, context=None):
        identity = getattr(context, "source_descriptor_id", None) or source.pk
        if identity in nodes or source.kind != kind:
            raise ValidationError("Every family and aroma must occur exactly once.")
        if (parent, position) in slots:
            raise ValidationError("Choose distinct positions within each family.")
        attributes = context or source
        node = SimpleNamespace(
            pk=identity,
            kind=kind,
            parent_id=parent,
            position=position,
            ring=attributes.ring,
            color=attributes.color,
        )
        for key in LANGUAGES:
            label = labels.get(key, getattr(source, key))
            validate_label(label)
            setattr(node, key, label)
        slots.add((parent, position))
        nodes[node.pk] = node

    for row in families:
        insert(*_group(row))
    for row in _distinct_memberships(memberships):
        insert(*_choice(row))
    root = build_snapshot(sorted(nodes.values(), key=lambda node: node.position))
    visible = list(named_nodes(root))
    if not visible or len(visible) != len(nodes):
        raise ValidationError("Supply a complete hierarchy without cycles.")
    if any(not item.get("children") for item in visible if item["kind"] == "category"):
        raise ValidationError("Each family needs at least one choice.")
    return root


def iter_leaf_eligibility(root, outer=True):
    """Yield leaf IDs and outer-ring eligibility in tree order."""
    for node in root["children"]:
        if node["kind"] == "leaf":
            yield node["id"], outer
        else:
            yield from iter_leaf_eligibility(node, outer and not node.get("ring"))


def iter_colored_leaves(root, inherited="white"):
    """Yield localized leaf records with the nearest available color."""
    color = root.get("color") or inherited
    for node in root["children"]:
        if node["kind"] == "leaf":
            yield {
                "id": node["id"],
                **available_labels(node),
                "color": node.get("color") or color,
            }
        else:
            yield from iter_colored_leaves(node, color)


def named_nodes(root):
    for child in root.get("children", []):
        yield child
        yield from named_nodes(child)


def project_root(root, translations):
    """Add missing languages without overwriting published names."""
    if not translations:
        return root
    result = deepcopy(root)
    for entry in translations:
        language = entry["language"]
        if language not in LANGUAGES:
            continue
        for node in named_nodes(result):
            node.setdefault(language, entry["labels"][node["id"]])
    return result


def source_id(data):
    encoded = json.dumps(data, sort_keys=True, ensure_ascii=False)
    return sha256(encoded.encode()).hexdigest()


def version_source(version):
    return source_id(
        {
            "id": version.pk,
            "revision": version.revision,
            "published": str(version.published),
            "root": version.root,
        }
    )


def apply_overrides(root, overrides):
    """Apply captions and pigments to a private copy."""
    if not isinstance(overrides, dict):
        raise ValidationError("Use node-specific display overrides.")
    result = deepcopy(root)
    remaining = set(overrides)
    for node in named_nodes(result):
        key = node["id"]
        if key not in remaining:
            continue
        remaining.remove(key)
        fields = overrides[key]
        if not isinstance(fields, dict) or set(fields) - {*LANGUAGES, "color"}:
            raise ValidationError("A display override cannot change membership.")
        for language, value in fields.items():
            if language == "color":
                if not isinstance(value, str) or (
                    value and not re.fullmatch(r"#[a-fA-F0-9]{6}", value)
                ):
                    raise ValidationError("Invalid wheel color.")
            else:
                validate_label(value)
        node.update(fields)
    if remaining:
        raise ValidationError("Unknown display override target.")
    return result
