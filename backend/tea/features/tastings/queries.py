from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.db.models import Exists, OuterRef, Prefetch

from tea.common.permissions import filter_by_owner
from tea.features.wheels.queries import published_wheels, translation_rows
from tea.features.wheels.snapshots import iter_colored_leaves

from .exceptions import TastingInputError
from .models import ObservationGroup, Pick, Tasting
from .snapshots import profile_face

PAGE_SIZE = 20


def active_tastings(user):
    return filter_by_owner(user, Tasting.objects.filter(deleted_at=None))


def with_tasting_details(rows):
    """Keep the caller's access scope when loading result relations."""
    # Match the saved pick order used by history across query plans.
    picks = Prefetch("groups__picks", queryset=Pick.objects.order_by("pk"))
    return (
        rows.select_related("tea__type", "wheel__shared")
        .annotate(wheel_translations=translation_rows("wheel_id"))
        .prefetch_related(picks)
    )


def tasting_details(user):
    return with_tasting_details(active_tastings(user))


def _historical_choices(rows, page):
    """Use the newest saved label per ID and pinned colors per card."""
    memberships = (
        Pick.objects.filter(group__tasting__in=rows)
        .values_list("group__tasting__wheel_id", "node_id")
        .distinct()
    )
    by_version = {}
    for version_id, node_id in memberships:
        by_version.setdefault(version_id, set()).add(str(node_id))

    choices = {}
    colors = {}
    faces = []
    pins = {row.wheel_id for row in page}
    versions = published_wheels().filter(pk__in=pins.union(by_version)).order_by("pk")
    for version in versions:
        root = version.display_root
        if version.pk in pins:
            faces.append(profile_face(version, root))
        picked = by_version.get(version.pk, ())
        for node in iter_colored_leaves(root):
            if node["id"] in picked:
                colors[version.pk, node["id"]] = node
                choices[node["id"]] = {k: v for k, v in node.items() if k != "color"}
    return list(choices.values()), colors, faces


def _filter_dates(rows, filters):
    try:
        zone = ZoneInfo(filters["zone"])
        if "start" in filters:
            start = datetime.combine(filters["start"], time.min, zone)
            rows = rows.filter(started_at__gte=start)
        if "end" in filters:
            tomorrow = filters["end"] + timedelta(days=1)
            rows = rows.filter(
                started_at__lt=datetime.combine(tomorrow, time.min, zone)
            )
    except (ValueError, ZoneInfoNotFoundError, OverflowError) as error:
        raise TastingInputError("Invalid local date or zone") from error
    return rows


def _filter_tastings(rows, filters):
    for key, field in (
        ("name", "tea__name__icontains"),
        ("producer", "tea__producer__icontains"),
        ("type", "tea__type_id"),
        ("rating", "rating"),
    ):
        if key in filters:
            rows = rows.filter(**{field: filters[key]})
    if "aroma" in filters:
        matches = Pick.objects.filter(
            group__tasting_id=OuterRef("pk"), node_id=filters["aroma"]
        )
        rows = rows.filter(Exists(matches))
    return _filter_dates(rows, filters)


def _attach_card_profiles(page, colors):
    # A left join keeps groups without picks. Pick order also defines
    # the first occurrence of each distinct chip across the ceremony.
    card_picks = {row.pk: {} for row in page}
    groups = {row.pk: {} for row in page}
    observations = (
        ObservationGroup.objects.filter(tasting__in=page)
        .order_by("picks__pk")
        .values_list("tasting_id", "key", "picks__node_id", "picks__intensity")
    )
    for tasting_id, key, node_id, strength in observations:
        group = groups[tasting_id].setdefault(key, {"picks": []})
        if key:
            group["number"] = key
        if node_id is None:
            continue
        leaf = str(node_id)
        card_picks[tasting_id][leaf] = None
        group["picks"].append(leaf)
        if strength is not None:
            group.setdefault("intensities", {})[leaf] = strength
    for row in page:
        saved = groups[row.pk]
        row.profile = {
            "publication_id": row.wheel_id,
            "groups": [saved[key] for key in sorted(saved)],
        }
        row.choices = [
            colors[row.wheel_id, node]
            for node in card_picks[row.pk]
            if (row.wheel_id, node) in colors
        ]


def get_timeline(user, filters):
    """Return all owner choices, the filtered count and one page."""
    active = active_tastings(user)
    rows = (
        _filter_tastings(active, filters)
        .select_related("tea__type")
        .order_by("-started_at", "-id")
    )
    offset = (filters.get("page", 1) - 1) * PAGE_SIZE
    page = list(rows[offset : offset + PAGE_SIZE])
    aromas, colors, faces = _historical_choices(active, page)
    _attach_card_profiles(page, colors)
    return {
        "aromas": aromas,
        "total": rows.count(),
        "results": page,
        "profile_faces": faces,
    }


def descriptor_usage():
    """Aggregate pin coverage and pairs across all infusions."""
    from django.db.models import Count, F

    pins = (
        Pick.objects.values("group__tasting__wheel_id", "node_id")
        .annotate(uses=Count("group__tasting_id", distinct=True))
        .order_by("group__tasting__wheel_id", "node_id")
    )
    pairs = (
        Pick.objects.annotate(other=F("group__tasting__groups__picks__node_id"))
        .filter(node_id__lt=F("other"))
        .values("node_id", "other")
        .annotate(uses=Count("group__tasting_id", distinct=True))
        .order_by("node_id", "other")
    )
    return (
        [(p["group__tasting__wheel_id"], str(p["node_id"]), p["uses"]) for p in pins],
        {(str(p["node_id"]), str(p["other"])): p["uses"] for p in pairs},
    )
