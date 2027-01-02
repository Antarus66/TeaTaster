"""Private invitation endpoints use tokens in request bodies."""

import os
from datetime import timedelta
from urllib.parse import urlencode, urlsplit

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import (
    APIException,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from config.conditions import conditional_response, require_current
from config.contracts import problem_responses
from config.controls import controls, form, present, route
from config.views import V2APIView

from ..adapters.mail import InvitationMailUnavailableError
from ..models import MembershipInvitation, SubscriptionPlan
from ..serializers.invitations import (
    InvitationAcceptedSerializer,
    InvitationAcceptInput,
    InvitationIssueInput,
    InvitationListRowSerializer,
    InvitationListSerializer,
    InvitationPreviewSerializer,
    InvitationProofInput,
    InvitationProofResponseSerializer,
    InvitationReceiptSerializer,
    InvitationResendInput,
    InvitationRevokeInput,
    InvitationTokenInput,
)
from ..services import OperationConflictError
from ..services.invitations import (
    InvalidInvitationError,
    ProofRateLimitError,
    ProofRequiredError,
    accept_invitation,
    inspect_invitation,
    issue_invitation,
    resend_invitation,
    send_proof,
)
from ..views import ActiveAdministrator


class DeliveryUnavailable(APIException):
    status_code = 503
    default_detail = "Invitation delivery is unavailable."


class InvitationConflict(APIException):
    status_code = 409
    default_detail = "The invitation could not be completed."


class InvitationRateLimit(APIException):
    status_code = 429
    default_detail = "Try again later."


def _controls(data):
    return controls()


def _invitation_controls(data, request):
    if not request.user.is_authenticated:
        return controls()
    return controls(
        actions={
            "membership-invitation-proof": form(
                "membership-invitation-proof", route("membership-invitation-proof")
            ),
            "membership-invitation-accept": form(
                "membership-invitation-accept", route("membership-invitation-accept")
            ),
        }
    )


def _preview_response(request, invitation):
    data = InvitationPreviewSerializer(
        {
            "plan": invitation.plan.name,
            "duration_months": invitation.duration_months,
            "expires_at": invitation.expires_at,
        }
    ).data
    return Response(present(request, data, _invitation_controls, request))


def _response(request, serializer, data, status=200):
    return Response(present(request, serializer(data).data, _controls), status=status)


def _data(request, serializer):
    value = serializer(data=request.data)
    value.is_valid(raise_exception=True)
    return value.validated_data


def _origin():
    value = os.environ.get("PUBLIC_ORIGIN", "")
    url = urlsplit(value)
    if (
        url.scheme != "https"
        or not url.netloc
        or url.username
        or url.password
        or url.path not in ("", "/")
        or url.query
        or url.fragment
    ):
        raise DeliveryUnavailable
    return value.rstrip("/")


def _duration(months, locale):
    if months is None:
        return {"en": "Lifetime", "ua": "Назавжди", "cs": "Doživotně"}[locale]
    label = {"en": "months", "ua": "місяців", "cs": "měsíců"}[locale]
    return f"{months} {label}"


def _receipt(invitation):
    return {
        "id": invitation.pk,
        "state": "pending",
        "expires_at": invitation.expires_at,
    }


def _mail_problem(error):
    if isinstance(error, InvitationMailUnavailableError):
        raise DeliveryUnavailable from None
    if isinstance(error, OperationConflictError):
        raise InvitationConflict from None
    if isinstance(error, InvalidInvitationError):
        raise NotFound from None
    if isinstance(error, ProofRequiredError):
        raise PermissionDenied("Invitation proof is required.") from None
    if isinstance(error, ProofRateLimitError):
        raise InvitationRateLimit from None
    if isinstance(error, DjangoValidationError):
        raise ValidationError("The invitation is unavailable.") from None
    raise error


_ERRORS = (
    InvitationMailUnavailableError,
    OperationConflictError,
    InvalidInvitationError,
    ProofRequiredError,
    ProofRateLimitError,
    DjangoValidationError,
)


def _pending_invitation(request):
    value = request.session.get("membership_invitation")
    if not isinstance(value, str) or len(value) != 64:
        raise NotFound
    return value


class InvitationBase(V2APIView):
    allow_query = False

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        if request.query_params and not self.allow_query:
            raise PermissionDenied

    @property
    def default_response_headers(self):
        return {
            **super().default_response_headers,
            "Cache-Control": "private, no-store",
            "Referrer-Policy": "no-referrer",
        }


def _status(invitation, now):
    if invitation.grant_id:
        return "accepted"
    if invitation.revoked_at:
        return "revoked"
    return "expired" if invitation.expires_at <= now else "pending"


def _row(invitation):
    return InvitationListRowSerializer(
        {
            "id": invitation.pk,
            "email": invitation.email,
            "plan": invitation.plan.name,
            "duration_months": invitation.duration_months,
            "created_at": invitation.created_at,
            "expires_at": invitation.expires_at,
            "status": _status(invitation, timezone.now()),
        }
    ).data


def _detail_controls(data):
    target = route("membership-invitation-detail", data["id"])
    actions = {}
    if data["status"] == "pending":
        actions["revoke-membership-invitation"] = form(
            "revoke-membership-invitation", target, proof="self"
        )
        actions["resend-membership-invitation"] = form(
            "resend-membership-invitation",
            route("membership-invitation-resend", data["id"]),
        )
    return controls({"self": target}, actions)


def _detail_response(request, invitation):
    data = present(request, _row(invitation), _detail_controls)
    return conditional_response(
        request, data, target="invitation:" + str(invitation.pk)
    )


def _list_controls(data, request):
    target = route("membership-invitation-issue")
    links = {"self": target}
    if data["next"] is not None:
        query = {"page": data["next"]}
        if search := request.query_params.get("search"):
            query["search"] = search
        links["next"] = target + "?" + urlencode(query)
    items = {str(row["id"]): _detail_controls(row) for row in data["results"]}
    return {
        **controls(
            links,
            {
                "create-membership-invitation": form(
                    "create-membership-invitation", target
                )
            },
        ),
        "_items": items,
    }


class InvitationIssueView(InvitationBase):
    permission_classes = [ActiveAdministrator]
    allow_query = True

    @extend_schema(
        operation_id="v2_membership_invitations",
        responses={200: InvitationListSerializer, **problem_responses(400, 403, 406)},
    )
    def get(self, request):
        if set(request.query_params) - {"page", "search"}:
            raise ValidationError("Unsupported filter.")
        try:
            page = int(request.query_params.get("page", "1"))
        except ValueError:
            raise ValidationError("Invalid page.") from None
        search = request.query_params.get("search", "")
        if page < 1 or page > 10000 or len(search) > 100:
            raise ValidationError("Invalid filter.")
        rows = list(
            MembershipInvitation.objects.select_related("plan")
            .filter(email__icontains=search)
            .order_by("-created_at", "-id")[(page - 1) * 50 : page * 50 + 1]
        )
        data = {
            "results": [_row(row) for row in rows[:50]],
            "next": page + 1 if len(rows) > 50 else None,
        }
        response = Response(present(request, data, _list_controls, request))
        if data["next"] is not None:
            next_link = _list_controls(data, request)["_links"]["next"]["href"]
            response["Link"] = f'<{next_link}>; rel="next"'
        return response

    @extend_schema(
        operation_id="v2_issue_membership_invitation",
        request=InvitationIssueInput,
        responses={
            200: InvitationReceiptSerializer,
            201: InvitationReceiptSerializer,
            **problem_responses(400, 403, 406, 409, 415, 503),
        },
    )
    def post(self, request):
        if request.query_params:
            raise PermissionDenied
        data = _data(request, InvitationIssueInput)
        plan = get_object_or_404(SubscriptionPlan, key=data["plan"])
        deadline = (timezone.now() + timedelta(days=14)).date().isoformat()
        try:
            invite, created = issue_invitation(
                actor=request.user.identity,
                email=data["email"],
                plan=plan,
                duration_months=data["duration_months"],
                operation_id=data["operation_id"],
                origin=_origin(),
                locale=data["locale"],
                duration=_duration(data["duration_months"], data["locale"]),
                deadline=deadline,
                note=data.get("note", ""),
            )
        except _ERRORS as error:
            _mail_problem(error)
        response = _response(
            request,
            InvitationReceiptSerializer,
            _receipt(invite),
            status=201 if created else 200,
        )
        if created:
            response["Location"] = route("membership-invitation-detail", invite.pk)
        return response


class InvitationDetailView(InvitationBase):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_membership_invitation",
        responses={
            200: InvitationListRowSerializer,
            **problem_responses(403, 404, 406),
        },
    )
    def get(self, request, invitation_id):
        invitation = get_object_or_404(
            MembershipInvitation.objects.select_related("plan"), pk=invitation_id
        )
        return _detail_response(request, invitation)

    @extend_schema(
        operation_id="v2_revoke_membership_invitation",
        request=InvitationRevokeInput,
        responses={
            200: InvitationListRowSerializer,
            **problem_responses(400, 403, 404, 406, 409, 412, 415, 428),
        },
    )
    @transaction.atomic
    def patch(self, request, invitation_id):
        invitation = get_object_or_404(
            MembershipInvitation.objects.select_for_update(of=("self",)).select_related(
                "plan"
            ),
            pk=invitation_id,
        )
        require_current(request, _detail_response(request, invitation))
        _data(request, InvitationRevokeInput)
        if invitation.grant_id:
            raise InvitationConflict
        if not invitation.revoked_at:
            invitation.revoked_at = timezone.now()
            invitation.save(update_fields=["revoked_at"])
        return _detail_response(request, invitation)


