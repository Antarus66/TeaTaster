from uuid import UUID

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
    manager_data,
    picker_options,
    published_wheels,
)
from .serializers import WheelSerializer
from .services import StaleOrderError, choose_default, reorder_choices, set_availability
from .services.named import AssignmentError, assign_wheel


def published_response(pk, request):
    options = None
    if pk is None:
        head = get_object_or_404(Head, pk=1, current__isnull=False)
        pk = head.current_id
        if head.default_wheel_id:
            options, previews, premium_order = picker_options(head)
            pk = options.get(head.default_wheel_id, {}).get("id")
    version = get_object_or_404(published_wheels(), pk=pk)
    if version.conflicting_citrus or (version.shared_id and not version.issued):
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


def checked_fields(data, required, *, repeated=()):
    keys = set(data) - {"csrfmiddlewaretoken"}
    if keys != required or any(
        len(data.getlist(key)) != 1 for key in data if key not in repeated
    ):
        raise AssignmentError("invalid")


def identifier(value):
    if (
        not value.isascii()
        or not value.isdecimal()
        or len(value) > 19
        or not 0 < int(value) < 2**63
    ):
        raise AssignmentError("invalid")
    return int(value)


def save_assignment(request):
    data = request.POST
    editing = data.get("action") == "edit"
    fields = {
        "action",
        "name",
        "design",
        "collection",
        "composition_version",
        "catalog",
        "operation",
    }
    if editing:
        fields.update({"choice", "publication"})
    checked_fields(data, fields)
    try:
        operation = UUID(data["operation"])
    except ValueError as error:
        raise AssignmentError("invalid") from error
    return assign_wheel(
        actor=request.user.pk,
        operation=operation,
        choice=identifier(data["choice"]) if editing else None,
        publication=identifier(data["publication"]) if editing else None,
        name=data["name"],
        design=data["design"],
        collection=data["collection"],
        composition_version=identifier(data["composition_version"]),
        catalog=data["catalog"],
    )


@require_http_methods(["GET", "POST"])
def availability(request):
    outcome = {}
    if request.method == "POST":
        data = request.POST
        try:
            if request.FILES:
                raise AssignmentError("invalid")
            if "reorder" in data.getlist("action"):
                checked_fields(
                    data,
                    {"action", "section", "before", "order"},
                    repeated=("order", "before"),
                )
                return update_order(data)
            if data.get("action") in ("create", "edit"):
                publication = save_assignment(request)
                outcome["selected"] = str(publication.issuer_id)
            else:
                checked_fields(data, {"choice", "action"})
                update_choice(data)
                return redirect("admin:tea_wheel_availability")
        except ValidationError:
            outcome["error"] = "unsupported"
        except AssignmentError as error:
            outcome["error"] = str(error)
    head = get_object_or_404(Head, pk=1)
    rows = management_rows(head)
    error = outcome.get("error")
    return render(
        request,
        "admin/tea/wheel/availability.html",
        {"rows": rows, "manager": manager_data(rows) | outcome, "error": bool(error)},
        status=409 if error == "conflict" else 400 if error else 200,
    )
