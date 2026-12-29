from django.core.exceptions import ValidationError
from django.http import Http404, HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import present
from config.controls import wheel as wheel_controls
from config.views import V2APIView

from .models import Head
from .queries import (
    management_rows,
    picker_options,
    published_wheels,
)
from .serializers import WheelSerializer
from .services import StaleOrderError, choose_default, reorder_choices, set_availability


def published_response(pk, request):
    options = None
    if pk is None:
        head = get_object_or_404(Head, pk=1, current__isnull=False)
        pk = head.current_id
        if head.default_wheel_id:
            options, previews, premium_order = picker_options(head)
            pk = options.get(head.default_wheel_id, {}).get("id")
    version = get_object_or_404(published_wheels(), pk=pk)
    if version.conflicting_citrus:
        raise Http404
    if options is not None:
        version.alternatives = list(options.values())
        version.previews = previews
        if "premium" in head.picker_order:
            version.premium_order = premium_order
    data = WheelSerializer(version).data
    return Response(present(request, data, wheel_controls))


WHEEL_READ = {200: WheelSerializer, **problem_responses(404, 406)}


class CurrentWheelView(V2APIView):
    permission_classes = [AllowAny]

    @extend_schema(operation_id="v2_current_wheel", responses=WHEEL_READ, auth=[])
    def get(self, request):
        return published_response(None, request)


class PinnedWheelView(V2APIView):
    permission_classes = [AllowAny]

    @extend_schema(operation_id="v2_pinned_wheel", responses=WHEEL_READ, auth=[])
    def get(self, request, pk):
        return published_response(pk, request)


def update_choice(data):
    choice = data.get("choice", "")
    if choice.isascii() and choice.isdecimal() and len(choice) <= 19:
        choice = int(choice)
    action = data.get("action")
    if action == "default" and isinstance(choice, int) and choice < 2**63:
        choose_default(choice)
    elif action in ("enable", "disable"):
        set_availability(choice, action == "enable")
    else:
        raise ValidationError("Invalid wheel action.")


def update_order(data):
    sections = data.getlist("section")
    if len(sections) != 1 or data.getlist("action") != ["reorder"]:
        return HttpResponse(status=400)
    try:
        reorder_choices(sections[0], data.getlist("before"), data.getlist("order"))
    except ValidationError:
        return HttpResponse(status=400)
    except StaleOrderError:
        return HttpResponse(status=409)
    return HttpResponse(status=204)


@require_http_methods(["GET", "POST"])
def availability(request):
    error = False
    if request.method == "POST":
        if "reorder" in request.POST.getlist("action"):
            return update_order(request.POST)
        try:
            update_choice(request.POST)
        except ValidationError:
            error = True
        else:
            return redirect("admin:tea_wheel_availability")
    head = get_object_or_404(Head, pk=1)
    return render(
        request,
        "admin/tea/wheel/availability.html",
        {"rows": management_rows(head), "error": error},
        status=400 if error else 200,
    )
