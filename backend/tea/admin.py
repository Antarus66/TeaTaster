from django.contrib import admin

from .features.wheels.admin import CatalogAdmin
from .models import (
    CatalogNode,
    ObservationGroup,
    Pick,
    Tasting,
    Tea,
    TeaType,
    WheelVersion,
)

admin.site.register(CatalogNode, CatalogAdmin)
admin.site.register(TeaType)


@admin.register(Tea)
class TeaAdmin(admin.ModelAdmin):
    list_display = ("name", "type", "owner", "producer", "year", "archived_at")
    readonly_fields = ("owner",)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Tasting, ObservationGroup, Pick, WheelVersion)
class Inspection(admin.ModelAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
