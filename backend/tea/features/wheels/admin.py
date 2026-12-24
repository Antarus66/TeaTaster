from django import forms
from django.contrib import admin

from tea.models import CatalogNode, Head

from .services import lock_head, publish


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
        # Validate and save in the same Django admin transaction.
        lock_head(data.get("revision"))
        return data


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
