"""Build and read wheel snapshots without database access."""

from collections import defaultdict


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
                "en": node.en,
                "ua": node.ua,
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
    """Yield bilingual leaf records with the nearest available color."""
    color = root.get("color") or inherited
    for node in root["children"]:
        if node["kind"] == "leaf":
            yield {
                "id": node["id"],
                "en": node["en"],
                "ua": node["ua"],
                "color": node.get("color") or color,
            }
        else:
            yield from iter_colored_leaves(node, color)
