from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.db.models import Exists, OuterRef, Prefetch

from tea.common.permissions import filter_by_owner
from tea.features.wheels.queries import published_wheels, translation_rows
from tea.features.wheels.snapshots import iter_colored_leaves

from .exceptions import TastingInputError
from .models import Pick, Tasting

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


def _historical_choices(rows):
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
    versions = published_wheels().filter(pk__in=by_version).order_by("pk")
    for version in versions:
        for node in iter_colored_leaves(version.display_root):
            if node["id"] in by_version[version.pk]:
                colors[version.pk, node["id"]] = node
                choices[node["id"]] = {k: v for k, v in node.items() if k != "color"}
    return list(choices.values()), colors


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


def _attach_card_choices(page, colors):
    # Keep the first occurrence of each pick across the tasting.
    card_picks = {row.pk: {} for row in page}
    picks = (
        Pick.objects.filter(group__tasting__in=page)
        .order_by("pk")
        .values_list("group__tasting_id", "node_id")
    )
    for tasting_id, node_id in picks:
        card_picks[tasting_id][str(node_id)] = None
    for row in page:
        row.choices = [
            colors[row.wheel_id, node]
            for node in card_picks[row.pk]
            if (row.wheel_id, node) in colors
        ]


def get_timeline(user, filters):
    """Return all owner choices, the filtered count and one page."""
    rows = (
        active_tastings(user).select_related("tea__type").order_by("-started_at", "-id")
    )
    aromas, colors = _historical_choices(rows)
    rows = _filter_tastings(rows, filters)
    offset = (filters.get("page", 1) - 1) * PAGE_SIZE
    page = list(rows[offset : offset + PAGE_SIZE])
    _attach_card_choices(page, colors)
    return {"aromas": aromas, "total": rows.count(), "results": page}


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
