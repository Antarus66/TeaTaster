"""Exercise the HTTP boundary without publishing fixture routes."""

from urllib.parse import parse_qs, urlencode, urlsplit

from django.contrib.auth.models import User
from django.core import signing
from django.db import transaction
from django.http import Http404, HttpResponse
from django.shortcuts import get_object_or_404
from django.test import SimpleTestCase, TestCase, override_settings
from django.urls import path
from django.utils.timezone import now
from rest_framework import serializers
from rest_framework.exceptions import APIException, Throttled, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.test import APIClient

from config.conditions import conditional_response, require_current
from config.views import V2APIView
from tea.features.collection.models import Tea, TeaType

RESOURCE = "/api/v2/protocol/items/"
PAGES = "/api/v2/protocol/pages/"
PRIVATE = "private-synthetic-value"


def fixture_response(request, status=200):
    return HttpResponse(
        status=status,
        headers={"Cache-Control": "public, max-age=3600", "Vary": "Origin"},
    )


def outside_drf(request):
    return HttpResponse(
        PRIVATE,
        status=405,
        headers={"Allow": "GET, PATCH", "ETag": PRIVATE, "Location": PRIVATE},
    )


class FixtureConflict(APIException):
    status_code = 409
    problem_type = "draft-conflict"


class FixtureOutcomes(V2APIView):
    permission_classes = [AllowAny]

    def get(self, request, outcome):
        if outcome == "broken":
            raise RuntimeError(PRIVATE)
        if outcome == "throttled":
            raise Throttled(wait=7, detail=PRIVATE)
        if outcome == "invalid":
            raise ValidationError({PRIVATE: [PRIVATE]})
        raise Http404(PRIVATE)

    def post(self, request, outcome):
        if outcome == "conflict":
            raise FixtureConflict(PRIVATE)
        if outcome == "empty":
            return Response(status=204)
        receipt = {"id": 42, "draft_id": "a281fb86-82ca-457b-bd4b-f1475d495ad7"}
        if outcome == "created":
            return Response(receipt, status=201, headers={"Location": RESOURCE + "42/"})
        return Response(receipt)


class FixtureFields(serializers.Serializer):
    name = serializers.CharField()
    year = serializers.IntegerField(min_value=1, allow_null=True)


class FixtureItem(V2APIView):
    problem_fields = {"name", "year"}

    def item(self, request, pk, *, lock=False):
        rows = Tea.objects.filter(owner=request.user).select_related("type")
        if lock:
            rows = rows.select_for_update()
        return get_object_or_404(rows, pk=pk)

    def render_item(self, request, row):
        data = FixtureFields(row).data
        return conditional_response(
            request, data, target=request.path, generation=row.archived_at
        )

    def get(self, request, pk):
        return self.render_item(request, self.item(request, pk))

    @transaction.atomic
    def patch(self, request, pk):
        row = self.item(request, pk, lock=True)
        require_current(request, self.render_item(request, row))
        fields = FixtureFields(data=request.data, partial=True)
        fields.is_valid(raise_exception=True)
        for field, value in fields.validated_data.items():
            setattr(row, field, value)
        row.save()
        if request.headers.get("X-Test-Fail"):
            raise RuntimeError(PRIVATE)
        return self.render_item(request, row)


class RelatedItem(FixtureItem):
    def render_item(self, request, row):
        data = {**FixtureFields(row).data, "type_name": row.type.name}
        return conditional_response(request, data, target=request.path)


class FixturePages(V2APIView):
    def get(self, request):
        query = request.query_params
        scope = query.get("q", "")
        signer = signing.Signer(salt=f"fixture:{request.user.pk}:{scope}")
        try:
            position = 1
            if "cursor" in query:
                (token,) = query.getlist("cursor")
                position = int(signer.unsign(token))
        except (ValueError, signing.BadSignature) as error:
            raise ValidationError("Invalid cursor") from error
        if position not in (1, 2, 3):
            raise ValidationError("Missing boundary")
        links = []
        for target, relation in ((position - 1, "prev"), (position + 1, "next")):
            if 1 <= target <= 3:
                params = urlencode({"q": scope, "cursor": signer.sign(str(target))})
                links.append(f'<{PAGES}?{params}>; rel="{relation}"')
        return Response({"results": [position]}, headers={"Link": ", ".join(links)})


