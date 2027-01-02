from django.apps import apps
from django.contrib import admin
from django.contrib.auth.models import User
from django.contrib.contenttypes.models import ContentType
from django.db.migrations.loader import MigrationLoader
from django.test import SimpleTestCase, TestCase
from django.urls import reverse

from tea import models
from tea.features.sharing.models import share_token

# Preserve registration order for new databases and Django admin.
MODEL_OWNERS = {
    "Identity": "accounts",
    "CatalogNode": "wheels",
    "Composition": "wheels",
    "CompositionVersion": "wheels",
    "Placement": "wheels",
    "MembershipArchive": "wheels",
    "WheelVersion": "wheels",
    "Head": "wheels",
    "WheelTranslation": "wheels",
    "SensoryDescriptor": "wheels",
    "Aroma": "wheels",
    "Family": "wheels",
    "Wheel": "wheels",
    "WheelFamily": "wheels",
    "FamilyMembership": "wheels",
    "FamilyAroma": "wheels",
    "WheelName": "wheels",
    "WheelOperation": "wheels",
    "DescriptorDecision": "wheels",
    "TeaType": "collection",
    "Tea": "collection",
    "Tasting": "tastings",
    "ObservationGroup": "tastings",
    "Pick": "tastings",
    "PurgedReceipt": "tastings",
    "ShareLink": "sharing",
    "RecoveryPosition": "retention",
    "RemovalEvent": "retention",
    "SubscriptionPlan": "memberships",
    "MembershipGrant": "memberships",
    "MembershipInvitation": "memberships",
    "InvitationProof": "memberships",
    "TermsReceipt": "accounts.terms",
    "TermsNoticeDismissal": "accounts.terms",
}
REGISTERED = [
    models.CatalogNode,
    models.TeaType,
    models.Tea,
    models.Tasting,
    models.ObservationGroup,
    models.Pick,
    models.WheelVersion,
    models.Aroma,
    models.Family,
    models.Composition,
    models.Wheel,
]


class DiscoveryTests(SimpleTestCase):
    def test_feature_ownership_and_public_imports(self):
        discovered = list(apps.get_app_config("tea").get_models())
        self.assertEqual([model.__name__ for model in discovered], list(MODEL_OWNERS))
        for model in discovered:
            owner = MODEL_OWNERS[model.__name__]
            self.assertEqual(model.__module__, f"tea.features.{owner}.models")
            self.assertIs(model, getattr(models, model.__name__))
            self.assertIs(model, apps.get_model("tea", model.__name__))

    def test_historical_default(self):
        migration = MigrationLoader(None).disk_migrations["tea", "0007_sharelink"]
        fields = dict(migration.operations[0].fields)
        self.assertIs(fields["token"].default, share_token)
        self.assertIs(models.share_token, share_token)
        self.assertIs(models.ShareLink._meta.get_field("token").default, share_token)

    def test_admin_registration(self):
        registered = [
            model for model in admin.site._registry if model._meta.app_label == "tea"
        ]
        self.assertEqual(registered, REGISTERED)


class AdministrationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.staff = User.objects.create_user("staff", is_staff=True)
        cls.admin = User.objects.create_superuser("admin")

    def test_unique_content_types_and_permissions(self):
        types = ContentType.objects.filter(app_label="tea")
        self.assertEqual(types.count(), len(MODEL_OWNERS))
        for name in MODEL_OWNERS:
            content_type = types.get(model=name.lower())
            permissions = content_type.permission_set.values_list("codename", flat=True)
            self.assertCountEqual(
                permissions,
                [
                    f"{verb}_{name.lower()}"
                    for verb in ("view", "add", "change", "delete")
                ],
            )

    def test_inspection_requires_superuser_and_rejects_writes(self):
        for model in (
            models.Tasting,
            models.ObservationGroup,
            models.Pick,
            models.WheelVersion,
        ):
            path = reverse(f"admin:{model._meta.db_table}_changelist")
            self.client.force_login(self.staff)
            self.assertEqual(self.client.get(path).status_code, 302)
            self.client.force_login(self.admin)
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200)
            policy = admin.site.get_model_admin(model)
            request = response.wsgi_request
            self.assertTrue(policy.has_view_permission(request))
            self.assertFalse(policy.has_add_permission(request))
            self.assertFalse(policy.has_change_permission(request))
            self.assertFalse(policy.has_delete_permission(request))

    def test_managed_types_and_protected_tea_owner(self):
        self.client.force_login(self.admin)
        add_type = reverse("admin:tea_teatype_add")
        self.assertEqual(
            self.client.post(add_type, {"name": "Custom"}).status_code, 302
        )
        kind = models.TeaType.objects.get(name="Custom")
        self.assertIn(
            {"id": kind.pk, "name": kind.name},
            self.client.get("/api/v1/tea-types/").json(),
        )
        tea = models.Tea.objects.create(name="First", owner=self.staff, type=kind)
        data = {"name": "Updated", "type": kind.pk, "owner": self.admin.pk}
        add_tea = reverse("admin:tea_tea_add")
        change = reverse("admin:tea_tea_change", args=[tea.pk])
        delete = reverse("admin:tea_tea_delete", args=[tea.pk])
        self.assertEqual(self.client.post(add_tea, data).status_code, 403)
        self.assertEqual(self.client.post(change, data).status_code, 302)
        self.assertEqual(self.client.post(delete, {"post": "yes"}).status_code, 403)
        tea.refresh_from_db()
        self.assertEqual(tea.name, "Updated")
        self.assertEqual(tea.owner, self.staff)

    def test_multiple_custom_nodes_have_no_seed_key(self):
        for i in range(2):
            models.CatalogNode.objects.create(
                en="Node", ua="Вузол", kind="leaf", position=i
            )
        self.assertEqual(models.CatalogNode.objects.filter(seed=None).count(), 2)
