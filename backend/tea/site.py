from django.contrib.admin import AdminSite
from django.contrib.admin.apps import AdminConfig


class TeaAdmin(AdminSite):
    def has_permission(self, request):
        return super().has_permission(request) and request.user.is_superuser


class TeaAdminConfig(AdminConfig):
    default_site = "tea.site.TeaAdmin"
