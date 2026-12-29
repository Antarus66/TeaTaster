"""Version-pinned translations and public catalog review inventory."""

import json
from copy import deepcopy
from pathlib import Path

from django.apps import apps
from django.conf import settings
from django.contrib.postgres.expressions import ArraySubquery
from django.db.models import Case, OuterRef, When
from django.db.models.functions import JSONObject

from .models import (
    CatalogNode,
    Composition,
    Head,
    Wheel,
    WheelTranslation,
    WheelVersion,
)
from .snapshots import build_snapshot, named_nodes, source_id, version_source
from .types import (
    ASSIGNMENTS,
    CITRUS,
    CLOUDY,
    ILLUSTRATED,
    LANGUAGES,
    PREMIUM_STYLES,
    REVIEWED_SEEDS,
    V1_REQUIRED,
    catalog_labels,
)

# Hash of each frozen tree with local UUIDs replaced by exact seed
# keys. Includes both languages, kinds, ring, colors and child order.
EDITIONS = {
    1: "a163e470b7cf454bc854917f900688b73130b929f7e785916d67ad0f69860373",
    2: "185af3d593c1ba01a396100d89cf0086f4d70eb8c86b23ba3803d34be3b0e8ad",
}


def translation_rows(version_field):
    """Load version labels in the wheel or tasting query."""
    rows = WheelTranslation.objects.filter(
        version_id=OuterRef(version_field), language__in=LANGUAGES
    ).values(data=JSONObject(language="language", labels="labels"))
    return ArraySubquery(rows)


def published_wheels():
    return WheelVersion.objects.select_related("shared", "issuer").annotate(
        loaded_translations=translation_rows("pk")
    )


def eligible_editions():
    """Expose the published descriptors only, never pending edits."""
    rows = (
        Wheel.objects.filter(current__isnull=False)
        .exclude(key__in=settings.EXCLUDED_WHEEL_KEYS)
        .select_related("current__shared", "current__issuer")
        .only(
            "pk",
            "current__edition",
            "current__premium",
            "current__revision",
            "current__shared__composition",
            "current__issuer__key",
        )
        # Upgrades may create these wheels in a different order.
        .order_by(
            Case(
                When(key=CLOUDY, then=1),
                When(key=CITRUS, then=2),
                When(key__in=[key for key, _, _ in ILLUSTRATED.values()], then=3),
                default=0,
            ),
            "pk",
        )
    )
    return {
        row.pk: row.current
        for row in sorted(
            rows, key=lambda row: row.current.edition.get("key") != "shino"
        )
        if (row.current.selectable or row.current.premium_option)
        and not restricted_style(row.current.edition.get("style"))
        and (not row.current.shared_id or row.current.issuer_id == row.pk)
    }


def offered_editions(hidden=(), *, free_only=False):
    """Keep fallback and seed selection independent of the picker."""
    return {
        pk: dict(version.display_edition, id=version.pk)
        for pk, version in eligible_editions().items()
        if pk not in hidden and (not free_only or version.selectable)
    }


def section_of(version):
    return "premium" if version.premium else "free"


def section_ids(preferences, section, editions):
    """Retain disabled rows, drop obsolete IDs and append new offers."""
    available = [
        str(pk) for pk, version in editions.items() if section_of(version) == section
    ]
    if section == "premium" and not any(
        version.shared_id for version in editions.values()
    ):
        available.extend(PREMIUM_STYLES)
    saved = [key for key in preferences.get(section, []) if key in available]
    return list(dict.fromkeys(saved + available))


def picker_options(head):
    editions = eligible_editions()
    free = section_ids(head.picker_order, "free", editions)
    premium = section_ids(head.picker_order, "premium", editions)
    # Preserve the API's historical interleaving of edition slots.
    hidden = {str(k) for k in head.hidden_choices}

    def ordered(section, keys):
        # A custom order fills its section's original slots with visible
        # offers. Uncustomized groups retain the historical API order.
        omitted = hidden if section in head.picker_order else set()
        return iter(k for k in keys if k not in PREMIUM_STYLES and k not in omitted)

    queues = {"free": ordered("free", free), "premium": ordered("premium", premium)}
    ids = [
        int(pk) for v in editions.values() if (pk := next(queues[section_of(v)], None))
    ]
    options = {
        pk: dict(editions[pk].display_edition, id=editions[pk].pk)
        for pk in ids
        if pk not in head.hidden_choices
    }
    previews = [
        key
        for key in premium
        if key in PREMIUM_STYLES and key not in head.hidden_choices
    ]
    keys = {str(pk): option["key"] for pk, option in options.items()}
    keys.update({key: key for key in previews})
    return options, previews, [keys[key] for key in premium if key in keys]


