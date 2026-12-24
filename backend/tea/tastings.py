import hashlib
import json
import math
from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Exists, OuterRef
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework import serializers as s
from rest_framework.exceptions import APIException
from rest_framework.response import Response
from rest_framework.views import APIView

from .common.permissions import filter_by_owner
from .common.serializers import StrictFieldsMixin
from .features.collection.serializers import TeaSerializer
from .features.wheels.serializers import WheelSerializer
from .models import ObservationGroup, Pick, Tasting, Tea, WheelVersion


def leaves(root, outer=True):
    for node in root["children"]:
        if node["kind"] == "leaf":
            yield node["id"], outer
        else:
            yield from leaves(node, outer and not node.get("ring"))


class Integer(s.IntegerField):
    def to_internal_value(self, data):
        if type(data) is not int:
            self.fail("invalid")
        return super().to_internal_value(data)


class Positive(s.FloatField):
    def to_internal_value(self, data):
        if type(data) not in (int, float) or not math.isfinite(data) or data <= 0:
            raise s.ValidationError("Expected a positive quantity.")
        return super().to_internal_value(data)


class Parameters(StrictFieldsMixin, s.Serializer):
    number = Integer(min_value=1, max_value=20, required=False)
    temperature = Positive(required=False, allow_null=True)
    volume = Positive(required=False, allow_null=True)
    weight = Positive(required=False, allow_null=True)
    seconds = Positive(required=False, allow_null=True)


class Observation(Parameters):
    picks = s.ListField(child=s.UUIDField(), allow_empty=False)
    intensities = s.DictField(
        required=False,
        child=Integer(min_value=1, max_value=5),
        help_text="Optional outer aroma strengths (1–5) keyed by picked UUID in this group. Omit unset values.",
    )

    def validate_intensities(self, value):
        result = {}
        key_field = s.UUIDField()
        for key, strength in value.items():
            node = key_field.run_validation(key)
            if node in result:
                raise s.ValidationError("Repeated intensity")
            result[node] = strength
        return result

    def validate_picks(self, value):
        if len(set(value)) != len(value):
            raise s.ValidationError("Repeated pick")
        return value


class Metadata(StrictFieldsMixin, s.Serializer):
    rating = Integer(min_value=1, max_value=5, allow_null=True, required=False)
    notes = s.CharField(
        required=False, allow_blank=True, trim_whitespace=False, max_length=20000
    )
    groups = Parameters(many=True, allow_empty=False, required=False)


class Submission(Metadata):
    draft_id = s.UUIDField()
    started_at = s.DateTimeField()
    wheel = Integer(min_value=1)
    tea = Integer(min_value=1, required=False)
    inline = TeaSerializer(required=False)
    tracking = s.BooleanField()
    groups = Observation(many=True, allow_empty=False)

    def validate(self, data):
        if type(self.initial_data["tracking"]) is not bool:
            raise s.ValidationError("Boolean tracking required")
        if ("tea" in data) == ("inline" in data):
            raise s.ValidationError("Choose exactly one tea")
        try:
            version = WheelVersion.objects.get(pk=data["wheel"])
        except WheelVersion.DoesNotExist:
            raise s.ValidationError("Unknown version")
        keys = [g.get("number") for g in data["groups"]]
        if (data["tracking"] and (None in keys or len(set(keys)) != len(keys))) or (
            not data["tracking"] and keys != [None]
        ):
            raise s.ValidationError("Invalid infusion assignments")
        # Ring membership belongs to the saved wheel, not today's editable catalog.
        eligible = dict(leaves(version.root))
        for group in data["groups"]:
            picked = set(group["picks"])
            if any(str(i) not in eligible for i in picked):
                raise s.ValidationError("Pick outside this wheel")
            if any(
                node not in picked or not eligible[str(node)]
                for node in group.get("intensities", {})
            ):
                raise s.ValidationError(
                    "Intensity requires an outer aroma in this group"
                )
        return data


