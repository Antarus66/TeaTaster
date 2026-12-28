"""Catalog languages and the original v1 contract."""

LANGUAGES = {"en": "English", "ua": "Ukrainian", "cs": "Czech"}
V1_REQUIRED = ("en", "ua")
# Only the two frozen bilingual editions have these reviewed additions.
REVIEWED_SEEDS = {"cs"}


CLOUDY = "cloudy-mountains"
CITRUS = "citrus"
CITRUS_REVISION = 5
FREE_STYLES = ("minimalist", "classic", "lotus", "shino", CLOUDY, CITRUS)
PREMIUM_STYLES = ("brush", "ripple", "folds")


GLAZED_CUP = "Glazed Cup"


def room_edition():
    return {"key": "room", "name": "Tea Room", "style": "classic", "artwork_version": 1}


def display_edition(edition):
    """Update stock names on read without rewriting frozen editions."""
    if edition.get("key") == "room" and edition.get("name") == "T room":
        return {**edition, "name": room_edition()["name"]}
    if edition.get("key") == "minimal" and edition.get("name") == "Minimalist":
        return {**edition, "name": GLAZED_CUP}
    return edition


def edition_metadata(wheel):
    return {
        "key": wheel.key,
        "name": wheel.name,
        "style": wheel.style,
        "artwork_version": wheel.artwork_version,
    }


def catalog_labels(node):
    return {key: getattr(node, key) for key in LANGUAGES}


def available_labels(node):
    return {key: node[key] for key in LANGUAGES if key in node}