urlpatterns = [
    path("api/v2/fixture/<int:status>/", fixture_response),
    path("api/v2/public/fixture/", fixture_response),
    path("api/v20/fixture/", fixture_response),
    path("static/fixture.txt", fixture_response),
    path("api/v2/protocol/items/<int:pk>/", FixtureItem.as_view()),
    path("api/v2/protocol/related/<int:pk>/", RelatedItem.as_view()),
    path("api/v2/protocol/pages/", FixturePages.as_view()),
    path("api/v2/protocol/outside/", outside_drf),
    path("api/v2/protocol/<str:outcome>/", FixtureOutcomes.as_view()),
]


@override_settings(ROOT_URLCONF=__name__)
class CacheBoundaryTests(SimpleTestCase):
    def assert_private(self, response):
        directives = set(response["Cache-Control"].split(", "))
        self.assertTrue({"private", "no-store"} <= directives)
        self.assertNotIn("public", directives)
        self.assertTrue({"Cookie", "Accept"} <= set(response["Vary"].split(", ")))

    def test_v2_success_denial_and_errors_override_public_caching(self):
        for status in (200, 204, 403, 404, 500):
            with self.subTest(status=status):
                response = self.client.get(f"/api/v2/fixture/{status}/")
                self.assertEqual(response.status_code, status)
                self.assert_private(response)
                self.assertIn("Origin", response["Vary"])
        self.assert_private(self.client.get("/api/v2/public/fixture/"))

    def test_v2_redirects_and_unknown_paths_are_private(self):
        redirect = self.client.get("/api/v2/fixture/200")
        self.assertEqual(redirect.status_code, 301)
        self.assertEqual(redirect["Location"], "/api/v2/fixture/200/")
        self.assert_private(redirect)
        missing = self.client.get("/api/v2/unknown/")
        self.assertEqual(missing.status_code, 404)
        self.assert_private(missing)

    def test_static_and_unrelated_prefixes_keep_their_own_policies(self):
        for url in ("/static/fixture.txt", "/api/v20/fixture/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response["Cache-Control"], "public, max-age=3600")
                self.assertEqual(response["Vary"], "Origin")


class LegacyCacheTests(TestCase):
    def test_v1_errors_admin_and_oauth_keep_their_own_format(self):
        response = self.client.get("/api/v1/public/tastings/missing/")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "Unavailable"})
        self.assertEqual(response["Content-Type"], "application/json")
        self.assertEqual(self.client.get("/admin/").status_code, 302)
        missing = self.client.post("/accounts/unknown/login/")
        self.assertEqual(missing.status_code, 404)
        self.assertTrue(missing["Content-Type"].startswith("text/html"))

    def test_private_redirects_denials_and_public_errors_keep_v1_policy(self):
        for url, status in (
            ("/api/v1/teas", 301),
            ("/api/v1/teas/", 403),
            ("/api/v1/session/", 200),
            ("/api/v1/wheels/999999/", 404),
            ("/api/v1/public/tastings/missing/", 404),
        ):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, status)
                self.assertIn("no-store", response["Cache-Control"])
                if status in {200, 403}:
                    self.assertIn("Cookie", response["Vary"])


