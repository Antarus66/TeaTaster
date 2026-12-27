from django.urls import path

from .views import AccountDataView, ExportView

versioned = [
    path("account/", AccountDataView.as_view(), name="v2-account"),
    path("account/export/", ExportView.as_view(), name="v2-export-account"),
]
