from django.db import transaction
from django.shortcuts import get_object_or_404
from django.views.decorators.cache import never_cache
from django.utils.decorators import method_decorator
from drf_spectacular.utils import extend_schema
from rest_framework import serializers as s
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ShareLink
from .tastings import active


class LinkData(s.Serializer):
    path=s.CharField()


@method_decorator(never_cache,name="dispatch")
class Share(APIView):
    @extend_schema(request=None,responses=LinkData)
    @transaction.atomic
    def post(self,request,pk):
        row=get_object_or_404(active(request).select_for_update(),pk=pk)
        link,_=ShareLink.objects.get_or_create(tasting=row)
        return Response({"path":"/share/"+link.token})
