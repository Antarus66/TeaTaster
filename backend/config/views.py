from django.http import JsonResponse
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny

from .health import database_is_ready
from .serializers import ReadinessSerializer


@extend_schema(responses={200: ReadinessSerializer, 503: ReadinessSerializer}, auth=[])
@api_view(["GET", "HEAD"])
@permission_classes([AllowAny])
def ready(request):
    available = database_is_ready()
    return JsonResponse({"ready": available}, status=200 if available else 503)
