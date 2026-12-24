"""Owner-scoped keyset pages for the private collection and bin."""

from django.core import signing
from django.db.models import Q
from drf_spectacular.utils import OpenApiParameter
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

PAGE_SIZE = 100
CURSOR = OpenApiParameter(
    "cursor", str, description="Opaque next value for this list and filter."
)


def page(request, rows, serializer, *, order, scope):
    # Bind each cursor to the owner and list.
    signer = signing.Signer(salt=f"tea.list.v1.{scope}.{request.user.pk}")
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
    return Response(
        {
            "results": serializer(items, many=True).data,
            "next": signer.sign(str(items[-1].pk)) if more else None,
        }
    )
