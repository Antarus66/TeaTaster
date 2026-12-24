from tea.common.permissions import filter_by_owner
from tea.features.tastings.models import Tasting


def trashed_tastings(user):
    return filter_by_owner(user, Tasting.objects.exclude(deleted_at=None))
