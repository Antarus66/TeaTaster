from tea.common.permissions import filter_by_owner
from tea.features.tastings.models import Tasting


def owner_tastings(user):
    """Include both sides of a transition, never another owner's row."""
    return filter_by_owner(user, Tasting.objects.all())


def trashed_tastings(user):
    return owner_tastings(user).exclude(deleted_at=None)
