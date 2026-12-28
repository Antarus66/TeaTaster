from django.urls import path

from .views import DismissNoticeView, TermsView

versioned = [
    path("account/terms/", TermsView.as_view(), name="v2-terms"),
    path(
        "account/terms/dismissals/",
        DismissNoticeView.as_view(),
        name="v2-dismiss-notice",
    ),
]
