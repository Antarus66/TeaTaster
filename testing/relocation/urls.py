"""Offer a second correction operation only in the isolated API."""

from copy import deepcopy
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit

from django.conf import settings
from django.urls import path, reverse

from config.navigation import detail
from config.urls import urlpatterns as production
from tea.common.pagination import page_response
from tea.features.tastings import views


def phase():
    if hasattr(settings, "RELOCATION_PHASE"):
        return settings.RELOCATION_PHASE
    return Path("/scenario/phase").read_text().strip()


def register_alternate(result, **kwargs):
    """Clone the completed contract, including all response variants."""
    paths = result["paths"]
    operation = deepcopy(paths["/api/v2/tastings/{id}/"]["patch"])
    operation["x-tea-operation"] = operation["operationId"]
    operation["operationId"] = "fixture_correct_tasting"
    paths["/api/v2/corrections/{id}/"] = {"patch": operation}
    return result


def advertised_detail(data, request, generation):
    # This runs before the standard response is tagged under the
    # canonical detail URL, for both GET and conditional PATCH.
    result = detail(data, request, generation)
    actions = result["_actions"]
    scenario = phase()
    if scenario == "missing":
        del actions["edit-metadata"]
    elif scenario != "original":
        target = reverse("fixture-correction", args=[data["id"]])
        actions["edit-metadata"]["href"] = target
    return result


def advertised_page(request, data, **kwargs):
    response = page_response(request, data, **kwargs)
    links = response.data.get("_links", {})
    if "next" in links and phase() != "original":
        old = links["next"]["href"]
        target = urlsplit(old)
        params = parse_qsl(target.query, keep_blank_values=True)
        new = target.path + "?" + urlencode(params[::-1])
        links["next"]["href"] = new
        response["Link"] = response["Link"].replace(f"<{old}>", f"<{new}>")
    return response


class CanonicalDetail(views.VersionedTastingDetailView):
    def dispatch(self, request, *args, **kwargs):
        if phase() != "original":
            self.http_method_names = ["get", "head", "options"]
        return super().dispatch(request, *args, **kwargs)


class AlternateCorrection(views.VersionedTastingDetailView):
    # The postprocessing hook copies the exact original specs.
    schema = None
    http_method_names = ["patch", "options"]

    def dispatch(self, request, *args, **kwargs):
        if phase() == "original":
            self.http_method_names = ["options"]
        return super().dispatch(request, *args, **kwargs)

    def patch(self, request, pk):
        response = super().patch(request, pk)
        if phase() == "malformed":
            del response.data["data"]["saved_at"]
        return response


# Restrict these hooks to the test process and the tasting adapter.
views.detail = advertised_detail
views.page_response = advertised_page
urlpatterns = [
    path("api/v2/tastings/<int:pk>/", CanonicalDetail.as_view()),
    path(
        "api/v2/corrections/<int:pk>/",
        AlternateCorrection.as_view(),
        name="fixture-correction",
    ),
    *production,
]
