import uuid

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import serializers as s
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .common.serializers import StrictFieldsMixin
from .features.tastings.queries import active_tastings
from .features.tastings.serializers import ObservationGroupSerializer
from .models import ShareLink, Tasting, Tea, WheelVersion


class LinkData(s.Serializer):
    path = s.CharField(allow_null=True)
    revision = s.UUIDField()
    include_notes = s.BooleanField()


class Consent(StrictFieldsMixin, s.Serializer):
    include_notes = s.BooleanField()

    def to_internal_value(self, data):
        if not isinstance(data, dict) or type(data.get("include_notes")) is not bool:
            raise s.ValidationError({"include_notes": "Expected a boolean"})
        return super().to_internal_value(data)


def revision_header(required=True):
    return OpenApiParameter(
        "X-Share-Revision", uuid.UUID, OpenApiParameter.HEADER, required=required
    )


def state(row, link):
    return Response(
        {
            "path": "/share/" + link.token if link else None,
            "revision": str(row.share_revision),
            "include_notes": bool(link and link.include_notes),
        }
    )


@method_decorator(never_cache, name="dispatch")
class Share(APIView):
    @extend_schema(responses=LinkData)
    def get(self, request, pk):
        row = get_object_or_404(
            active_tastings(request.user).select_related("sharelink"), pk=pk
        )
        return state(row, getattr(row, "sharelink", None))

    @extend_schema(
        request=None,
        parameters=[revision_header(False)],
        responses={200: LinkData, 409: None},
    )
    def post(self, request, pk):
        return self.change(request, pk)

    @extend_schema(
        request=Consent,
        parameters=[revision_header()],
        responses={200: LinkData, 409: None},
    )
    def patch(self, request, pk):
        return self.change(request, pk)

    @extend_schema(parameters=[revision_header()], responses={200: LinkData, 409: None})
    def delete(self, request, pk):
        return self.change(request, pk)

    @transaction.atomic
    def change(self, request, pk):
        row = get_object_or_404(
            active_tastings(request.user).select_for_update(), pk=pk
        )
        link = ShareLink.objects.filter(tasting=row).first()
        revision = request.headers.get("X-Share-Revision")
        if request.method == "DELETE" and not link:
            return state(row, None)
        # Older clients can request a path without a revision.
        if revision != str(row.share_revision) and not (
            request.method == "POST" and revision is None
        ):
            return Response({"detail": "Refresh sharing state"}, status=409)
        if request.method == "POST":
            if link:
                return state(row, link)
            link = ShareLink.objects.create(tasting=row)
        elif request.method == "PATCH":
            if not link:
                return Response({"detail": "Refresh sharing state"}, status=409)
            consent = Consent(data=request.data)
            consent.is_valid(raise_exception=True)
            link.include_notes = consent.validated_data["include_notes"]
            link.save(update_fields=["include_notes"])
        else:
            link.delete()
            link = None
        row.share_revision = uuid.uuid4()
        row.save(update_fields=["share_revision"])
        return state(row, link)


class PublicTea(s.ModelSerializer):
    type_name = s.CharField(source="type.name")

    class Meta:
        model = Tea
        fields = ("name", "type_name", "producer", "year")


class PublicWheel(s.ModelSerializer):
    class Meta:
        model = WheelVersion
        fields = ("revision", "root")


class PublicResult(s.ModelSerializer):
    notes = s.CharField(required=False, allow_blank=True, allow_null=True)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not instance.sharelink.include_notes:
            data.pop("notes", None)
        return data

    tea = PublicTea()
    wheel = PublicWheel()
    groups = ObservationGroupSerializer(many=True)

    class Meta:
        model = Tasting
        fields = ("tea", "started_at", "rating", "notes", "tracking", "groups", "wheel")


@method_decorator(never_cache, name="dispatch")
class Public(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(responses=PublicResult)
    def get(self, request, token):
        row = (
            Tasting.objects.filter(sharelink__token=token, deleted_at=None)
            .select_related("tea__type", "wheel", "sharelink")
            .prefetch_related("groups__picks")
            .first()
        )
        if not row:
            return Response({"detail": "Unavailable"}, status=404)
        return Response(PublicResult(row).data)
