from django import forms
from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Exists, OuterRef
from django.shortcuts import redirect
from django.urls import path

from tea.common.admin import InspectionAdmin

from .models import (
    Aroma,
    CatalogNode,
    Family,
    FamilyAroma,
    Head,
    Wheel,
    WheelFamily,
    WheelVersion,
)
from .services import (
    choose_default,
    lock_head,
    publish,
    publish_wheel,
)
from .types import LANGUAGES
from .views import availability


class CatalogForm(forms.ModelForm):
    revision = forms.IntegerField(widget=forms.HiddenInput)

    class Meta:
        help_texts = {
            "standalone": "Use in composed wheels only. Exclude from Tea Room."
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for key, name in LANGUAGES.items():
            field = self.fields[key]
            field.label = name
            field.help_text = (
                "Check the meaning against the other names, ring, parent and nearby "
                "choices. Save to republish Tea Room and Lotus folio unless standalone."
            )
        self.fields["revision"].initial = Head.objects.get(pk=1).current_id
        self.fields["parent"].queryset = CatalogNode.objects.filter(
            kind="category", standalone=False
        ).order_by("en")

    def clean(self):
        data = super().clean()
        # Validate and save in the same Django admin transaction.
        lock_head(data.get("revision"))
        return data


class CatalogAdmin(admin.ModelAdmin):
    form = CatalogForm
    list_display = (*LANGUAGES, "parent", "position", "kind", "color", "retired")
    list_filter = ("kind", "retired", "standalone")
    search_fields = tuple(LANGUAGES)
    actions = None

    def get_readonly_fields(self, request, obj=None):
        return ("kind", "standalone") if obj else ()

    def has_delete_permission(self, request, obj=None):
        return False

    def changeform_view(self, request, *args, **kwargs):
        try:
            return super().changeform_view(request, *args, **kwargs)
        except ValidationError as error:
            # Publication failed after validation. The edit rolled back.
            self.message_user(request, " ".join(error.messages), messages.ERROR)
            return redirect(request.path)

    def save_model(self, request, obj, form, change):
        publish(obj, form.cleaned_data["revision"])


class CompositionAdmin(admin.ModelAdmin):
    """Keep edits and their inlines together with publication."""

    def changeform_view(self, request, *args, **kwargs):
        if request.method != "POST":
            return super().changeform_view(request, *args, **kwargs)
        with transaction.atomic():
            Head.objects.select_for_update().get(pk=1)
            return super().changeform_view(request, *args, **kwargs)

    def has_delete_permission(self, request, obj=None):
        return False


class AromaInline(admin.TabularInline):
    model = FamilyAroma
    extra = 1
    autocomplete_fields = ("aroma",)


class AromaAdmin(admin.ModelAdmin):
    search_fields = tuple(f"node__{key}" for key in LANGUAGES)

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("node__parent")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class FamilyAdmin(CompositionAdmin):
    readonly_fields = ("node",)
    inlines = [AromaInline]
    search_fields = tuple(f"node__{key}" for key in LANGUAGES)

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("node__parent")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        if obj and not obj.node.standalone:
            return False
        return super().has_change_permission(request, obj)


class FamilyInline(admin.TabularInline):
    model = WheelFamily
    extra = 1
    autocomplete_fields = ("family", "parent")


class WheelAdmin(CompositionAdmin):
    list_display = ("name", "style", "artwork_version", "premium", "current", "default")
    list_select_related = ("current",)
    actions = ("publish_selected", "set_default")
    inlines = [FamilyInline]

    def get_urls(self):
        return [
            path(
                "availability/",
                self.admin_site.admin_view(availability),
                name="tea_wheel_availability",
            ),
            *super().get_urls(),
        ]

    def get_queryset(self, request):
        default = Head.objects.filter(pk=1, default_wheel_id=OuterRef("pk"))
        return super().get_queryset(request).annotate(is_default=Exists(default))

    @admin.display(boolean=True)
    def default(self, obj):
        return obj.is_default

    def get_readonly_fields(self, request, obj=None):
        return ("key",) if obj else ()

    def has_change_permission(self, request, obj=None):
        if obj and obj.key in ("room", "lotus"):
            return False
        return super().has_change_permission(request, obj)

    @admin.action(permissions=["change"], description="Publish selected wheel")
    def publish_selected(self, request, queryset):
        self._perform(request, queryset, publish_wheel, "Wheel published.")

    @admin.action(permissions=["change"], description="Use as the default wheel")
    def set_default(self, request, queryset):
        self._perform(request, queryset, choose_default, "Default wheel updated.")

    def _perform(self, request, queryset, action, success):
        keys = list(queryset.values_list("pk", flat=True)[:2])
        if len(keys) != 1:
            self.message_user(request, "Select exactly one wheel.", messages.ERROR)
            return
        try:
            action(keys[0])
        except ValidationError as error:
            self.message_user(request, " ".join(error.messages), messages.ERROR)
        else:
            self.message_user(request, success, messages.SUCCESS)


def register_catalog(site):
    site.register(CatalogNode, CatalogAdmin)


def register_versions(site):
    site.register(WheelVersion, InspectionAdmin)
    site.register(Aroma, AromaAdmin)
    site.register(Family, FamilyAdmin)
    site.register(Wheel, WheelAdmin)
