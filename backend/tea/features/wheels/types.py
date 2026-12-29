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
    if "composition" in edition:
        return edition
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


# Wire revision, artwork version and access tier.
ILLUSTRATED = {
    "brush": ("ink-currents", "Ink currents", 7),
    "ripple": ("ripple-pools", "Ripple pools", 8),
    "folds": ("mountain-fan", "Mountain fan", 9),
}

ASSIGNMENTS = {
    **{
        (style, "TeaWheel"): (revision, 1, True)
        for style, (_, _, revision) in ILLUSTRATED.items()
    },
    ("brush", "TeaRoom"): (10, 1, True),
    ("ripple", "TeaRoom"): (11, 1, True),
    ("folds", "TeaRoom"): (12, 1, True),
    ("lotus", "TeaRoom"): (13, 1, True),
    ("classic", "TeaRoom"): (2, 1, False),
    ("minimalist", "TeaWheel"): (3, 2, True),
    (CLOUDY, "TeaWheel"): (4, 1, False),
    (CITRUS, "TeaWheel"): (5, 1, False),
    ("lotus", "TeaWheel"): (6, 2, True),
    ("shino", "TeaWheel"): (14, 1, False),
}


def shared_edition(wheel):
    return edition_metadata(wheel) | {
        "composition": wheel.composition_id,
        "premium": wheel.premium,
    }


def supported_assignment(edition, revision):
    if (
        not isinstance(edition.get("name"), str)
        or not edition["name"].strip()
        or not isinstance(edition.get("style"), str)
        or not isinstance(edition.get("composition"), str)
        or type(edition.get("artwork_version")) is not int
    ):
        return False
    spec = ASSIGNMENTS.get((edition.get("style"), edition.get("composition")))
    return bool(
        spec
        and spec[0] == revision
        and spec[1] == edition.get("artwork_version")
        and spec[2] is edition.get("premium")
    )
