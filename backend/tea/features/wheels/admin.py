from django import forms
from django.contrib import admin, messages
from django.contrib.admin.widgets import AutocompleteSelect
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.db.models import Exists, OuterRef
from django.forms.models import BaseInlineFormSet
from django.shortcuts import redirect
from django.urls import path

from tea.common.admin import InspectionAdmin

from .models import (
    Aroma,
    CatalogNode,
    Composition,
    Family,
    FamilyAroma,
    FamilyMembership,
    Head,
    Placement,
    Wheel,
    WheelVersion,
)
from .services import (
    choose_default,
    lock_head,
    publish,
    publish_wheel,
)
from .snapshots import source_id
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
                "choices. Save to republish TeaRoom assignments unless standalone."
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
        try:
            if request.method != "POST":
                return super().changeform_view(request, *args, **kwargs)
            with transaction.atomic():
                Head.objects.select_for_update().get(pk=1)
                list(Composition.objects.select_for_update().order_by("pk"))
                return super().changeform_view(request, *args, **kwargs)
        except (IntegrityError, ValidationError):
            self.message_user(
                request, "Check the family placement and order.", messages.ERROR
            )
            return redirect("../")

    def has_delete_permission(self, request, obj=None):
        return False


class PlacementInlineForms(BaseInlineFormSet):
    def delete_existing(self, obj, commit=True):
        if commit:
            obj.unplace()


class PlacementForm(forms.ModelForm):
    parent = forms.ModelChoiceField(
        queryset=Family.objects.all(),
        required=False,
        widget=AutocompleteSelect(Placement._meta.get_field("family"), admin.site),
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.parent_id:
            self.initial["parent"] = self.instance.parent.family_id

    def clean_parent(self):
        family = self.cleaned_data.get("parent")
        if not family:
            return None
        try:
            return Placement.objects.get(composition_id="TeaWheel", family=family)
        except Placement.DoesNotExist as error:
            raise ValidationError("Choose a parent from this composition.") from error


def editable_placement(family):
    targets = Placement.objects.filter(family=family).exclude(composition_id="TeaRoom")
    try:
        return targets.get()
    except Placement.DoesNotExist:
        return Placement(family=family, color=family.color, ring=family.ring)
    except Placement.MultipleObjectsReturned as exc:
        raise ValidationError("Choose one editable family placement.") from exc


class FamilyForm(forms.ModelForm):
    revision = forms.CharField(widget=forms.HiddenInput)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        target = editable_placement(self.instance)
        members = FamilyMembership.objects.filter(placement_id=target.pk)
        self.initial["revision"] = source_id(
            [
                target.pk,
                target.composition_id,
                list(
                    members.order_by("pk").values_list(
                        "pk",
                        "position",
                        "descriptor__key",
                        "labels",
                        "color",
                        "ring",
                        "retired",
                    )
                ),
            ]
        )

    def clean_revision(self):
        if self.cleaned_data["revision"] != self.initial["revision"]:
            raise ValidationError("Collection changed. Reload before editing.")
        return self.cleaned_data["revision"]


class MemberInlineForms(BaseInlineFormSet):
    @classmethod
    def get_default_prefix(cls):
        return "familyaroma_set"

    def __init__(self, *args, **kwargs):
        family = kwargs.get("instance")
        if family and family.pk:
            kwargs["instance"] = editable_placement(family)
        super().__init__(*args, **kwargs)

    def save_new(self, form, commit=True):
        if commit and not self.instance.pk:
            self.instance.save()
        return super().save_new(form, commit)

    def clean(self):
        super().clean()
        seen = set()
        positions = set()
        for form in self.forms:
            if form.errors or not form.cleaned_data or form.cleaned_data.get("DELETE"):
                continue
            identity = form.cleaned_data["aroma"].pk
            position = form.cleaned_data["position"]
            if identity in seen or position in positions:
                raise ValidationError("Choose distinct descriptors and positions.")
            seen.add(identity)
            positions.add(position)


class MemberForm(forms.ModelForm):
    aroma = forms.ModelChoiceField(
        queryset=Aroma.objects.filter(canonical=None, retired=False),
        widget=AutocompleteSelect(
            FamilyMembership._meta.get_field("descriptor"), admin.site
        ),
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance.pk:
            self.initial["aroma"] = self.instance.descriptor_id

    def clean_aroma(self):
        value = self.cleaned_data["aroma"]
        self.instance.descriptor = value
        return value


class AromaInline(admin.TabularInline):
    model = FamilyAroma
    form = MemberForm
    formset = MemberInlineForms
    fields = ("aroma", "position")
    extra = 1

    def __init__(self, parent_model, admin_site):
        super().__init__(Placement, admin_site)


class AromaAdmin(admin.ModelAdmin):
    search_fields = tuple(LANGUAGES)

    def get_queryset(self, request):
        return super().get_queryset(request).filter(canonical=None, retired=False)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class FamilyAdmin(CompositionAdmin):
    form = FamilyForm
    readonly_fields = ("node",)
    fields = ("node", "revision")
    inlines = [AromaInline]
    search_fields = tuple(LANGUAGES)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        if (
            obj
            and not obj.standalone
            and not Placement.objects.filter(
                family=obj, composition_id="TeaWheel"
            ).exists()
        ):
            return False
        return super().has_change_permission(request, obj)


class FamilyInline(admin.TabularInline):
    model = Placement
    extra = 1
    form = PlacementForm
    formset = PlacementInlineForms
    fields = ("family", "parent", "position")
    autocomplete_fields = ("family",)


class CollectionForm(forms.ModelForm):
    layout = forms.CharField(widget=forms.HiddenInput)
    revision = forms.IntegerField(widget=forms.HiddenInput, required=False)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["revision"].initial = self.instance.current_id
        placements = Placement.objects.filter(composition=self.instance)
        self.initial["layout"] = source_id(
            list(
                placements.order_by("pk").values_list(
                    "pk", "family__key", "parent_id", "position", "retired"
                )
            )
        )

    def clean(self):
        data = super().clean()
        if self.instance.current_id != data.get("revision") or self.initial[
            "layout"
        ] != data.get("layout"):
            raise ValidationError("Collection changed. Reload before editing.")
        return data


class CollectionAdmin(CompositionAdmin):
    form = CollectionForm
    readonly_fields = ("name", "current")
    inlines = [FamilyInline]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        if obj and obj.pk == "TeaRoom":
            return False
        return super().has_change_permission(request, obj)


class WheelAdmin(CompositionAdmin):
    list_display = ("name", "style", "artwork_version", "premium", "current", "default")
    list_select_related = ("current",)
    actions = ("publish_selected", "set_default")
    readonly_fields = (
        "key",
        "name",
        "style",
        "artwork_version",
        "premium",
        "composition",
        "current",
    )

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

    def has_add_permission(self, request):
        return False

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
    site.register(Composition, CollectionAdmin)
    site.register(Wheel, WheelAdmin)
