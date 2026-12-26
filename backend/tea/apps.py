from django.apps import AppConfig
from django.contrib.auth.signals import user_logged_in


class TeaConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "tea"

    def ready(self):
        from .features.accounts.services import provision_identity

        user_logged_in.connect(
            provision_identity, dispatch_uid="tea.accounts.provision_identity"
        )
