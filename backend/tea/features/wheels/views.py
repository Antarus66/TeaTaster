from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import present
from config.controls import wheel as wheel_controls
from config.views import V2APIView

from .models import Head
from .queries import free_editions, published_wheels, visible_previews
from .serializers import WheelSerializer


def published_response(pk, request):
    options = None
    if pk is None:
        head = get_object_or_404(Head, pk=1, current__isnull=False)
        pk = head.current_id
        if head.default_wheel_id:
            options = free_editions(head.hidden_choices)
            pk = options.get(head.default_wheel_id, {}).get("id")
    version = get_object_or_404(published_wheels(), pk=pk)
    if options is not None:
        version.alternatives = list(options.values())
        version.previews = visible_previews(head)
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
