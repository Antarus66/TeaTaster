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
