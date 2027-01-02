"""Check the media vocabulary independently of the schema generator."""

from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from tea.tests.fixtures import accepted_member, payload

VENDOR = "application/vnd.tea-taster+json"
SESSION = "/api/v2/session/"
TEAS = "/api/v2/teas/"
TASTINGS = "/api/v2/tastings/"


class NavigationTests(TestCase):
    def setUp(self):
        self.client = APIClient(HTTP_ACCEPT=VENDOR)
        self.owner = accepted_member("navigator")
        self.client.force_login(self.owner)

    def read(self, url):
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], VENDOR)
        self.assertIn("Accept", response["Vary"])
        self.assertIn("no-store", response["Cache-Control"])
        return response.json()

    @override_settings(PROVIDERS=("github",))
    def test_guest_and_owner_controls_are_disjoint(self):
        member = self.read(SESSION)
        self.assertEqual(member["_links"]["terms"]["href"], "/api/v2/account/terms/")
        self.assertEqual(
            set(member["_actions"]), {"create-tea", "save-tasting", "sign-out"}
        )
        self.assertEqual(
            set(member["_links"]),
            {
                "current-wheel",
                "wheel",
                "tea-types",
                "teas",
                "timeline",
                "tasting",
                "trash",
                "terms",
                "account",
                "membership",
            },
        )
        self.client.logout()
        guest = self.read(SESSION)
        self.assertEqual(set(guest["_links"]), {"current-wheel", "wheel"})
        self.assertEqual(set(guest["_actions"]), {"sign-in-github"})
        self.assertEqual(
            guest["_actions"]["sign-in-github"]["href"], "/accounts/github/login/"
        )
        self.assertEqual(self.client.post(TEAS, {}, format="json").status_code, 403)

    def test_tea_rows_bind_reviewed_variant_and_identity(self):
        fields = payload()["inline"]
        created = self.client.post(TEAS, fields, format="json")
        self.assertEqual(created.status_code, 201)
        path = created["Location"]
        item = self.client.get(path)
        key = str(item.json()["data"]["id"])
        default = self.client.get(path, HTTP_ACCEPT="application/json")
        self.assertEqual(default.json(), item.json()["data"])
        self.assertEqual(created["ETag"], item["ETag"])
        self.assertNotEqual(item["ETag"], default["ETag"])
        self.assertEqual(item["ETag"], self.client.head(path)["ETag"])
        page = self.read(TEAS)
        action = page["_items"][key]["_actions"]["archive"]
        self.assertEqual(action["validator"], item["ETag"])
        self.assertEqual(action["href"], path)
        self.assertEqual(action["requires"], ["csrf", "if-match"])
        stale = self.client.patch(
            path, action["values"], format="json", HTTP_IF_MATCH=default["ETag"]
        )
        self.assertEqual(stale.status_code, 412)
        self.assertEqual(stale["Content-Type"], "application/problem+json")
        self.assertNotIn("_actions", stale.json())
        updated = self.client.patch(
            path, action["values"], format="json", HTTP_IF_MATCH=action["validator"]
        )
        self.assertEqual(set(updated.json()["_actions"]), {"reactivate", "edit-tea"})
        self.assertFalse(self.read(TEAS)["_items"])

    def test_transitions_pin_proof_and_retract_unavailable_destinations(self):
        draft = payload()
        saved = self.client.post(TASTINGS, draft, format="json").json()
        detail = saved["_links"]["review"]["href"]
        key = str(saved["data"]["id"])
        record = self.read(detail)
        self.assertEqual(self.read(TASTINGS)["_items"][key]["_links"], saved["_links"])
        grant = record["_links"]["sharing"]["href"]
        self.assertEqual(set(self.read(grant)["_actions"]), {"enable-sharing"})
        issued = self.submit(self.client.get(grant), "enable-sharing")
        self.assertEqual(
            set(issued.json()["_actions"]), {"change-note-consent", "disable-sharing"}
        )
        token = issued.json()["data"]["path"].split("/")[-1]
        public = f"/api/v2/public/tastings/{token}/"
        projection = self.read(public)
        self.assertEqual(
            projection, {"data": projection["data"], "_links": {}, "_actions": {}}
        )
        self.assertNotIn(token, str(projection))
        action = record["_actions"]["move-to-trash"]
        state = self.client.get(action["href"])
        self.assertEqual(state["ETag"], action["validator"])
        trashed = self.submit(state, "move-to-trash")
        self.assertEqual(set(trashed.json()["_actions"]), {"restore"})
        for url in (detail, grant, public):
            self.assertEqual(self.client.get(url).status_code, 404)
        trash = self.read("/api/v2/trash/")
        self.assertEqual(
            trash["_items"][key]["_actions"]["restore"]["validator"], trashed["ETag"]
        )
        self.assertEqual(
            self.submit(trashed, "restore").json()["_links"]["review"]["href"], detail
        )
        self.assertEqual(set(self.read(grant)["_actions"]), {"enable-sharing"})
        self.assertFalse(self.read("/api/v2/trash/")["_actions"])
        padded = self.client.get(f"{TASTINGS}00{key}/state/")
        self.assertEqual(padded.json()["_links"]["self"]["href"], action["href"])
        self.assertEqual(padded["ETag"], self.client.get(action["href"])["ETag"])
        self.submit(padded, "move-to-trash")
        trash = self.read("/api/v2/trash/")
        purge = trash["_actions"]["purge"]
        body = {
            "ids": [int(key)],
            "entry_versions": {key: trash["data"]["results"][0]["entry_version"]},
        }
        response = self.client.post(purge["href"], body, format="json")
        self.assertEqual((response.status_code, response.content), (204, b""))
        replay = self.client.post(TASTINGS, draft, format="json")
        self.assertEqual(
            replay.json(), {"data": saved["data"], "_links": {}, "_actions": {}}
        )

    def submit(self, response, relation):
        action = response.json()["_actions"][relation]
        self.assertEqual(action["validator"], "self")
        result = self.client.patch(
            action["href"],
            action["values"],
            format="json",
            HTTP_IF_MATCH=response["ETag"],
        )
        self.assertEqual(result.status_code, 200)
        return result

    def test_collection_links_are_opaque_and_row_count_does_not_add_queries(self):
        from tea.features.collection.models import Tea, TeaType

        kind = TeaType.objects.first()
        self.client.force_authenticate(self.owner)
        Tea.objects.bulk_create(
            [Tea(owner=self.owner, type=kind, name=str(i)) for i in range(101)]
        )
        with self.assertNumQueries(1):
            first = self.client.get(TEAS + "?archived=false")
            records = first.json()
        self.assertEqual(len(records["_items"]), 100)
        link = records["_links"]["next"]["href"]
        self.assertEqual(first["Link"], f'<{link}>; rel="next"')
        more = self.read(link)
        self.assertEqual(len(more["_items"]), 1)
        self.assertNotIn("next", more["_links"])
        self.assertTrue(records["_items"].keys().isdisjoint(more["_items"]))

    def test_guest_wheel_version_and_authority(self):
        body = payload()
        self.client.logout()
        session = self.read(SESSION)
        current = self.read(session["_links"]["current-wheel"]["href"])
        version = self.read(current["_links"]["self"]["href"])
        self.assertEqual(current, version)
        self.assertEqual(version["data"]["id"], body["wheel"])
        self.assertFalse(version["_actions"])
        self.assertEqual(self.client.get("/api/v2/trash/").status_code, 403)
