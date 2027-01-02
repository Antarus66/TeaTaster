from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import permissions
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.conditions import conditional_response, require_current
from config.contracts import problem_responses
from config.controls import controls, present
from config.views import V2APIView
from tea.features.accounts.serializers import MembershipSerializer

from .models import SUPPORTED_BENEFITS, SubscriptionPlan
from .queries import get_membership
from .serializers import MatrixInput, MatrixSerializer, PlanSerializer


def membership_data(identity):
    membership = get_membership(identity)
    return {
        "key": membership.plan.key,
        "name": membership.plan.name,
        "benefits": membership.plan.benefits,
        "ends_at": membership.ends_at,
        "fallback": membership.fallback.name if membership.fallback else None,
    }


def no_controls(data):
    return controls()


class MembershipView(V2APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        operation_id="v2_membership",
        responses={200: MembershipSerializer, **problem_responses(403, 406, 503)},
    )
    def get(self, request):
        data = MembershipSerializer(membership_data(request.user.identity)).data
        return Response(present(request, data, no_controls))


class ActiveAdministrator(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(
            user.is_authenticated
            and user.is_active
            and user.is_staff
            and user.is_superuser
        )


def matrix_data(rows):
    return {
        "features": sorted(SUPPORTED_BENEFITS),
        "plans": PlanSerializer(rows, many=True).data,
    }


def matrix_response(request, rows):
    data = present(request, matrix_data(rows), no_controls)
    return conditional_response(request, data, target="membership-matrix")


class MembershipMatrixView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_matrix",
        responses={200: MatrixSerializer, **problem_responses(403, 406)},
    )
    def get(self, request):
        rows = list(SubscriptionPlan.objects.order_by("priority", "pk"))
        return matrix_response(request, rows)

    @extend_schema(
        operation_id="v2_update_membership_matrix",
        request=MatrixInput,
        responses={200: MatrixSerializer, **problem_responses(400, 403, 406, 412, 428)},
    )
    @transaction.atomic
    def patch(self, request):
        rows = list(
            SubscriptionPlan.objects.select_for_update().order_by("priority", "pk")
        )
        require_current(request, matrix_response(request, rows))
        serializer = MatrixInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        items = serializer.validated_data["plans"]
        available = {row.key: row for row in rows}
        if set(item["key"] for item in items) != set(available):
            raise ValidationError("Supply all current plans.")
        for item in items:
            row = available[item["key"]]
            row.benefits = item["benefits"]
            row.save(update_fields=["benefits"])
        return matrix_response(request, rows)
