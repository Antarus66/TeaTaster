from tea.features.tastings.models import Tasting
from tea.features.tastings.queries import active_tastings


def owner_tastings_with_grants(user):
    return active_tastings(user).select_related("sharelink")


def get_shared_tasting(token):
    return (
        Tasting.objects.filter(sharelink__token=token, deleted_at=None)
        .select_related("tea__type", "wheel", "sharelink")
        .prefetch_related("groups__picks")
        .first()
    )