class InvitationResendView(InvitationBase):
    permission_classes = [ActiveAdministrator]

    @extend_schema(
        operation_id="v2_resend_membership_invitation",
        request=InvitationResendInput,
        responses={
            200: InvitationReceiptSerializer,
            **problem_responses(400, 403, 404, 406, 415, 503),
        },
    )
    def post(self, request, invitation_id):
        data = _data(request, InvitationResendInput)
        invite = get_object_or_404(MembershipInvitation, pk=invitation_id)
        try:
            invite = resend_invitation(
                actor=request.user.identity,
                invitation_id=invite.pk,
                origin=_origin(),
                locale=data["locale"],
                duration=_duration(invite.duration_months, data["locale"]),
                deadline=invite.expires_at.date().isoformat(),
                note=data.get("note", ""),
            )
        except _ERRORS as error:
            _mail_problem(error)
        return _response(request, InvitationReceiptSerializer, _receipt(invite))


class InvitationInspectView(InvitationBase):
    permission_classes = [AllowAny]
    terms_exempt = True

    def check_permissions(self, request):
        super().check_permissions(request)
        if request.method == "POST":
            SessionAuthentication().enforce_csrf(request)

    @extend_schema(
        operation_id="v2_resume_membership_invitation",
        responses={
            200: InvitationPreviewSerializer,
            **problem_responses(403, 404, 406),
        },
    )
    def get(self, request):
        digest = _pending_invitation(request)
        invite = (
            MembershipInvitation.objects.select_related("plan")
            .filter(
                token_hash=digest,
                grant__isnull=True,
                revoked_at__isnull=True,
                expires_at__gt=timezone.now(),
                plan__is_active=True,
            )
            .first()
        )
        if invite is None:
            raise NotFound
        return _preview_response(request, invite)

    @extend_schema(
        operation_id="v2_inspect_membership_invitation",
        request=InvitationTokenInput,
        responses={
            200: InvitationPreviewSerializer,
            **problem_responses(400, 403, 404, 406, 415),
        },
    )
    def post(self, request):
        data = _data(request, InvitationTokenInput)
        try:
            invite = inspect_invitation(data["token"])
        except _ERRORS as error:
            _mail_problem(error)
        request.session["membership_invitation"] = invite.token_hash
        return _preview_response(request, invite)


