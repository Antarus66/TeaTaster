"""Owner-scoped keyset pages for the private collection and bin."""

import json

from django.core import signing
from django.db.models import Q
from drf_spectacular.utils import OpenApiParameter
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

PAGE_SIZE = 100
CURSOR = OpenApiParameter(
    "cursor", str, description="Opaque next value for this list and filter."
)


def _cursor_signer(request, scope, version):
    if version == "v1":
        return signing.Signer(salt=f"tea.list.v1.{scope}.{request.user.pk}")
    if version != "v2":
        raise ValueError("Unsupported cursor version")
    filters = sorted(
        (name, values)
        for name, values in request.query_params.lists()
        if name != "cursor"
    )
    context = json.dumps([request.path, request.user.pk, scope, filters])
    return signing.Signer(salt="tea.list.v2." + context)


def _link(request, key, value, relation):
    params = request.query_params.copy()
    params[key] = str(value)
    return f'<{request.path}?{params.urlencode()}>; rel="{relation}"'


def page_response(request, data, *, page_number=None, page_size=None):
    """Provide same-origin navigation without changing the JSON page."""
    links = []
    if page_number is None:
        if data["next"]:
            links.append(_link(request, "cursor", data["next"], "next"))
    else:
        if page_number > 1:
            links.append(_link(request, "page", page_number - 1, "prev"))
        if page_number * page_size < data["total"]:
            links.append(_link(request, "page", page_number + 1, "next"))
    response = Response(data)
    if links:
        response["Link"] = ", ".join(links)
    return response


def page(request, rows, serializer, *, order, scope, version="v1"):
    signer = _cursor_signer(request, scope, version)
    field = order.lstrip("-")
    descending = order.startswith("-")
    tie = "-pk" if descending else "pk"
    cursors = request.query_params.getlist("cursor")
    if cursors:
        try:
            (token,) = cursors
            pk = int(signer.unsign(token))
            value = rows.values_list(field, flat=True).get(pk=pk)
        except (ValueError, signing.BadSignature, rows.model.DoesNotExist):
            raise ValidationError({"detail": "Invalid cursor"}) from None
        op = "lt" if descending else "gt"
        rows = rows.filter(
            Q(**{f"{field}__{op}": value}) | Q(**{field: value, f"pk__{op}": pk})
        )
    items = list(rows.order_by(order, tie)[: PAGE_SIZE + 1])
    more = len(items) > PAGE_SIZE
    if more:
        items.pop()
    data = {
        "results": serializer(items, many=True).data,
        "next": signer.sign(str(items[-1].pk)) if more else None,
    }
    return page_response(request, data) if version == "v2" else Response(data)
