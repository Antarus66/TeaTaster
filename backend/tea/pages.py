"""Owner-scoped keyset pages for the private collection and bin."""
from django.core import signing
from django.db.models import Q
from drf_spectacular.utils import OpenApiParameter, extend_schema_serializer, inline_serializer
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

PAGE_SIZE = 100
CURSOR = OpenApiParameter("cursor", str, description="Opaque next value for this list and filter.")
INVALID = inline_serializer("InvalidCursor", fields={"detail": serializers.CharField()})


def page_schema(name, item):
    @extend_schema_serializer(many=False)
    class Page(serializers.Serializer):
        results = serializers.ListField(child=item(), max_length=PAGE_SIZE)
        next = serializers.CharField(allow_null=True)

    Page.__name__ = name
    return Page


def page(request, rows, serializer, *, order, scope):
    # Bind the signature to the account and list without exposing either in the URL.
    signer = signing.Signer(salt=f"tea.list.v1.{scope}.{request.user.pk}")
    field = order.lstrip("-")
    descending = order.startswith("-")
    tie = "-pk" if descending else "pk"
    cursors = request.query_params.getlist("cursor")
    if cursors:
        try:
            token, = cursors
            pk = int(signer.unsign(token))
            value = rows.values_list(field, flat=True).get(pk=pk)
        except (ValueError, signing.BadSignature, rows.model.DoesNotExist):
            raise ValidationError({"detail": "Invalid cursor"}) from None
        op = "lt" if descending else "gt"
        rows = rows.filter(
            Q(**{f"{field}__{op}": value})
            | Q(**{field: value, f"pk__{op}": pk})
        )
    items = list(rows.order_by(order, tie)[: PAGE_SIZE + 1])
    more = len(items) > PAGE_SIZE
    if more:
        items.pop()
    return Response({
        "results": serializer(items, many=True).data,
        "next": signer.sign(str(items[-1].pk)) if more else None,
    })