class Conflict(APIException):
    status_code = 409


class Receipt(s.ModelSerializer):
    class Meta:
        model = Tasting
        fields = ("id", "draft_id")


class GroupData(Observation):
    def to_representation(self, instance):
        result = {
            field: getattr(instance, field)
            for field in ("temperature", "volume", "weight", "seconds")
        }
        if instance.key:
            result["number"] = instance.key
        picks = instance.picks.all()
        result["picks"] = [str(p.node_id) for p in picks]
        strengths = {
            str(p.node_id): p.intensity for p in picks if p.intensity is not None
        }
        if strengths:
            result["intensities"] = strengths
        return result


class Summary(s.ModelSerializer):
    tea = TeaSerializer()

    class Meta:
        model = Tasting
        fields = ("id", "tea", "started_at", "rating", "tracking")


class Result(Summary):
    groups = GroupData(many=True)
    wheel = WheelSerializer()

    class Meta(Summary.Meta):
        fields = Summary.Meta.fields + ("notes", "saved_at", "groups", "wheel")


def active(request):
    return filter_by_owner(request.user, Tasting.objects.filter(deleted_at=None))


class Detail(APIView):
    @extend_schema(responses=Result)
    def get(self, request, pk):
        row = get_object_or_404(
            active(request)
            .select_related("tea__type", "wheel")
            .prefetch_related("groups__picks"),
            pk=pk,
        )
        return Response(Result(row).data)

    @extend_schema(
        request=Metadata,
        responses=Result,
        examples=[
            OpenApiExample(
                "Correction",
                value={"rating": 5, "groups": [{"number": 3, "temperature": 92}]},
                request_only=True,
            )
        ],
    )
    @transaction.atomic
    def patch(self, request, pk):
        row = get_object_or_404(active(request).select_for_update(), pk=pk)
        serializer = Metadata(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        seen = set()
        for params in data.pop("groups", []):
            key = params.pop("number", 0)
            if (
                key in seen
                or not params
                or not row.groups.filter(key=key).update(**params)
            ):
                raise s.ValidationError(
                    "Expected distinct existing groups and measurements"
                )
            seen.add(key)
        for field, value in data.items():
            setattr(row, field, value)
        row.save(update_fields=list(data))
        return Response(Result(row).data)


class Filters(s.Serializer):
    name = s.CharField(required=False)
    producer = s.CharField(required=False)
    type = s.IntegerField(required=False, min_value=1)
    rating = s.IntegerField(required=False, min_value=1, max_value=5)
    aroma = s.UUIDField(required=False)
    start = s.DateField(required=False)
    end = s.DateField(required=False)
    zone = s.CharField(default="UTC")
    page = s.IntegerField(min_value=1, required=False)


class Choice(s.Serializer):
    id = s.UUIDField()
    en = s.CharField()
    ua = s.CharField()


class CardChoice(Choice):
    color = s.CharField()


class Card(Summary):
    choices = CardChoice(many=True, read_only=True)

    class Meta(Summary.Meta):
        fields = Summary.Meta.fields + ("choices",)


def colored_leaves(root, inherited="white"):
    color = root.get("color") or inherited
    for node in root["children"]:
        if node["kind"] == "leaf":
            yield {
                "id": node["id"],
                "en": node["en"],
                "ua": node["ua"],
                "color": node.get("color") or color,
            }
        else:
            yield from colored_leaves(node, color)


class Timeline(s.Serializer):
    aromas = Choice(many=True)
    total = s.IntegerField()
    results = Card(many=True)


class Tastings(APIView):
    @extend_schema(operation_id="timeline", parameters=[Filters], responses=Timeline)
    def get(self, request):
        filters = Filters(data=request.query_params)
        filters.is_valid(raise_exception=True)
        args = filters.validated_data
        rows = (
            active(request).select_related("tea__type").order_by("-started_at", "-id")
        )
        # Resolve names from versions actually used by this owner.
        choices = {}
        memberships = (
            Pick.objects.filter(group__tasting__in=rows)
            .values_list("group__tasting__wheel_id", "node_id")
            .distinct()
        )
        by_version = {}
        for version, node in memberships:
            by_version.setdefault(version, set()).add(str(node))
        colors = {}
        for version in WheelVersion.objects.filter(pk__in=by_version).order_by("pk"):
            for node in colored_leaves(version.root):
                if node["id"] in by_version[version.pk]:
                    colors[version.pk, node["id"]] = node
                    choices[node["id"]] = {k: node[k] for k in ("id", "en", "ua")}
        for key, field in (
            ("name", "tea__name__icontains"),
            ("producer", "tea__producer__icontains"),
            ("type", "tea__type_id"),
            ("rating", "rating"),
        ):
            if key in args:
                rows = rows.filter(**{field: args[key]})
        if "aroma" in args:
            rows = rows.filter(
                Exists(
                    Pick.objects.filter(
                        group__tasting_id=OuterRef("pk"), node_id=args["aroma"]
                    )
                )
            )
        try:
            zone = ZoneInfo(args["zone"])
            if "start" in args:
                rows = rows.filter(
                    started_at__gte=datetime.combine(args["start"], time.min, zone)
                )
            if "end" in args:
                rows = rows.filter(
                    started_at__lt=datetime.combine(
                        args["end"] + timedelta(days=1), time.min, zone
                    )
                )
        except (ValueError, ZoneInfoNotFoundError, OverflowError):
            raise s.ValidationError("Invalid local date or zone")
        offset = (args.get("page", 1) - 1) * 20
        page = list(rows[offset : offset + 20])
        card_picks = {row.pk: {} for row in page}
        for tasting_id, node in (
            Pick.objects.filter(group__tasting__in=page)
            .order_by("pk")
            .values_list("group__tasting_id", "node_id")
        ):
            card_picks[tasting_id][str(node)] = None
        for row in page:
            row.choices = [
                colors[row.wheel_id, node]
                for node in card_picks[row.pk]
                if (row.wheel_id, node) in colors
            ]
        return Response(
            {
                "aromas": list(choices.values()),
                "total": rows.count(),
                "results": Card(page, many=True).data,
            }
        )

    @extend_schema(request=Submission, responses={200: Receipt, 201: Receipt})
    @transaction.atomic
    def post(self, request):
        owner = User.objects.select_for_update().get(pk=request.user.pk)
        fingerprint = hashlib.sha256(
            json.dumps(request.data, sort_keys=True, separators=(",", ":")).encode()
        ).hexdigest()
        draft = s.UUIDField().run_validation(
            request.data.get("draft_id") if isinstance(request.data, dict) else None
        )
        existing = Tasting.objects.filter(owner=owner, draft_id=draft).first()
        if existing:
            if existing.fingerprint != fingerprint:
                raise Conflict("Draft already saved with different content")
            return Response(Receipt(existing).data)
        serializer = Submission(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if "inline" in data:
            tea = Tea.objects.create(owner=owner, **data.pop("inline"))
        else:
            tea = (
                Tea.objects.select_for_update()
                .filter(owner=owner, pk=data.pop("tea"), archived_at=None)
                .first()
            )
            if tea is None:
                raise s.ValidationError("Tea unavailable. Choose another tea.")
        groups = data.pop("groups")
        result = Tasting.objects.create(
            owner=owner,
            tea=tea,
            wheel_id=data.pop("wheel"),
            fingerprint=fingerprint,
            **data,
        )
        for group in groups:
            ids = group.pop("picks")
            strengths = group.pop("intensities", {})
            row = ObservationGroup.objects.create(
                tasting=result, key=group.pop("number", 0), **group
            )
            Pick.objects.bulk_create(
                [Pick(group=row, node_id=i, intensity=strengths.get(i)) for i in ids]
            )
        return Response(Receipt(result).data, status=201)