class InvitationProofView(InvitationBase):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        operation_id="v2_request_membership_invitation_proof",
        request=InvitationProofInput,
        responses={
            200: InvitationProofResponseSerializer,
            **problem_responses(400, 403, 404, 406, 415, 429, 503),
        },
    )
    def post(self, request):
        data = _data(request, InvitationProofInput)
        try:
            send_proof(
                token_digest=_pending_invitation(request),
                identity=request.user.identity,
                session_key=request.session.session_key,
                locale=data["locale"],
            )
        except _ERRORS as error:
            _mail_problem(error)
        return _response(request, InvitationProofResponseSerializer, {"state": "sent"})


class InvitationAcceptView(InvitationBase):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        operation_id="v2_accept_membership_invitation",
        request=InvitationAcceptInput,
        responses={
            200: InvitationAcceptedSerializer,
            **problem_responses(400, 403, 404, 406, 415),
        },
    )
    def post(self, request):
        data = _data(request, InvitationAcceptInput)
        if data["identity"] != request.user.identity.pk:
            raise PermissionDenied
        try:
            grant, created = accept_invitation(
                token_digest=_pending_invitation(request),
                identity=request.user.identity,
                session_key=request.session.session_key,
                code=data.get("code"),
            )
        except _ERRORS as error:
            _mail_problem(error)
        return _response(
            request,
            InvitationAcceptedSerializer,
            {"plan": grant.plan.name, "ends_at": grant.ends_at, "created": created},
        )
