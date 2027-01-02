from django.urls import path

from ..views import (
    GrantDetailView,
    GrantListView,
    GrantReplaceView,
    MemberSearchView,
    MembershipMatrixView,
    MembershipView,
    PlanDetailView,
    PlanListView,
)

versioned = [
    path(
        "admin/memberships/members/",
        MemberSearchView.as_view(),
        name="v2-membership-member-search",
    ),
    path(
        "admin/memberships/plans/", PlanListView.as_view(), name="v2-membership-plans"
    ),
    path(
        "admin/memberships/plans/<slug:key>/",
        PlanDetailView.as_view(),
        name="v2-membership-plan",
    ),
    path(
        "admin/memberships/grants/",
        GrantListView.as_view(),
        name="v2-membership-grants",
    ),
    path(
        "admin/memberships/grants/<uuid:grant_id>/",
        GrantDetailView.as_view(),
        name="v2-membership-grant",
    ),
    path(
        "admin/memberships/grants/<uuid:grant_id>/replacement/",
        GrantReplaceView.as_view(),
        name="v2-membership-grant-replacement",
    ),
    path("membership/", MembershipView.as_view(), name="v2-membership"),
    path(
        "admin/memberships/matrix/",
        MembershipMatrixView.as_view(),
        name="v2-membership-matrix",
    ),
]
