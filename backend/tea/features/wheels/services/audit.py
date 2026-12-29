"""Read-only inventory of descriptors and their source contexts."""

import json
from collections import defaultdict
from itertools import combinations
from unicodedata import normalize

from django.core.exceptions import ValidationError

from ..models import (
    Composition,
    CompositionVersion,
    DescriptorDecision,
    Family,
    FamilyMembership,
    Head,
    MembershipArchive,
    Placement,
    SensoryDescriptor,
    Wheel,
    WheelTranslation,
    WheelVersion,
)
from ..snapshots import apply_overrides, project_root, source_id
from ..types import LANGUAGES

VERSION = 1


def normalized(label):
    return " ".join(normalize("NFC", label).casefold().split())


def encoded(data):
    """Use the same strings before and after round-tripping JSONB."""
    return json.loads(json.dumps(data, default=str, ensure_ascii=False))


def rows(model):
    return encoded(list(model.objects.order_by("pk").values()))


def labels(entry):
    return {lang: entry.get(lang) for lang in LANGUAGES}


def _record(entries, pk, **context):
    if pk not in entries:
        raise ValidationError("A source references an unknown descriptor.")
    entries[pk]["contexts"].append(context)


def _branch(placement, places, families):
    branch = []
    visited = set()
    while placement:
        if placement["id"] in visited:
            raise ValidationError("Invalid placement cycle in vocabulary.")
        visited.add(placement["id"])
        if placement["family_id"]:
            family = families[placement["family_id"]]
            branch.append(
                {
                    "id": family["id"],
                    "labels": labels(family) | placement["labels"],
                    "color": placement["color"],
                    "ring": placement["ring"],
                    "retired": placement["retired"] or family["retired"],
                    "position": placement["position"],
                }
            )
        placement = places.get(placement["parent_id"])
    return list(reversed(branch))


def _editable(entries, sources):
    places = {p["id"]: p for p in sources["placements"]}
    families = {f["id"]: f for f in sources["families"]}
    for link in sources["memberships"]:
        placement = places[link["placement_id"]]
        collection = placement["composition_id"]
        branch = _branch(placement, places, families)
        target = link["descriptor_id"]
        pk = link["source_descriptor_id"] or target
        if target != (entries[pk]["canonical_id"] or pk):
            raise ValidationError("A membership disagrees with its source identity.")
        hidden = (
            link["retired"]
            or entries[target]["retired"]
            or any(row["retired"] for row in branch)
        )
        _record(
            entries,
            pk,
            scope=f"collection:{collection}"
            if collection
            else f"draft:{placement['id']}",
            path=branch,
            ring=link["ring"]
            or next((p["ring"] for p in reversed(branch) if p["ring"]), ""),
            labels=entries[target]["labels"] | link["labels"],
            color=link["color"],
            position=link["position"],
            membership=link["id"],
            placement=placement["id"],
            active=bool(collection and not hidden),
            source=link,
        )


def _archived_labels(entry, versions):
    scopes = {f"publication:{pk}" for pk in versions}
    pinned = [row for row in entry["contexts"] if row["scope"] in scopes]
    if (
        not pinned
        or len(pinned) != len(scopes)
        or any(row["labels"] != pinned[0]["labels"] for row in pinned)
    ):
        raise ValidationError("Missing or ambiguous archive publication.")
    return pinned[0]["labels"]


def _archived(entries, archives):
    for archive in archives:
        data = archive["payload"]
        if data.get("schema") != 1 or source_id(data) != archive["digest"]:
            raise ValidationError("Unrecognized or changed vocabulary archive.")
        for family in data["families"]:
            for member in family["members"]:
                pk = member["descriptor_id"]
                _record(
                    entries,
                    pk,
                    scope=f"archive:{archive['key']}",
                    path=[{k: v for k, v in family.items() if k != "members"}],
                    labels=_archived_labels(entries[pk], data["versions"]),
                    ring=member["ring"] or family["ring"],
                    source=member,
                )


