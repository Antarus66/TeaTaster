from django.db import IntegrityError
from drf_spectacular.utils import extend_schema
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import APIException, PermissionDenied
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import controls, form, present, route
from config.views import V2APIView

from .adapters import pending_registration
from .queries import terms_state
from .serializers import TermsAcceptanceSerializer, TermsSerializer
from .services import SupersededTermsError, accept_terms


class ReviewRequired(APIException):
    status_code = 409


def _actions(data):
    actions = {}
    if data["state"] in ("registration", "required"):
        actions["accept-terms"] = form("accept-terms", route("terms"))
    return controls({"self": route("terms")}, actions)


def _response(request, user):
    data = TermsSerializer(terms_state(user)).data
    return Response(present(request, data, _actions))


class TermsView(V2APIView):
    permission_classes = [AllowAny]
    terms_exempt = True

    def check_permissions(self, request):
        if not request.user.is_authenticated:
            if not pending_registration(request):
                raise PermissionDenied
            SessionAuthentication().enforce_csrf(request)

    @extend_schema(
        operation_id="v2_terms",
        responses={200: TermsSerializer, **problem_responses(403, 406)},
    )
    def get(self, request):
        return _response(request, request.user)

    @extend_schema(
        operation_id="v2_accept_terms",
        request=TermsAcceptanceSerializer,
        responses={200: TermsSerializer, **problem_responses(400, 403, 406, 409, 415)},
    )
    def post(self, request):
        serializer = TermsAcceptanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user = accept_terms(request._request, serializer.validated_data)
        except SupersededTermsError as error:
            raise ReviewRequired from error
        except IntegrityError as error:
            raise PermissionDenied from error
        return _response(request, user)
