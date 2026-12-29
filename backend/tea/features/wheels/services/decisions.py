"""Reviewed vocabulary changes for editable collections."""

from uuid import UUID

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Q

from ..models import (
    CatalogNode,
    Composition,
    DescriptorDecision,
    Family,
    FamilyMembership,
    Head,
    Placement,
    SensoryDescriptor,
    Wheel,
)
from ..snapshots import source_id
from ..types import catalog_labels
from .audit import (
    VERSION,
    conflicts,
    context_digest,
    descriptor_inventory,
    group_ids,
    subjects,
)


def resolve_descriptor(*, key=None, identity=None):
    """Resolve exact keys for editable assignments."""
    if not key and not identity:
        raise ValidationError("Provide a descriptor key or identity.")
    entries = SensoryDescriptor.objects.select_related("canonical")
    if key is not None:
        candidates = list(entries.filter(Q(key=key) | Q(seed=key))[:2])
        if len(candidates) > 1:
            raise ValidationError("Ambiguous descriptor key.")
        found = candidates[0] if candidates else None
        if identity is not None and (not found or str(found.pk) != str(identity)):
            raise ValidationError("Conflicting descriptor key and identity.")
    else:
        found = entries.filter(pk=identity).first()
    if not found:
        return None
    return found.resolved()


def _signature(standalone, parent_id, descriptor_type, labels):
    return {
        "standalone": standalone,
        "parent_id": str(parent_id) if parent_id else None,
        "descriptor_type": descriptor_type,
        "labels": labels,
    }


def _binding(source, entry):
    return _signature(
        source.standalone,
        source.parent_id,
        entry["descriptor_type"],
        catalog_labels(source),
    )


def guard_unkeyed_creation(*, standalone, parent_id, descriptor_type, labels):
    """Only block reviewed identities in the same context."""
    signature = _signature(standalone, parent_id, descriptor_type, labels)
    reservations = DescriptorDecision.objects.filter(
        evidence__bindings__contains=[signature]
    )
    if not reservations.exists():
        return
    inventory = descriptor_inventory(lambda: ([], {}))
    for decision in inventory["decisions"]:
        if decision["stale"] or decision["superseded"]:
            continue
        if signature in decision["evidence"]["bindings"]:
            raise ValidationError("Reuse the reviewed descriptor.")


def _require(condition, explanation):
    if not condition:
        raise ValidationError(explanation)


def _check_keys(record, keys):
    _require(
        isinstance(record, dict) and set(record) == set(keys),
        "Missing or unexpected review fields.",
    )


def _uuid(value):
    try:
        valid = isinstance(value, str) and str(UUID(value)) == value
    except ValueError:
        valid = False
    _require(valid, "Use a canonical UUID for each reviewed identity.")


def _id_list(values):
    _require(isinstance(values, list), "Expected a list of IDs.")
    for value in values:
        _uuid(value)
    _require(len(values) == len(set(values)), "Duplicate review identity.")


def _string(value, limit):
    _require(
        isinstance(value, str)
        and value.strip()
        and value == value.strip()
        and len(value) <= limit,
        "Supply complete review evidence.",
    )


def _validate_decision(item):
    _check_keys(
        item,
        (
            "id",
            "subjects",
            "outcome",
            "approved",
            "survivor",
            "reviewer",
            "rationale",
            "evidence",
            "supersedes",
            "reserve",
        ),
    )
    _uuid(item["id"])
    _require(item["approved"] is True, "Explicit approval required.")
    _require(
        item["outcome"] in ("merge", "distinct", "defer", "compensate"),
        "Unknown decision outcome.",
    )
    _string(item["reviewer"], 150)
    for field in ("rationale", "evidence"):
        _string(item[field], 4096)
    _id_list(item["supersedes"])
    _id_list(item["reserve"])
    entries = item["subjects"]
    _require(
        isinstance(entries, list) and len(entries) >= 2,
        "Provide a complete group of subjects.",
    )
    for subject in entries:
        _check_keys(subject, ("id", "key", "context_digest"))
    _id_list([row["id"] for row in entries])
    if item["outcome"] == "merge":
        _uuid(item["survivor"])
    else:
        _require(item["survivor"] is None, "Unexpected survivor.")


def _validate(manifest):
    _check_keys(manifest, ("version", "batch_id", "source_digest", "decisions"))
    _require(
        type(manifest["version"]) is int and manifest["version"] == VERSION,
        "Unrecognized review format.",
    )
    _uuid(manifest["batch_id"])
    _string(manifest["source_digest"], 64)
    decisions = manifest["decisions"]
    _require(isinstance(decisions, list) and decisions, "Empty decision batch.")
    covered = set()
    for item in decisions:
        _validate_decision(item)
        ids = {row["id"] for row in item["subjects"]}
        _require(ids.isdisjoint(covered), "Overlapping decision groups.")
        covered.update(ids)
    _id_list([item["id"] for item in decisions])


