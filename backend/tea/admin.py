from django import forms
from django.contrib import admin

from .catalog import lock_head, publish
from .models import (
    CatalogNode,
    Head,
    ObservationGroup,
    Pick,
    Tasting,
    Tea,
    TeaType,
    WheelVersion,
)


class CatalogForm(forms.ModelForm):
    revision = forms.IntegerField(widget=forms.HiddenInput)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["revision"].initial = Head.objects.get(pk=1).current_id
        self.fields["parent"].queryset = CatalogNode.objects.filter(
            kind="category"
        ).order_by("en")

    def clean(self):
        data = super().clean()
        # Django wraps the POST (validation and save) in the same transaction.
        lock_head(data.get("revision"))
        return data


@admin.register(CatalogNode)
class CatalogAdmin(admin.ModelAdmin):
    form = CatalogForm
    list_display = ("en", "ua", "parent", "position", "kind", "color", "retired")
    list_filter = ("kind", "retired")
    search_fields = ("en", "ua")
    actions = None

    def get_readonly_fields(self, request, obj=None):
        return ("kind",) if obj else ()

    def has_delete_permission(self, request, obj=None):
        return False

    def save_model(self, request, obj, form, change):
        publish(obj, form.cleaned_data["revision"])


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