def management_rows(head):
    editions = eligible_editions()
    rows = []
    for section in ("free", "premium"):
        for key in section_ids(head.picker_order, section, editions):
            if key in PREMIUM_STYLES:
                rows.append(
                    {
                        "id": key,
                        "style": key,
                        "enabled": key not in head.hidden_choices,
                        "primary": False,
                    }
                )
            else:
                pk = int(key)
                option = editions[pk].display_edition
                rows.append(
                    {
                        "id": key,
                        "name": option["name"],
                        "style": option["style"],
                        "key": option["key"],
                        "artwork_version": option["artwork_version"],
                        "publication": editions[pk].pk,
                        "composition": option.get("composition"),
                        "premium": editions[pk].premium,
                        "enabled": pk not in head.hidden_choices,
                        "primary": head.default_wheel_id == pk,
                    }
                )
    return rows


def read_migration_fixture(name):
    """Read the frozen inputs used by the pre-0032 migration chain."""
    directory = Path(apps.get_app_config("tea").path) / "migrations" / "fixtures"
    return json.loads((directory / f"{name}.json").read_text(encoding="utf-8"))


def read_seed(name):
    directory = Path(apps.get_app_config("tea").path) / "seed"
    return json.loads((directory / f"{name}.json").read_text(encoding="utf-8"))


def seed_labels(language):
    data = read_seed(language)
    return data.get("aromas", data)


def standard_labels(version, catalog, seed):
    root = deepcopy(version.root)
    labels = {}
    for node in named_nodes(root):
        key = catalog.get(node["id"], {}).get("seed")
        if key not in seed or node["id"] in labels:
            return {}
        labels[node["id"]] = seed[key]
        node["id"] = key
    return labels if source_id(root) == EDITIONS.get(version.revision) else {}


def version_entries(root, labels, path=(), ring="aroma"):
    for node in root.get("children", []):
        branch = (*path, node["id"])
        band = node.get("ring", ring)
        yield {
            "id": node["id"],
            "kind": node["kind"],
            "path": list(branch),
            "ring": band,
            **{
                key: node.get(key, labels.get(key, {}).get(node["id"], ""))
                for key in LANGUAGES
            },
        }
        yield from version_entries(node, labels, branch, band)


def catalog_entries():
    rows = {}
    for node in CatalogNode.objects.order_by("position", "pk"):
        rows[str(node.pk)] = {
            "id": str(node.pk),
            "seed": node.seed,
            "kind": node.kind,
            "parent": str(node.parent_id) if node.parent_id else None,
            "position": node.position,
            "retired": node.retired,
            "ring": node.ring,
            **{key: value or "" for key, value in catalog_labels(node).items()},
        }
    for item in rows.values():
        path = [item["id"]]
        parent = item["parent"]
        while parent:
            path.append(parent)
            item["ring"] = item["ring"] or rows[parent]["ring"]
            parent = rows[parent]["parent"]
        item["ring"] = item["ring"] or "aroma"
        item["path"] = path[::-1]
    return rows


def review_batch(entries, source, reviewer="", decision=""):
    return {
        "source": source,
        "approved": bool(reviewer),
        "reviewer": reviewer,
        "decision": decision,
        "entries": list(entries),
    }