def _frozen(entries, root, scope, path=(), ring=""):
    for position, item in enumerate(root.get("children", [])):
        context = dict(
            labels=labels(item),
            position=position,
            color=item.get("color"),
            ring=item.get("ring", ring),
        )
        if item["kind"] == "leaf":
            _record(entries, item["id"], scope=scope, path=list(path), **context)
        else:
            branch = (*path, context | {"id": item["id"]})
            _frozen(entries, item, scope, branch, context["ring"])


def _published(entries):
    revisions = {}
    publications = {}
    editions = {}
    translations = defaultdict(list)
    for row in rows(WheelTranslation):
        translations[row["version_id"]].append(row)
    for revision in CompositionVersion.objects.order_by("pk").iterator():
        scope = f"revision:{revision.pk}"
        revisions[revision.pk] = revision.root
        publications[scope] = source_id([revision.composition_id, revision.root])
        _frozen(entries, revision.root, scope)
    versions = WheelVersion.objects.order_by("pk").values().iterator(chunk_size=32)
    for version in versions:
        pk = version["id"]
        scope = f"publication:{pk}"
        root = version["legacy_root"]
        if version["shared_id"]:
            root = revisions[version["shared_id"]]
            if version["overrides"] != {}:
                root = apply_overrides(root, version["overrides"])
        supplements = translations[pk]
        publications[scope] = source_id(encoded([version, supplements]))
        editions[scope] = {
            "edition": {
                key: value
                for key, value in version["edition"].items()
                if key in {"style", "key", "name", "composition", "artwork_version"}
            },
            "revision": version["revision"],
            "shared_id": version["shared_id"],
            "translations": [
                {"language": row["language"], "source": row["source"]}
                for row in supplements
            ],
        }
        _frozen(entries, project_root(root, supplements), scope)
    return publications, editions


def context_digest(entry):
    """Track evidence independently of subsequent tasting activity."""
    return source_id(
        {k: v for k, v in entry.items() if k not in ("uses", "context_digest")}
    )


def _context(entries, pins):
    for version, identity, uses in pins:
        scope = f"publication:{version}"
        seen = sum(row["scope"] == scope for row in entries[identity]["contexts"])
        if seen != 1:
            raise ValidationError("Stored observation references a broken pin.")
        entries[identity]["uses"] += uses
    for entry in entries.values():
        entry["context_digest"] = context_digest(entry)


def _summary(entries):
    active = defaultdict(set)
    historical = set()
    editable = set()
    aliases = 0
    for pk, entry in entries.items():
        aliases += bool(entry["canonical_id"])
        for row in entry["contexts"]:
            kind, scope = row["scope"].split(":", 1)
            if row.get("active"):
                active[scope].add(pk)
            if "membership" in row:
                editable.add(pk)
            if kind in {"publication", "revision", "archive"}:
                historical.add(pk)
    present = set().union(*active.values())
    return {
        "physical": len(entries),
        "canonical": len(entries) - aliases,
        "aliases": aliases,
        "active": len(present),
        "active_canonical": len({entries[pk]["canonical_id"] or pk for pk in present}),
        "shared": len(active["TeaWheel"] & active["TeaRoom"]),
        "collections": {key: len(ids) for key, ids in sorted(active.items())},
        "historical_only": len(historical - editable),
        "unplaced": len(entries.keys() - editable - historical),
        "retired": sum(row["retired"] for row in entries.values()),
    }


def subjects(entries, ids):
    return [
        {key: entries[pk][key] for key in ("id", "key", "context_digest")}
        for pk in sorted(ids)
    ]


def group_ids(entries, roots):
    return {pk for pk, row in entries.items() if (row["canonical_id"] or pk) in roots}


def _index(entries):
    names = defaultdict(set)
    lookup = {}
    for pk, row in entries.items():
        target = row["canonical_id"] or pk
        lookup[pk] = lookup[row["key"]] = target
        for context in [row, *row["contexts"]]:
            for language, value in context["labels"].items():
                if value and (label := normalized(value)):
                    names[language, label].add(target)
    return names, lookup


