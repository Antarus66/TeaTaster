from django.urls import path

from .views import MembershipMatrixView, MembershipView

versioned = [
    path("membership/", MembershipView.as_view(), name="v2-membership"),
    path(
        "admin/memberships/matrix/",
        MembershipMatrixView.as_view(),
        name="v2-membership-matrix",
    ),
]