@override_settings(ROOT_URLCONF=__name__)
class ProtocolTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client.force_login(self.owner)
        self.row = Tea.objects.create(
            owner=self.owner, name="Test", type=TeaType.objects.first(), year=2000
        )
        self.url = f"{RESOURCE}{self.row.pk}/"
        self.tag = self.client.get(self.url)["ETag"]

    def problem(self, response, status, kind):
        self.assertEqual(response.status_code, status)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.assertIn("no-store", response["Cache-Control"])
        self.assertNotIn("ETag", response)
        self.assertNotIn("Location", response)
        self.assertNotIn(PRIVATE.encode(), response.content)
        body = response.json()
        self.assertEqual(body["type"], "urn:tea-taster:problem:" + kind)
        self.assertEqual(body["status"], status)
        self.assertTrue(body["title"] and body["detail"])
        self.assertFalse(set(body) - {"type", "status", "title", "detail", "errors"})
        return body

    def update(self, tag=None, **headers):
        if tag is not None:
            headers["HTTP_IF_MATCH"] = tag
        return self.client.patch(
            self.url, {"year": 2025}, content_type="application/json", **headers
        )

    def test_create_replay_empty_and_conflict(self):
        post = self.client.post
        created = post("/api/v2/protocol/created/")
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created["Location"], RESOURCE + "42/")
        replay = post("/api/v2/protocol/replay/")
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), created.json())
        self.assertNotIn("Location", replay)
        empty = post("/api/v2/protocol/empty/")
        self.assertEqual((empty.status_code, empty.content), (204, b""))
        self.assertNotIn("Content-Type", empty)
        self.problem(post("/api/v2/protocol/conflict/"), 409, "draft-conflict")

    def test_method_metadata_and_head_parity(self):
        get = self.client.get(self.url)
        head = self.client.head(self.url)
        self.assertEqual((head.status_code, head.content), (200, b""))
        for header in ("Content-Type", "Allow", "Accept-Patch", "ETag", "Vary"):
            self.assertEqual(head[header], get[header])
        options = self.client.options(self.url)
        self.assertEqual(options.status_code, 200)
        denied = self.client.delete(self.url)
        self.problem(denied, 405, "method-not-allowed")
        for response in (denied, options):
            self.assertEqual(response["Allow"], "GET, PATCH, HEAD, OPTIONS")
            self.assertEqual(response["Accept-Patch"], "application/json")

    def test_scoped_errors_and_negotiation(self):
        missing = self.problem(self.client.get("/api/v2/unknown/"), 404, "not-found")
        self.assertEqual(missing["title"], "Not Found")
        for token in ("missing", "trashed", "revoked"):
            response = self.client.get("/api/v2/protocol/" + token + "/")
            self.assertEqual(self.problem(response, 404, "not-found"), missing)
        for media in ("text/html", "application/xml", "application/problem+json"):
            response = self.client.get(self.url, HTTP_ACCEPT=media)
            self.problem(response, 406, "not-acceptable")
        response = self.client.patch(
            self.url, PRIVATE, content_type="text/plain", HTTP_IF_MATCH=self.tag
        )
        self.problem(response, 415, "unsupported-media-type")
        self.problem(self.client.get("/api/v2/protocol/broken/"), 500, "internal-error")
        self.problem(self.client.get("/api/v2/fixture/500/"), 500, "internal-error")
        outside = self.client.get("/api/v2/protocol/outside/")
        self.problem(outside, 405, "method-not-allowed")
        self.assertEqual(outside["Allow"], "GET, PATCH")
        throttled = self.client.get("/api/v2/protocol/throttled/")
        self.problem(throttled, 429, "too-many-requests")
        self.assertEqual(throttled["Retry-After"], "7")

    def test_invalid_input_includes_only_approved_field_pointers_and_codes(self):
        invalid = self.client.patch(
            self.url,
            {"year": PRIVATE, "name": PRIVATE},
            content_type="application/json",
            HTTP_IF_MATCH=self.tag,
        )
        problem = self.problem(invalid, 400, "invalid-input")
        self.assertEqual(problem["errors"], [{"pointer": "/year", "code": "invalid"}])
        self.problem(self.client.get("/api/v2/protocol/invalid/"), 400, "invalid-input")
        self.assertEqual(self.client.get(self.url)["ETag"], self.tag)

    def test_authorization_and_csrf_precede_proofs(self):
        guest = APIClient(enforce_csrf_checks=True)
        self.problem(guest.patch(self.url), 403, "forbidden")
        guest.force_login(self.owner)
        self.problem(guest.patch(self.url), 403, "forbidden")
        self.client.force_login(User.objects.create_user("other"))
        self.problem(self.update(), 404, "not-found")
        for proof in (None, self.tag, "*"):
            denied = self.update(proof, HTTP_X_SHARE_REVISION=PRIVATE)
            self.problem(denied, 404, "not-found")
        self.row.refresh_from_db()
        self.assertEqual(self.row.year, 2000)

    def test_target_identity_and_generation_bind_otherwise_equal_data(self):
        other = Tea.objects.create(
            owner=self.owner, name="Test", type=self.row.type, year=2000
        )
        other_url = f"{RESOURCE}{other.pk}/"
        self.assertEqual(
            self.client.get(other_url).json(), self.client.get(self.url).json()
        )
        wrong = self.client.get(other_url)["ETag"]
        self.assertNotEqual(wrong, self.tag)
        self.problem(self.update(wrong), 412, "precondition-failed")
        self.row.archived_at = now()
        self.row.save(update_fields=["archived_at"])
        self.assertEqual(
            self.client.get(other_url).json(), self.client.get(self.url).json()
        )
        self.assertNotEqual(self.client.get(self.url)["ETag"], self.tag)
        self.problem(self.update(self.tag), 412, "precondition-failed")
        self.row.refresh_from_db()
        self.assertEqual(self.row.year, 2000)

    def test_live_relation_revalidates_before_parsing_a_correction(self):
        self.url = self.url.replace("/items/", "/related/")
        observed = self.client.get(self.url)
        TeaType.objects.filter(pk=self.row.type_id).update(name="Renamed")
        changed = self.client.get(self.url)
        self.assertNotEqual(changed["ETag"], observed["ETag"])
        self.assertEqual(changed.json()["type_name"], "Renamed")
        stale = self.client.patch(
            self.url,
            "{",
            content_type="application/json",
            HTTP_IF_MATCH=observed["ETag"],
        )
        self.problem(stale, 412, "precondition-failed")
        self.assertEqual(self.client.get(self.url)["ETag"], changed["ETag"])
        self.row.refresh_from_db()
        self.assertEqual(self.row.year, 2000)

    def test_selected_representation_depends_on_actual_rendering(self):
        pretty = {"HTTP_ACCEPT": "application/json; indent=4"}
        response = self.client.get(self.url, **pretty)
        self.assertNotEqual(response.content, self.client.get(self.url).content)
        self.assertNotEqual(response["ETag"], self.tag)
        self.assertIn("no-transform", response["Cache-Control"])
        self.assertEqual(response["ETag"], self.client.head(self.url, **pretty)["ETag"])
        self.problem(self.update(response["ETag"]), 412, "precondition-failed")
        self.problem(self.update(self.tag, **pretty), 412, "precondition-failed")
        self.assertEqual(self.client.get(self.url)["ETag"], self.tag)
        updated = self.update(response["ETag"], **pretty)
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated["ETag"], self.client.get(self.url, **pretty)["ETag"])

    def test_legacy_proof_rejected_on_creation(self):
        result = self.client.post(
            "/api/v2/protocol/created/", HTTP_X_SHARE_REVISION=PRIVATE
        )
        self.problem(result, 400, "invalid-input")

    def test_legacy_missing_invalid_and_stale_proofs_never_write(self):
        self.problem(self.update(), 428, "precondition-required")
        for legacy in (None, self.tag):
            result = self.update(legacy, HTTP_X_SHARE_REVISION=PRIVATE)
            self.problem(result, 400, "invalid-input")
        for malformed in ("*", "", "wrong", self.tag + " invalid"):
            self.problem(self.update(malformed), 400, "invalid-input")
        for stale in ("W/" + self.tag, '"stale"'):
            self.problem(self.update(stale), 412, "precondition-failed")
        self.assertEqual(self.client.get(self.url)["ETag"], self.tag)

    def test_strong_list_partial_update_and_atomic_rollback(self):
        failed = self.update(self.tag, HTTP_X_TEST_FAIL="1")
        self.problem(failed, 500, "internal-error")
        self.assertEqual(self.client.get(self.url)["ETag"], self.tag)
        updated = self.update('"unrelated,tag", W/"old", ' + self.tag)
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json(), {"name": "Test", "year": 2025})
        self.assertNotEqual(updated["ETag"], self.tag)
        self.problem(self.update(self.tag), 412, "precondition-failed")
        cleared = self.client.patch(
            self.url,
            {"year": None},
            content_type="application/json",
            HTTP_IF_MATCH=updated["ETag"],
        )
        self.assertEqual(cleared.json(), {"name": "Test", "year": None})
        denied = self.client.patch(
            self.url,
            {"name": None},
            content_type="application/json",
            HTTP_IF_MATCH=cleared["ETag"],
        )
        self.problem(denied, 400, "invalid-input")

    def test_scoped_links_are_relative_and_preserve_filters(self):
        scope = 'green & black, >; rel="next"'
        first = self.client.get(PAGES, {"q": scope})
        self.assertEqual(first.json(), {"results": [1]})
        self.assertNotIn('rel="prev"', first["Link"])
        links = first["Link"]
        second = links.split(">")[0].removeprefix("<")
        self.assertEqual(urlsplit(second).path, PAGES)
        self.assertFalse(urlsplit(second).netloc)
        self.assertEqual(parse_qs(urlsplit(second).query)["q"], [scope])
        middle = self.client.get(second)
        self.assertEqual(middle.json(), {"results": [2]})
        prev, following = middle["Link"].split(", ")
        self.assertIn('rel="prev"', prev)
        self.assertIn('rel="next"', following)
        back = self.client.get(prev.split(">")[0][1:])
        self.assertEqual(back.json(), first.json())
        last = self.client.get(following.split(">")[0][1:])
        self.assertEqual(last.json(), {"results": [3]})
        self.assertNotIn('rel="next"', last["Link"])
        signer = signing.Signer(salt=f"fixture:{self.owner.pk}:")
        for cursor in (signer.sign("9"), "https://example.invalid/", "//invalid/"):
            response = self.client.get(PAGES, {"cursor": cursor})
            self.problem(response, 400, "invalid-input")
        self.problem(self.client.get(second + "&q=other"), 400, "invalid-input")
        self.client.force_login(User.objects.create_user("other"))
        self.problem(self.client.get(second), 400, "invalid-input")
