"""Build and read wheel snapshots without database access."""

import json
from collections import defaultdict
from copy import deepcopy
from hashlib import sha256

from .types import LANGUAGES, available_labels, catalog_labels


def build_snapshot(nodes):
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
            result.append(item)
        return result

    return {"color": "white", "children": branch(None)}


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
