from django.contrib import admin

from .models import Tea, TeaType


class TeaAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "owner", "producer", "year", "archived_at")
    readonly_fields = ("owner",)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


def register_collection(site):
    site.register(TeaType)
    site.register(Tea, TeaAdmin)
