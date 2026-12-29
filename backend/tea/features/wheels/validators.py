from unicodedata import normalize

from django.core.exceptions import ValidationError

from .types import (
    ASSIGNMENTS,
    CITRUS,
    CITRUS_REVISION,
    CLOUDY,
    LANGUAGES,
    available_labels,
    edition_metadata,
    shared_edition,
    supported_assignment,
)


def supports_artwork(edition, revision):
    version = edition.get("artwork_version")
    if type(version) is not int or type(revision) is not int:
        return False
    key, style = edition.get("key"), edition.get("style")
    if key == style == "lotus" and version == 2:
        return revision == 6
    if CLOUDY in (key, style):
        return key == style == CLOUDY and version == 1 and revision == 4
    if CITRUS in (key, style):
        return key == style == CITRUS and version == 1 and revision == CITRUS_REVISION
    if version == 1:
        return revision in (1, 2)
    return (
        version == 2
        and revision == 3
        and edition.get("key") == "minimal"
        and edition.get("style") == "minimalist"
    )


def publication_revision(wheel):
    if wheel.style == "lotus" and wheel.artwork_version == 2:
        return 6
    if wheel.key == CLOUDY:
        return 4
    if wheel.key == CITRUS:
        return CITRUS_REVISION
    if wheel.artwork_version == 2:
        return 3
    if wheel.current_id and wheel.current.revision == 1:
        return 1
    return 2


def validate_artwork_version(wheel):
    if wheel.key.startswith("wheel-") or (
        wheel.current_id and getattr(wheel.current, "shared_id", None)
    ):
        spec = ASSIGNMENTS.get((wheel.style, wheel.composition_id))
        if not spec or not supported_assignment(shared_edition(wheel), spec[0]):
            raise ValidationError("Unsupported artwork version, access or collection.")
        return
    if wheel.key == CLOUDY and wheel.premium:
        raise ValidationError("Cloudy Mountains requires a free wheel.")
    if wheel.key == CITRUS and wheel.premium:
        raise ValidationError("Citrus requires a free wheel.")
    if not supports_artwork(edition_metadata(wheel), publication_revision(wheel)):
        raise ValidationError({"artwork_version": "Unsupported artwork version."})


def validate_grouped_wheel(root):
    """Every aroma needs a family and a subgroup."""
    for family in root["children"]:
        if family.get("ring") or not family.get("children"):
            raise ValidationError("Supply outer families with subgroups.")
        for group in family["children"]:
            if group.get("ring") or not group.get("children"):
                raise ValidationError("Supply outer subgroups with aromas.")
            if any(
                note["kind"] != "leaf" or note.get("ring") for note in group["children"]
            ):
                raise ValidationError("Use only outer aromas inside subgroups.")


def validate_label(value):
    if (
        not isinstance(value, str)
        or not 1 <= len(value) <= 100
        or normalize("NFC", value.strip()) != value
        or not value.isprintable()
    ):
        raise ValidationError("Supply a normalized label of 1–100 characters.")


def validate_approval(name, expected, proposed):
    """Compare ordered entries before building a dictionary."""
    if not isinstance(proposed, dict) or set(proposed) != set(expected):
        raise ValueError(f"{name}: invalid review fields")
    for key in expected.keys() - {"entries", "reviewer", "decision", "approved"}:
        if expected[key] != proposed[key] or type(expected[key]) is not type(
            proposed[key]
        ):
            raise ValueError(f"{name}: stale {key}")
    if proposed["approved"] is not True:
        raise ValueError(f"{name}: unapproved")
    for field in ("reviewer", "decision"):
        value = proposed[field]
        if not isinstance(value, str) or not value.strip() or value != value.strip():
            raise ValueError(f"{name}: missing {field}")
    if (
        expected["approved"]
        and name != "catalog"
        and any(proposed[key] != expected[key] for key in ("reviewer", "decision"))
    ):
        raise ValueError(f"{name}: conflicting review")
    if len(proposed["reviewer"]) > 150:
        raise ValueError(f"{name}: invalid reviewer")


def reviewed_labels(name, expected, proposed):
    validate_approval(name, expected, proposed)
    entries = proposed["entries"]
    if not isinstance(entries, list) or len(entries) != len(expected["entries"]):
        raise ValueError(f"{name}: missing or extra entries")
    labels = {}
    for original, row in zip(expected["entries"], entries, strict=True):
        key = original["id"]
        if not isinstance(row, dict) or key in labels or set(row) != set(original):
            raise ValueError(f"{name}: stale or duplicate entry at {key}")
        values = available_labels(row)
        if row != original | values:
            raise ValueError(f"{name}: stale entry at {key}")
        for language in LANGUAGES:
            value = values[language]
            try:
                validate_label(value)
            except ValidationError as error:
                raise ValueError(
                    f"{name}: invalid {language} label at {key}"
                ) from error
            if original[language] and value != original[language]:
                raise ValueError(f"{name}: conflicting {language} label at {key}")
        labels[key] = values
    return labels


def validate_review(expected, proposed):
    if not isinstance(proposed, dict) or set(proposed) != set(expected):
        raise ValueError("Invalid manifest")
    if proposed["head"] != expected["head"] or not isinstance(
        proposed["versions"], list
    ):
        raise ValueError("Stale head or invalid versions")
    current = reviewed_labels("catalog", expected["catalog"], proposed["catalog"])
    if len(proposed["versions"]) != len(expected["versions"]):
        raise ValueError("Missing or extra version")
    versions = {}
    for original, batch in zip(expected["versions"], proposed["versions"], strict=True):
        key = original["id"]
        labels = reviewed_labels(f"version {key}", original, batch)
        if (
            batch["reviewer"].startswith("seed/")
            and original["reviewer"] != batch["reviewer"]
        ):
            raise ValueError(f"Version {key} needs individual review")
        versions[key] = labels
    if not versions or any(
        current.get(k) != v for k, v in versions[expected["head"]].items()
    ):
        raise ValueError("Current labels disagree with the published head")
    return current, versions
