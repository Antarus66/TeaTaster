from tea.features.tastings.models import Tasting
from tea.features.tastings.queries import active_tastings, with_tasting_details


def owner_tastings_with_grants(user):
    return active_tastings(user).select_related("sharelink")


def get_shared_tasting(token):
    rows = Tasting.objects.filter(sharelink__token=token, deleted_at=None)
    return with_tasting_details(rows).select_related("sharelink").first()
