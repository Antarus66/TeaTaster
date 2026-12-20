import math
from rest_framework import serializers as s
from .models import WheelVersion
from .teas import Strict,TeaFields


def leaves(root):
    for node in root["children"]:
        if node["kind"]=="leaf":
            yield node
        else:
            yield from leaves(node)


class Integer(s.IntegerField):
    def to_internal_value(self,data):
        if type(data) is not int:
            self.fail("invalid")
        return super().to_internal_value(data)


class Positive(s.FloatField):
    def to_internal_value(self,data):
        if type(data) not in (int,float) or not math.isfinite(data) or data<=0:
            raise s.ValidationError("Expected a positive quantity.")
        return super().to_internal_value(data)


class Parameters(Strict,s.Serializer):
    number=Integer(min_value=1,max_value=20,required=False)
    temperature=Positive(required=False,allow_null=True)
    volume=Positive(required=False,allow_null=True)
    weight=Positive(required=False,allow_null=True)
    seconds=Positive(required=False,allow_null=True)


class Observation(Parameters):
    picks=s.ListField(child=s.UUIDField(),allow_empty=False)

    def validate_picks(self,value):
        if len(set(value))!=len(value):
            raise s.ValidationError("Repeated pick")
        return value


class Metadata(Strict,s.Serializer):
    rating=Integer(min_value=1,max_value=5,allow_null=True,required=False)
    notes=s.CharField(required=False,allow_blank=True,trim_whitespace=False,max_length=20000)
    groups=Parameters(many=True,allow_empty=False,required=False)


class Submission(Metadata):
    draft_id=s.UUIDField()
    started_at=s.DateTimeField()
    wheel=Integer(min_value=1)
    tea=Integer(min_value=1,required=False)
    inline=TeaFields(required=False)
    tracking=s.BooleanField()
    groups=Observation(many=True,allow_empty=False)

    def validate(self,data):
        if type(self.initial_data["tracking"]) is not bool:
            raise s.ValidationError("Boolean tracking required")
        if ("tea" in data)==("inline" in data):
            raise s.ValidationError("Choose exactly one tea")
        try:
            version=WheelVersion.objects.get(pk=data["wheel"])
        except WheelVersion.DoesNotExist:
            raise s.ValidationError("Unknown version")
        keys=[g.get("number") for g in data["groups"]]
        if (data["tracking"] and (None in keys or len(set(keys))!=len(keys))) or (
                not data["tracking"] and keys!=[None]):
            raise s.ValidationError("Invalid infusion assignments")
        allowed={n["id"] for n in leaves(version.root)}
        if any(str(i) not in allowed for g in data["groups"] for i in g["picks"]):
            raise s.ValidationError("Pick outside this wheel")
        return data

import hashlib
import json
from django.contrib.auth.models import User
from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import APIException
from .models import Tea,Tasting,ObservationGroup,Pick


class Conflict(APIException):
    status_code=409


class Receipt(s.ModelSerializer):
    class Meta:
        model=Tasting
        fields=("id","draft_id")


class Tastings(APIView):
    @extend_schema(request=Submission,responses={200:Receipt,201:Receipt})
    @transaction.atomic
    def post(self,request):
        owner=User.objects.select_for_update().get(pk=request.user.pk)
        fingerprint=hashlib.sha256(json.dumps(request.data,sort_keys=True,separators=(",",":")).encode()).hexdigest()
        draft=s.UUIDField().run_validation(request.data.get("draft_id") if isinstance(request.data,dict) else None)
        existing=Tasting.objects.filter(owner=owner,draft_id=draft).first()
        if existing:
            if existing.fingerprint!=fingerprint:
                raise Conflict("Draft already saved with different content")
            return Response(Receipt(existing).data)
        serializer=Submission(data=request.data)
        serializer.is_valid(raise_exception=True)
        data=serializer.validated_data
        if "inline" in data:
            tea=Tea.objects.create(owner=owner,**data.pop("inline"))
        else:
            tea=Tea.objects.select_for_update().filter(owner=owner,pk=data.pop("tea"),archived_at=None).first()
            if tea is None:
                raise s.ValidationError("Tea unavailable. Choose another tea.")
        groups=data.pop("groups")
        result=Tasting.objects.create(owner=owner,tea=tea,wheel_id=data.pop("wheel"),fingerprint=fingerprint,**data)
        for group in groups:
            ids=group.pop("picks")
            row=ObservationGroup.objects.create(tasting=result,key=group.pop("number",0),**group)
            Pick.objects.bulk_create([Pick(group=row,node_id=i) for i in ids])
        return Response(Receipt(result).data,status=201)
