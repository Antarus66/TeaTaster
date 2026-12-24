from tea.common.admin import InspectionAdmin

from .models import ObservationGroup, Pick, Tasting


def register_tastings(site):
    site.register((Tasting, ObservationGroup, Pick), InspectionAdmin)
