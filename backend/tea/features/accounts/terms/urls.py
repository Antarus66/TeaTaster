from django.urls import path

from .views import TermsView

versioned = [path("account/terms/", TermsView.as_view(), name="v2-terms")]
