from django.contrib.auth.models import User
from django.core.exceptions import ObjectDoesNotExist
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import DatabaseError, IntegrityError, transaction
from django.db.models import Q
from django.db.models.deletion import ProtectedError
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import permissions
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.conditions import (
    PreconditionRequired,
    conditional_response,
    require_current,
)
from config.contracts import problem_responses
from config.controls import controls, form, present, route
from config.views import V2APIView

from ..models import SUPPORTED_BENEFITS, MembershipGrant, SubscriptionPlan
from ..queries import get_membership
from ..serializers import (
    GrantInput,
    GrantPageSerializer,
    GrantReplaceInput,
    GrantSerializer,
    MatrixInput,
    MatrixSerializer,
    MemberSearchSerializer,
    MembershipSerializer,
    PlanInput,
    PlanSerializer,
    PlanUpdateInput,
)
from ..services import (
    OperationConflictError,
    StaleGrantError,
    grant_membership,
    lock_plan_catalog,
    replace_membership,
    revoke_membership,
)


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


class MembershipUnavailable(APIException):
    status_code = 503
    default_detail = "Membership unavailable"


class MembershipView(V2APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        operation_id="v2_membership",
        responses={200: MembershipSerializer, **problem_responses(403, 406, 503)},
    )
    def get(self, request):
        try:
            data = MembershipSerializer(membership_data(request.user.identity)).data
        except (DatabaseError, ObjectDoesNotExist) as error:
            raise MembershipUnavailable from error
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


def mutation(name, href, *, proof=False, method=None):
    action = form(name, href, proof="self" if proof else None)
    if method:
        action["method"] = method
    return action


def matrix_controls(data):
    href = route("membership-matrix")
    return controls(
        {"self": href},
        {"update-matrix": mutation("update-membership-matrix", href, proof=True)},
    )


def matrix_response(request, rows):
    data = present(request, matrix_data(rows), matrix_controls)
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
        lock_plan_catalog()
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


def plan_response(request, plan):
    return conditional_response(
        request,
        present(
            request,
            PlanSerializer(plan).data,
            lambda data: controls(
                {"self": route("membership-plan", data["key"])},
                {
                    "update-plan": mutation(
                        "update-membership-plan",
                        route("membership-plan", data["key"]),
                        proof=True,
                    ),
                    "delete-plan": mutation(
                        "delete-membership-plan",
                        route("membership-plan", data["key"]),
                        proof=True,
                        method="DELETE",
                    ),
                },
            ),
        ),
        target=f"membership-plan:{plan.pk}",
    )


def grant_response(request, grant, status=200):
    return conditional_response(
        request,
        present(
            request,
            GrantSerializer(grant).data,
            lambda data: controls(
                {"self": route("membership-grant", data["id"])},
                {
                    "revoke-grant": mutation(
                        "revoke-membership-grant",
                        route("membership-grant", data["id"]),
                        proof=True,
                        method="DELETE",
                    ),
                    "replace-grant": mutation(
                        "replace-membership-grant",
                        route("membership-grant-replacement", data["id"]),
                        proof=True,
                        method="POST",
                    ),
                },
            ),
        ),
        target=f"membership-grant:{grant.pk}",
        status=status,
    )


def plan_or_404(key):
    return get_object_or_404(SubscriptionPlan, key=key)


def translate_model_error(error):
    if isinstance(error, DjangoValidationError):
        return ValidationError(
            error.message_dict if hasattr(error, "message_dict") else error.messages
        )
    if isinstance(error, (OperationConflictError, ProtectedError, StaleGrantError)):
        return Conflict()
    return ValidationError("The operation conflicts with existing data.")


class Conflict(APIException):
    status_code = 409
    default_detail = "The operation conflicts with current data."


