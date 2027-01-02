from django.urls import path

from ..views.invitations import (
    InvitationAcceptView,
    InvitationDetailView,
    InvitationInspectView,
    InvitationIssueView,
    InvitationProofView,
    InvitationResendView,
)

versioned = [
    path(
        "admin/memberships/invitations/",
        InvitationIssueView.as_view(),
        name="v2-membership-invitation-issue",
    ),
    path(
        "admin/memberships/invitations/<uuid:invitation_id>/",
        InvitationDetailView.as_view(),
        name="v2-membership-invitation-detail",
    ),
    path(
        "admin/memberships/invitations/<uuid:invitation_id>/resend/",
        InvitationResendView.as_view(),
        name="v2-membership-invitation-resend",
    ),
    path(
        "membership-invitations/inspect/",
        InvitationInspectView.as_view(),
        name="v2-membership-invitation-inspect",
    ),
    path(
        "membership-invitations/proof/",
        InvitationProofView.as_view(),
        name="v2-membership-invitation-proof",
    ),
    path(
        "membership-invitations/accept/",
        InvitationAcceptView.as_view(),
        name="v2-membership-invitation-accept",
    ),
]