def _lock_catalog():
    if not Head.objects.select_for_update().filter(pk=1).first():
        raise ValidationError("Initialize the wheel catalog before applying reviews.")
    for model in (
        Composition,
        Wheel,
        Placement,
        FamilyMembership,
        Family,
        SensoryDescriptor,
    ):
        list(
            model.objects.select_for_update()
            .order_by("pk")
            .values_list("pk", flat=True)
        )


def _replayed(manifest, digest):
    ids = {decision["id"] for decision in manifest["decisions"]}
    previous = list(
        DescriptorDecision.objects.filter(
            Q(batch_id=manifest["batch_id"]) | Q(pk__in=ids)
        )
    )
    if not previous:
        return None
    _require(
        {str(row.pk) for row in previous} == ids
        and all(
            row.payload_digest == digest and str(row.batch_id) == manifest["batch_id"]
            for row in previous
        ),
        "Mixed, incomplete or conflicting prior batch.",
    )
    results = {str(d.pk): d.changes for d in previous}
    return {
        "replayed": True,
        "batch_id": manifest["batch_id"],
        "changes": [results[item["id"]] for item in manifest["decisions"]],
    }


def _groups(entries, item):
    ids = sorted(row["id"] for row in item["subjects"])
    _require(set(ids) <= entries.keys(), "Unknown descriptor.")
    _require(
        subjects(entries, ids) == sorted(item["subjects"], key=lambda x: x["id"]),
        "Stale subject identity or context.",
    )
    roots = {entries[pk]["canonical_id"] or pk for pk in ids}
    expected = group_ids(entries, roots)
    _require(set(ids) == expected, "Review the complete alias set.")
    _require(set(item["reserve"]) <= set(ids), "Unknown reservation.")
    return ids, roots


def _prior_decisions(report, item, ids):
    previous = [
        row
        for row in report["decisions"]
        if not row["superseded"] and set(row["changes"]["ids"]) <= set(ids)
    ]
    if item["outcome"] == "compensate":
        active = [d for d in previous if d["id"] in item["supersedes"]]
        _require(
            len(active) == len(item["supersedes"]) == 1
            and active[0]["outcome"] == "merge"
            and not active[0]["stale"]
            and sorted(active[0]["changes"]["ids"]) == ids,
            "A correction requires the exact unchanged prior merge.",
        )
        _require(
            not any(
                d["created_at"] > active[0]["created_at"]
                and not d["superseded"]
                and set(ids).intersection(d["changes"]["ids"])
                for d in report["decisions"]
            ),
            "A later decision depends on this merge.",
        )
        return active[0]["changes"]
    if item["outcome"] == "defer":
        _require(
            not item["supersedes"] and not item["reserve"],
            "Deferred comparisons cannot replace a review or reserve an entry.",
        )
        return None
    distinct = {d["id"] for d in previous if d["outcome"] == "distinct"}
    _require(
        set(item["supersedes"]) == distinct,
        "Explicitly supersede each relevant distinction.",
    )
    return None


def _check_merge(entries, item, ids, roots, blocked):
    survivor = item["survivor"]
    _require(
        survivor in roots and not entries[survivor]["canonical_id"],
        "Choose an existing, canonical survivor.",
    )
    _require(
        len({entries[pk]["descriptor_type"] for pk in ids}) == 1,
        "Different sensory types.",
    )
    _require(
        not any(entries[pk]["retired"] or entries[pk]["provisional"] for pk in ids),
        "Review provisional or retired entries separately.",
    )
    _require(not blocked, "Conflicting occurrences in " + ", ".join(blocked))


def _member_changes(entries, ids, survivor):
    changes = []
    for pk in ids:
        for location in entries[pk]["contexts"]:
            if "membership" not in location:
                continue
            before = location["source"]
            if before["descriptor_id"] == survivor:
                continue
            overrides = before["labels"] | {
                k: v
                for k, v in location["labels"].items()
                if v != entries[survivor]["labels"][k]
            }
            after = before | {
                "descriptor_id": survivor,
                "source_descriptor_id": pk,
                "labels": overrides,
            }
            changes.append({"before": before, "after": after})
    return changes


