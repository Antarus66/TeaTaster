"""Verify the published document without using the control builder."""

from django.test import SimpleTestCase
from drf_spectacular.generators import SchemaGenerator
from jsonschema import Draft4Validator

MEDIA = "application/vnd.tea-taster+json"
JSON = "application/json"
PROBLEM = "application/problem+json"


class MediaSchemaTests(SimpleTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.document = SchemaGenerator().get_schema(public=True)

    def validator(self, path, method="get", status="200"):
        operation = self.document["paths"]["/api/v2/" + path][method]
        schema = operation["responses"][status]["content"][MEDIA]["schema"]
        return Draft4Validator({"components": self.document["components"], **schema})

    def test_only_nonempty_v2_successes_offer_both_representations(self):
        variants = 0
        empty = 0
        for path, methods in self.document["paths"].items():
            for operation in methods.values():
                body = operation.get("requestBody", {})
                self.assertNotIn(MEDIA, body.get("content", {}))
                for code, response in operation["responses"].items():
                    content = response.get("content", {})
                    if path.startswith("/api/v1/"):
                        self.assertNotIn(MEDIA, content)
                    elif code == "204":
                        empty += 1
                        self.assertNotIn("content", response)
                    elif not code.startswith("2"):
                        self.assertEqual(list(content), [PROBLEM])
                    else:
                        variants += 1
                        self.assertEqual(set(content), {JSON, MEDIA})
                        self.assertNotEqual(
                            content[JSON]["schema"], content[MEDIA]["schema"]
                        )
                        self.assertTrue(response["headers"]["Vary"]["required"])
        self.assertEqual((variants, empty), (55, 5))
        dismissal = self.document["paths"]["/api/v2/account/terms/dismissals/"]
        self.assertIn("204", dismissal["post"]["responses"])

    def test_patch_targets_and_created_tea_require_strong_variant_tags(self):
        paths = self.document["paths"]
        for path in (
            "teas/{id}/",
            "tastings/{id}/",
            "tastings/{id}/state/",
            "tastings/{id}/sharing/",
        ):
            for method in ("get", "patch"):
                response = paths["/api/v2/" + path][method]["responses"]["200"]
                header = response["headers"]["ETag"]
                self.assertTrue(header["required"])
                tag = Draft4Validator(header["schema"])
                self.assertTrue(tag.is_valid('"strong"'))
                self.assertFalse(tag.is_valid('W/"weak"'))
        created = paths["/api/v2/teas/"]["post"]["responses"]["201"]
        self.assertTrue(created["headers"]["ETag"]["required"])
        self.assertTrue(created["headers"]["Location"]["required"])

    def test_state_binds_form_values_proof_and_links_to_the_current_state(self):
        validator = self.validator("tastings/{id}/state/")
        link = {"href": "/api/v2/tastings/3/state/"}
        restore = {
            **link,
            "method": "PATCH",
            "type": JSON,
            "input": "restore",
            "values": {"state": "active"},
            "requires": ["csrf", "if-match"],
            "validator": "self",
        }
        result = {
            "data": {"state": "trashed"},
            "_links": {"self": link},
            "_actions": {"restore": restore},
        }
        validator.validate(result)
        for invalid in (
            {"data": {"state": "active"}},
            {"_links": {"self": link, "review": link}},
            {"_actions": {}},
            {"_items": {}},
        ):
            self.assertFalse(validator.is_valid({**result, **invalid}))
        for invalid in (
            {"method": "POST"},
            {"input": "edit-metadata"},
            {"requires": ["csrf", "csrf"]},
            {"requires": ["csrf"]},
            {"values": {"state": "trashed"}},
            {"validator": '"other"'},
            {"href": ""},
        ):
            actions = {"restore": {**restore, **invalid}}
            self.assertFalse(validator.is_valid({**result, "_actions": actions}))

    def test_tea_page_has_explicit_per_target_proofs_and_closed_controls(self):
        validator = self.validator("teas/")
        tea = {
            "id": 8,
            "type": 2,
            "name": "Jade",
            "type_name": "Green",
            "archived_at": "2026-03-01T10:00:00Z",
        }
        target = {"href": "/api/v2/teas/8/"}
        edit = {
            **target,
            "method": "PATCH",
            "type": JSON,
            "input": "edit-tea",
            "values": {},
            "requires": ["csrf", "if-match"],
            "validator": '"tea-8"',
        }
        restore = {**edit, "input": "reactivate", "values": {"archive": False}}
        actions = {"edit-tea": edit, "reactivate": restore}
        row = {"_links": {"self": target}, "_actions": actions}
        page = {
            "data": {"results": [tea], "next": "opaque"},
            "_links": {
                "self": {"href": "/api/v2/teas/?archived=true"},
                "next": {"href": "/api/v2/teas/?archived=true&cursor=opaque"},
            },
            "_actions": {},
            "_items": {"8": row},
        }
        validator.validate(page)
        for invalid in (
            {"_links": {}},
            {"_actions": {**actions, "enable-sharing": edit}},
            {"_actions": {**actions, "edit-tea": {**edit, "validator": "self"}}},
            {"_actions": {**actions, "reactivate": {**restore, "values": {}}}},
        ):
            items = {"8": {**row, **invalid}}
            self.assertFalse(validator.is_valid({**page, "_items": items}))
        del page["_items"]
        self.assertFalse(validator.is_valid(page))

    def test_receipt_may_lose_its_review_link_but_never_gain_actions(self):
        receipt = {"id": 7, "draft_id": "2045ffc7-6e8a-48cb-965c-9e937edb36ad"}
        link = {"href": "/api/v2/tastings/7/"}
        result = {"data": receipt, "_links": {}, "_actions": {}}
        for status in ("200", "201"):
            validator = self.validator("tastings/", "post", status)
            validator.validate(result)
            validator.validate({**result, "_links": {"review": link}})
            self.assertFalse(validator.is_valid(receipt))
            self.assertFalse(validator.is_valid({**result, "_actions": {"edit": link}}))
            self.assertFalse(validator.is_valid({**result, "data": {"id": 7}}))
