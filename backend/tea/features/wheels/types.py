"""Catalog languages and the original v1 contract."""

LANGUAGES = {"en": "English", "ua": "Ukrainian", "cs": "Czech"}
V1_REQUIRED = ("en", "ua")
# Only the two frozen bilingual editions have these reviewed additions.
REVIEWED_SEEDS = {"cs"}


FREE_STYLES = ("minimalist", "classic", "lotus", "shino")
PREMIUM_STYLES = ("brush", "ripple", "folds")


def room_edition():
    return {"key": "room", "name": "T room", "style": "classic", "artwork_version": 1}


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