def _plan(report, item, pair_counts):
    entries = report["descriptors"]
    ids, roots = _groups(entries, item)
    prior = _prior_decisions(report, item, ids)
    before = {pk: entries[pk]["canonical_id"] for pk in ids}
    after = before.copy()
    links = []
    blocked = conflicts(entries, item["subjects"], pair_counts)
    if prior:
        after = prior["redirects_before"]
        links = [{"before": c["after"], "after": c["before"]} for c in prior["links"]]
    elif item["outcome"] == "merge":
        _require(len(roots) >= 2, "Select different canonical meanings.")
    else:
        _require(len(roots) == 2, "Distinguish or defer a pair of meanings.")
    if item["outcome"] == "merge":
        _check_merge(entries, item, ids, roots, blocked)
        survivor = item["survivor"]
        after = {pk: survivor if pk != survivor else None for pk in ids}
        links = _member_changes(entries, ids, survivor)
    return {
        "ids": ids,
        "before": subjects(entries, ids),
        "conflicts": blocked,
        "redirects_before": before,
        "redirects_after": after,
        "links": links,
    }


def _project(entries, changes):
    """Verify wire identity and captions before writing."""
    links = {c["before"]["id"]: c for c in changes["links"]}
    for pk in changes["ids"]:
        row = entries[pk]
        row["canonical_id"] = changes["redirects_after"][pk]
        for location in row["contexts"]:
            if location.get("membership") not in links:
                continue
            change = links[location["membership"]]
            after = change["after"]
            target = entries[after["descriptor_id"]]
            _require(
                location["source"] == change["before"]
                and (after["source_descriptor_id"] or after["descriptor_id"]) == pk
                and target["labels"] | after["labels"] == location["labels"],
                "Review would change a published selection or caption.",
            )
            location["source"] = after
        row["context_digest"] = context_digest(row)
    changes["after"] = subjects(entries, changes["ids"])


def _commit(change):
    # First restore any canonical rows needed for a compensating write.
    for pk, target in change["redirects_after"].items():
        if target is None and change["redirects_before"][pk]:
            SensoryDescriptor.objects.filter(pk=pk).update(canonical_id=None)
    for link in change["links"]:
        data = link["after"]
        FamilyMembership.objects.filter(pk=data["id"]).update(
            descriptor_id=data["descriptor_id"],
            source_descriptor_id=data["source_descriptor_id"],
            labels=data["labels"],
        )
    for pk, target in change["redirects_after"].items():
        if target and target != change["redirects_before"][pk]:
            SensoryDescriptor.objects.filter(pk=pk).update(canonical_id=target)


def _records(manifest, entries, plans, actor, digest):
    reserved = {pk for item in manifest["decisions"] for pk in item["reserve"]}
    sources = {str(n.pk): n for n in CatalogNode.objects.filter(pk__in=reserved)}
    _require(reserved == sources.keys(), "Unknown authoring context.")
    for item, change in zip(manifest["decisions"], plans, strict=True):
        bindings = [_binding(sources[pk], entries[pk]) for pk in item["reserve"]]
        yield DescriptorDecision(
            id=item["id"],
            batch_id=manifest["batch_id"],
            outcome=item["outcome"],
            reviewer=item["reviewer"],
            source_digest=manifest["source_digest"],
            payload_digest=digest,
            changes=change,
            evidence=item | {"version": VERSION, "actor": actor, "bindings": bindings},
        )


def _verify(report, read_usage, changes):
    after = descriptor_inventory(read_usage)
    _require(
        after["publications"] == report["publications"],
        "Unexpected publication changes.",
    )
    for change in changes:
        _require(
            subjects(after["descriptors"], change["ids"]) == change["after"],
            "The saved graph differs from the reviewed projection.",
        )


@transaction.atomic
def review_descriptors(manifest, read_usage, *, actor, apply=False):
    """Validate an entire batch before writing any reviewed mappings."""
    _validate(manifest)
    _string(actor, 150)
    if apply:
        _lock_catalog()
    digest = source_id(manifest)
    replay = _replayed(manifest, digest)
    if replay:
        return replay
    pins, pairs = read_usage()
    report = descriptor_inventory(lambda: (pins, pairs))
    _require(
        manifest["source_digest"] == report["source_digest"],
        "Stale inventory. Audit the current sources again.",
    )
    plans = [_plan(report, item, pairs) for item in manifest["decisions"]]
    entries = report["descriptors"]
    for change in plans:
        _project(entries, change)
    records = list(_records(manifest, entries, plans, actor, digest))
    if apply:
        for change in plans:
            _commit(change)
        _verify(report, read_usage, plans)
        DescriptorDecision.objects.bulk_create(records)
    return {
        "replayed": False,
        "batch_id": manifest["batch_id"],
        "physical": report["summary"]["physical"],
        "canonical_before": report["summary"]["canonical"],
        "canonical_after": sum(not row["canonical_id"] for row in entries.values()),
        "publications": report["publications"],
        "changes": plans,
    }
