"""Catalog languages and the original v1 contract."""

LANGUAGES = {"en": "English", "ua": "Ukrainian", "cs": "Czech"}
V1_REQUIRED = ("en", "ua")
# Only the two frozen bilingual editions have these reviewed additions.
REVIEWED_SEEDS = {"cs"}


def catalog_labels(node):
    return {key: getattr(node, key) for key in LANGUAGES}


def available_labels(node):
    return {key: node[key] for key in LANGUAGES if key in node}