def verified_head():
    head = Head.objects.get(pk=1).current
    if not head:
        raise ValueError("Missing published head")
    visible = CatalogNode.objects.filter(retired=False, standalone=False).order_by(
        "position", "id"
    )
    # Older heads may deliberately include an empty editor branch.
    legacy_empty = any(
        node["kind"] == "category" and not node["children"]
        for node in named_nodes(head.root)
    )
    current = build_snapshot(visible, omit_empty=not legacy_empty)
    for before, after in zip(
        named_nodes(head.root), named_nodes(current), strict=False
    ):
        for key in LANGUAGES:
            if key not in before:
                # The publication predates this catalog field.
                after.pop(key)
            elif after[key] is None:
                # A rollback can drop a field kept in the snapshot.
                after[key] = before[key]
    if current != head.root:
        raise ValueError("Current catalog disagrees with the published head")
    return head.pk


def version_review(version, catalog, stored_only):
    source = version_source(version)
    nodes = list(named_nodes(version.root))
    ids = {node["id"] for node in nodes}
    labels = {}
    reviewer = decision = ""
    for mapping in version.translations.all():
        if mapping.source != source:
            raise ValueError(f"Stale mapping on version {version.pk}")
        if set(mapping.labels) != ids or any(mapping.language in n for n in nodes):
            raise ValueError(f"Invalid mapping on version {version.pk}")
        labels[mapping.language] = mapping.labels
        reviewer, decision = mapping.reviewer, mapping.decision

    missing = [
        key
        for key in LANGUAGES
        if key not in labels and any(key not in n for n in nodes)
    ]
    if not missing and not labels:
        reviewer, decision = "catalog", "Published labels"
    for language in missing:
        if stored_only or language not in REVIEWED_SEEDS:
            continue
        verified = standard_labels(version, catalog, seed_labels(language))
        if verified:
            labels[language] = verified
            reviewer, decision = f"seed/{language}.json", "Standard edition"
    entries = list(version_entries(version.root, labels))
    if any(not entry[key] for entry in entries for key in LANGUAGES):
        reviewer = decision = ""
    batch = review_batch(entries, source, reviewer, decision)
    return dict(
        batch,
        id=version.pk,
        revision=version.revision,
        published=str(version.published),
    )


def export_review(*, stored_only=False):
    head = verified_head()
    catalog = catalog_entries()
    # Keep the same fingerprint after filling missing names.
    additions = LANGUAGES.keys() - set(V1_REQUIRED)
    source = source_id(
        [
            {key: value for key, value in row.items() if key not in additions}
            for row in catalog.values()
        ]
    )
    versions = []
    for version in (
        WheelVersion.objects.select_related("shared")
        .prefetch_related("translations")
        .order_by("pk")
    ):
        batch = version_review(version, catalog, stored_only)
        if version.pk == head and not stored_only:
            for entry in batch["entries"]:
                row = catalog[entry["id"]]
                for key in LANGUAGES:
                    if not row[key]:
                        row[key] = entry[key]
        versions.append(batch)
    current = list(catalog.values())
    ready = all(row[key] for row in current for key in LANGUAGES)
    return {
        "head": head,
        "versions": versions,
        "catalog": review_batch(
            current,
            source,
            "catalog" if ready else "",
            "Current entries" if ready else "",
        ),
    }


def restricted_style(style):
    return style == "classic" and "room" in settings.EXCLUDED_WHEEL_KEYS


DESIGN_NAMES = {
    "classic": "Tea Room",
    "lotus": "Lotus folio",
    "shino": "Shino",
    "minimalist": "Glazed Cup",
    CITRUS: "Citrus",
    CLOUDY: "Cloudy Mountains",
    **{style: name for style, (_, name, _) in ILLUSTRATED.items()},
}


def design_catalog():
    return [
        dict(
            name=name,
            style=style,
            premium=next(
                spec[2] for (key, _), spec in ASSIGNMENTS.items() if key == style
            ),
            collections=[collection for key, collection in ASSIGNMENTS if key == style],
        )
        for style, name in sorted(
            DESIGN_NAMES.items(), key=lambda item: item[1].casefold()
        )
        if not restricted_style(style)
    ]


def catalog_version():
    pairs = [[*key, *value] for key, value in ASSIGNMENTS.items()]
    return source_id([design_catalog(), pairs])


def manager_data(rows):
    return {
        "rows": [row for row in rows if row.get("composition")],
        "designs": design_catalog(),
        "catalog": catalog_version(),
        "collections": dict(Composition.objects.values_list("pk", "current_id")),
    }