class PlanListView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_plans",
        responses={200: PlanSerializer(many=True), **problem_responses(403, 406)},
    )
    def get(self, request):
        rows = SubscriptionPlan.objects.order_by("priority", "pk")[:100]
        return Response(
            present(
                request,
                PlanSerializer(rows, many=True).data,
                lambda _: controls(
                    {
                        "self": route("membership-plans"),
                        "matrix": route("membership-matrix"),
                        "plan": route("membership-plan", "sample").replace(
                            "sample/", "{key}/"
                        ),
                    },
                    {
                        "create-plan": mutation(
                            "create-membership-plan", route("membership-plans")
                        )
                    },
                ),
            )
        )

    @extend_schema(
        operation_id="v2_create_membership_plan",
        request=PlanInput,
        responses={201: PlanSerializer, **problem_responses(400, 403, 409)},
    )
    @transaction.atomic
    def post(self, request):
        lock_plan_catalog()
        serializer = PlanInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        if SubscriptionPlan.objects.filter(
            key=serializer.validated_data["key"]
        ).exists():
            raise Conflict()
        if SubscriptionPlan.objects.filter(
            priority=serializer.validated_data["priority"]
        ).exists():
            raise Conflict()
        try:
            with transaction.atomic():
                plan = SubscriptionPlan.objects.create(**serializer.validated_data)
        except (DjangoValidationError, IntegrityError) as error:
            raise translate_model_error(error) from error
        response = plan_response(request, plan)
        response.status_code = 201
        response["Location"] = route("membership-plan", plan.key)
        return response


class PlanDetailView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_plan",
        responses={200: PlanSerializer, **problem_responses(403, 404)},
    )
    def get(self, request, key):
        return plan_response(request, plan_or_404(key))

    @extend_schema(
        operation_id="v2_update_membership_plan",
        request=PlanUpdateInput,
        responses={200: PlanSerializer, **problem_responses(400, 403, 404, 412, 428)},
    )
    @transaction.atomic
    def patch(self, request, key):
        lock_plan_catalog()
        plan = get_object_or_404(SubscriptionPlan.objects.select_for_update(), key=key)
        require_current(request, plan_response(request, plan))
        serializer = PlanUpdateInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        for field, value in serializer.validated_data.items():
            setattr(plan, field, value)
        try:
            plan.save()
        except DjangoValidationError as error:
            raise translate_model_error(error) from error
        return plan_response(request, plan)

    @extend_schema(
        operation_id="v2_delete_membership_plan",
        responses={204: None, **problem_responses(400, 403, 404, 409, 412, 428)},
    )
    @transaction.atomic
    def delete(self, request, key):
        lock_plan_catalog()
        plan = get_object_or_404(SubscriptionPlan.objects.select_for_update(), key=key)
        require_current(request, plan_response(request, plan))
        try:
            plan.delete()
        except (DjangoValidationError, ProtectedError) as error:
            raise translate_model_error(error) from error
        return Response(status=204)


class GrantListView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_grants",
        responses={200: GrantPageSerializer, **problem_responses(400, 403)},
    )
    def get(self, request):
        try:
            page_number = int(request.query_params.get("page", "1"))
            if page_number < 1:
                raise ValueError
        except ValueError:
            raise ValidationError("Invalid page.") from None
        query = request.query_params.get("search", "")
        if len(query) > 100:
            raise ValidationError("Search is too long.")
        rows = (
            MembershipGrant.objects.select_related("identity__user", "plan")
            .filter(identity__user__username__icontains=query)
            .order_by("-created_at", "-pk")
        )
        total = rows.count()
        items = rows[(page_number - 1) * 50 : page_number * 50]
        data = {
            "results": GrantSerializer(items, many=True).data,
            "total": total,
            "page": page_number,
            "page_size": 50,
        }
        links = {
            "self": request.get_full_path(),
            "members": route("membership-member-search") + "{?search}",
            "grant": route(
                "membership-grant", "00000000-0000-0000-0000-000000000000"
            ).replace("00000000-0000-0000-0000-000000000000/", "{id}/"),
        }
        if page_number > 1:
            params = request.query_params.copy()
            params["page"] = str(page_number - 1)
            links["prev"] = f"{request.path}?{params.urlencode()}"
        if page_number * 50 < total:
            params = request.query_params.copy()
            params["page"] = str(page_number + 1)
            links["next"] = f"{request.path}?{params.urlencode()}"
        response = Response(
            present(
                request,
                data,
                lambda _: controls(
                    links,
                    {
                        "create-grant": mutation(
                            "create-membership-grant", route("membership-grants")
                        )
                    },
                ),
            )
        )
        if "next" in links or "prev" in links:
            response["Link"] = ", ".join(
                f'<{href}>; rel="{rel}"' for rel, href in links.items() if rel != "self"
            )
        return response

    @extend_schema(
        operation_id="v2_create_membership_grant",
        request=GrantInput,
        responses={
            201: GrantSerializer,
            200: GrantSerializer,
            **problem_responses(400, 403, 404, 409),
        },
    )
    def post(self, request):
        serializer = GrantInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        identity = get_object_or_404(
            User.objects.select_related("identity"), identity__pk=data.pop("identity")
        ).identity
        plan = plan_or_404(data.pop("plan"))
        try:
            grant, created = grant_membership(
                identity=identity, plan=plan, actor=request.user.identity, **data
            )
        except (DjangoValidationError, OperationConflictError) as error:
            raise translate_model_error(error) from error
        response = grant_response(request, grant, 201 if created else 200)
        if created:
            response["Location"] = route("membership-grant", grant.pk)
        return response