def _pairs(entries, nominations, decisions):
    names, lookup = _index(entries)
    pairs = defaultdict(list)
    for (language, value), ids in sorted(names.items()):
        for pair in combinations(sorted(ids), 2):
            pairs[pair].append({"language": language, "normalized": value})
    for left, right in nominations:
        if left not in lookup or right not in lookup or lookup[left] == lookup[right]:
            raise ValidationError("Nominate two different known meanings.")
        pairs.setdefault(tuple(sorted([lookup[left], lookup[right]])), [])
    for decision in decisions:
        # A reviewed synonym may never have had a matching label.
        if not decision["superseded"]:
            group = {lookup[pk] for pk in decision["changes"]["ids"]}
            for pair in combinations(sorted(group), 2):
                pairs.setdefault(pair, [])
    return pairs


def conflicts(entries, subjects, pair_counts):
    scopes = set()
    reasons = set()
    for subject in subjects:
        for location in entries[subject["id"]]["contexts"]:
            scope = location["scope"]
            if scope in scopes:
                reasons.add(scope)
            scopes.add(scope)
    for pair in combinations(sorted(item["id"] for item in subjects), 2):
        if count := pair_counts.get(pair):
            noun = "tasting" if count == 1 else "tastings"
            reasons.add(f"co-occurrence in {count} saved {noun}")
    return sorted(reasons)


def _prior(decisions, entries):
    # Undoing a merge also restores any distinction that it replaced.
    compensated = {
        d["evidence"]["supersedes"][0]
        for d in decisions
        if d["outcome"] == "compensate"
    }
    superseded = {
        pk
        for d in decisions
        if d["id"] not in compensated
        for pk in d["evidence"]["supersedes"]
    }
    for record in decisions:
        record["stale"] = any(
            entries[sub["id"]]["context_digest"] != sub["context_digest"]
            for sub in record["changes"]["after"]
        )
        record["superseded"] = record["id"] in superseded


def _candidates(entries, decisions, nominations, pair_counts):
    for ids, matches in sorted(_pairs(entries, nominations, decisions).items()):
        group = group_ids(entries, ids)
        reviewed = subjects(entries, group)
        earlier = [
            d["id"]
            for d in decisions
            if group == set(d["changes"]["ids"])
            and not d["superseded"]
            and not d["stale"]
        ]
        yield {
            "ids": list(ids),
            "subjects": reviewed,
            "matches": matches,
            "decisions": earlier,
            "conflicts": conflicts(entries, reviewed, pair_counts),
        }


def descriptor_inventory(read_usage, *, nominations=()):
    """Fingerprint exact sources. Nominations only affect the report."""
    sources = {
        "head": rows(Head),
        "families": rows(Family),
        "placements": rows(Placement),
        "memberships": rows(FamilyMembership),
        "archives": rows(MembershipArchive),
        "collections": rows(Composition),
        "wheels": rows(Wheel),
    }
    entries = {
        row["id"]: row | {"labels": labels(row), "contexts": [], "uses": 0}
        for row in rows(SensoryDescriptor)
    }
    _editable(entries, sources)
    publications, editions = _published(entries)
    _archived(entries, sources["archives"])
    pins, pair_counts = read_usage()
    _context(entries, pins)
    decisions = rows(DescriptorDecision)
    digest = source_id(
        [
            VERSION,
            sources,
            publications,
            entries,
            decisions,
            pins,
            sorted(pair_counts.items()),
        ]
    )
    _prior(decisions, entries)
    candidates = list(_candidates(entries, decisions, nominations, pair_counts))
    resolved = {d["id"] for d in decisions if d["outcome"] == "distinct"}
    unresolved = sum(not resolved.intersection(c["decisions"]) for c in candidates)
    return {
        "version": VERSION,
        "source_digest": digest,
        "summary": _summary(entries) | {"unresolved": unresolved},
        "descriptors": entries,
        "publications": publications,
        "editions": editions,
        "decisions": decisions,
        "candidates": candidates,
    }
