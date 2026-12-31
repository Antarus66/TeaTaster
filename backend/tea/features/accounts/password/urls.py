from django.urls import path

from . import views

urlpatterns = [
    path("signup/", views.SignupView.as_view(), name="v2-password-signup"),
    path("sign-in/", views.SignInView.as_view(), name="v2-password-login"),
    path("verify-email/", views.VerifyEmailView.as_view(), name="v2-password-verify"),
    path(
        "password-reset/",
        views.ResetRequestView.as_view(),
        name="v2-password-reset-request",
    ),
    path(
        "password-reset/confirm/",
        views.ResetPasswordView.as_view(),
        name="v2-password-reset",
    ),
    path(
        "reauthenticate/", views.PasswordProofView.as_view(), name="v2-password-proof"
    ),
]