class GrantDetailView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_grant",
        responses={200: GrantSerializer, **problem_responses(403, 404)},
    )
    def get(self, request, grant_id):
        grant = get_object_or_404(
            MembershipGrant.objects.select_related("identity__user", "plan"),
            pk=grant_id,
        )
        return grant_response(request, grant)

    @extend_schema(
        operation_id="v2_revoke_membership_grant",
        request=None,
        responses={200: GrantSerializer, **problem_responses(403, 404, 412, 428)},
    )
    @transaction.atomic
    def delete(self, request, grant_id):
        grant = get_object_or_404(
            MembershipGrant.objects.select_related("identity__user", "plan"),
            pk=grant_id,
        )
        User.objects.select_for_update().get(pk=grant.identity.user_id)
        type(grant.identity).objects.select_for_update().get(pk=grant.identity_id)
        grant = (
            MembershipGrant.objects.select_for_update()
            .select_related("identity__user", "plan")
            .get(pk=grant_id)
        )
        require_current(request, grant_response(request, grant))
        updated = revoke_membership(
            grant=grant, actor=request.user.identity, expected_version=grant.version
        )
        return grant_response(request, updated)


class GrantReplaceView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_replace_membership_grant",
        request=GrantReplaceInput,
        responses={
            200: GrantSerializer,
            **problem_responses(400, 403, 404, 409, 412, 428),
        },
    )
    @transaction.atomic
    def post(self, request, grant_id):
        grant = get_object_or_404(
            MembershipGrant.objects.select_related("identity__user", "plan"),
            pk=grant_id,
        )
        User.objects.select_for_update().get(pk=grant.identity.user_id)
        type(grant.identity).objects.select_for_update().get(pk=grant.identity_id)
        grant = (
            MembershipGrant.objects.select_for_update()
            .select_related("identity__user", "plan")
            .get(pk=grant_id)
        )
        serializer = GrantReplaceInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        retry = MembershipGrant.objects.filter(
            operation_id=data["operation_id"]
        ).exists()
        if retry:
            if not request.headers.get("If-Match"):
                raise PreconditionRequired
        else:
            require_current(request, grant_response(request, grant))
        plan = plan_or_404(data.pop("plan"))
        try:
            _, replacement = replace_membership(
                grant=grant,
                actor=request.user.identity,
                expected_version=grant.version,
                plan=plan,
                **data,
            )
        except (
            DjangoValidationError,
            OperationConflictError,
            StaleGrantError,
        ) as error:
            raise translate_model_error(error) from error
        return grant_response(request, replacement)


class MemberSearchView(V2APIView):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_member_search",
        parameters=[OpenApiParameter("search", str, required=True)],
        responses={200: MemberSearchSerializer, **problem_responses(400, 403, 406)},
    )
    def get(self, request):
        query = request.query_params.get("search", "").strip()
        if len(query) < 2 or len(query) > 100:
            raise ValidationError("Enter between 2 and 100 characters.")
        members = list(
            User.objects.filter(identity__isnull=False)
            .filter(
                Q(username__icontains=query)
                | Q(first_name__icontains=query)
                | Q(last_name__icontains=query)
            )
            .select_related("identity")
            .order_by("username", "pk")[:51]
        )
        data = {
            "results": [
                {
                    "id": member.identity.pk,
                    "name": member.get_full_name() or member.username,
                }
                for member in members[:50]
            ],
            "has_more": len(members) > 50,
        }
        return Response(
            present(request, MemberSearchSerializer(data).data, no_controls)
        )
