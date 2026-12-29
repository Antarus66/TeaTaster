"""Read-only, page-local drawing inputs for saved tasting profiles."""


def drawing(root):
    """Emit category spans in pre-order over all original leaf slots."""
    slots = []
    bands = []

    def visit(branch, depth):
        for node in branch["children"]:
            if node["kind"] == "leaf":
                slots.append(node)
                continue
            band = {
                **node,
                "start": len(slots),
                "depth": depth,
            }
            del band["children"]
            bands.append(band)
            visit(node, depth + 1)
            band["end"] = len(slots)

    visit(root, 0)
    if not slots:
        return None
    return {"color": root.get("color", "white"), "slots": slots, "bands": bands}


def profile_face(version, root):
    return {
        "publication_id": version.pk,
        "revision": version.revision,
        "edition": version.display_edition,
        "drawing": drawing(root),
    }
