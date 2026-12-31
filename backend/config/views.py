from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import JSONParser
from rest_framework.permissions import SAFE_METHODS, AllowAny
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response
from rest_framework.views import APIView, set_rollback

from tea.features.accounts.terms.queries import (
    first_password_review,
    needs_acceptance,
    receipts_for,
)

from .conditions import reject_legacy
from .controls import ControlRenderer
from .health import database_is_ready
from .problems import PROBLEM_MEDIA, problem
from .serializers import ReadinessSerializer


def check_locked_write(user, rows, pk):
    """Check terms in the same query that locks the owned resource."""
    latest = receipts_for(user).values("version")[:1]
    row = get_object_or_404(rows.only("pk").annotate(terms_version=latest), pk=pk)
    version = row.terms_version
    if needs_acceptance({"version": version} if version else None):
        raise PermissionDenied


class V2APIView(APIView):
    terms_exempt = False
    terms_checked_under_lock = ()
    renderer_classes = [JSONRenderer, ControlRenderer]
    parser_classes = [JSONParser]
    problem_fields = ()

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        if (
            request.method not in SAFE_METHODS
            and request.method in self.allowed_methods
            and not self.terms_exempt
            and request.method not in self.terms_checked_under_lock
            and request.user.is_authenticated
            and needs_acceptance(receipts_for(request.user).first())
        ):
            raise PermissionDenied
        if (
            request.method in SAFE_METHODS
            and not self.terms_exempt
            and AllowAny not in self.permission_classes
            and isinstance(request.successful_authenticator, SessionAuthentication)
            and first_password_review(request)
        ):
            raise PermissionDenied
        # Conditional updates resolve ownership under lock first.
        if request.method not in SAFE_METHODS and request.method != "PATCH":
            reject_legacy(request)

    @property
    def default_response_headers(self):
        headers = super().default_response_headers
        if "PATCH" in self.allowed_methods:
            headers["Accept-Patch"] = JSONParser.media_type
        return headers

    def handle_exception(self, exc):
        handler = self.get_exception_handler()
        response = handler(exc, self.get_exception_handler_context())
        if response is None:
            set_rollback()
            response = Response(status=500)
        if response.status_code == 401:
            response.status_code = 403
        response.data = problem(response.status_code, exc, self.problem_fields)
        response.content_type = PROBLEM_MEDIA
        response.v2_problem = True
        response.exception = True
        return response


@extend_schema(responses={200: ReadinessSerializer, 503: ReadinessSerializer}, auth=[])
@api_view(["GET", "HEAD"])
@permission_classes([AllowAny])
def ready(request):
    available = database_is_ready()
    return JsonResponse({"ready": available}, status=200 if available else 503)
