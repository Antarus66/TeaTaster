from urllib.parse import parse_qs, urlencode, urlsplit

from django.contrib.auth.models import User
from django.core import signing
from django.test import TestCase
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from rest_framework.request import Request
from rest_framework.test import APIRequestFactory

from tea.common.pagination import page, page_response
from tea.features.collection.models import Tea, TeaType

TEAS = "/api/v2/teas/"


class EntrySerializer(serializers.Serializer):
    id = serializers.IntegerField()


def target(link, relation):
    url, rel = link.split(">; ")
    if rel != f'rel="{relation}"' or not url.startswith("</api/v2/"):
        raise AssertionError("Unexpected pagination link")
    return url[1:]


class NavigationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user("test")
        cls.other = User.objects.create_user("other")
        kind = TeaType.objects.first()
        cls.ids = [
            row.pk
            for row in Tea.objects.bulk_create(
                [Tea(owner=cls.owner, type=kind, name="Tie") for _ in range(201)]
            )
        ]

    def read(self, url, *, user=None, scope="active", version="v2", order="name"):
        request = Request(APIRequestFactory().get(url))
        request.user = user or self.owner
        paginate = page
        if version == "v1":
            from protected.pagination import page as paginate

        return paginate(
            request,
            Tea.objects.filter(owner=request.user),
            EntrySerializer,
            order=order,
            scope=scope,
        )

    def test_scoped_navigation_traverses_ties_in_both_directions(self):
        for order, expected in (("name", self.ids), ("-name", self.ids[::-1])):
            url = TEAS + "?archived=true"
            ids = []
            for count in (100, 100, 1):
                response = self.read(url, scope="archived", order=order)
                rows = response.data["results"]
                self.assertEqual(len(rows), count)
                ids.extend(item["id"] for item in rows)
                if count == 100:
                    url = target(response["Link"], "next")
                    self.assertEqual(urlsplit(url).path, TEAS)
                    self.assertEqual(
                        parse_qs(urlsplit(url).query),
                        {"archived": ["true"], "cursor": [response.data["next"]]},
                    )
                else:
                    self.assertIsNone(response.data["next"])
                    self.assertNotIn("Link", response)
            self.assertEqual(ids, expected)

    def test_invalid_cursor_never_falls_back_to_first_page(self):
        first = self.read(TEAS)
        link = target(first["Link"], "next")
        for url, options in (
            (link + "&cursor=extra", {}),
            (link + "&archived=true", {}),
            (link + "changed", {}),
            (link.replace("teas/", "trash/"), {}),
            (link, {"scope": "archived"}),
            (link, {"user": self.other}),
            (link, {"version": "v1"}),
        ):
            with self.subTest(url=url, options=options):
                with self.assertRaises(ValidationError):
                    self.read(url, **options)
        Tea.objects.get(pk=self.ids[99]).delete()
        with self.assertRaises(ValidationError):
            self.read(link)

    def test_v1_cursor_bytes_and_body_only_navigation_survive(self):
        legacy = TEAS.replace("v2", "v1")
        signer = signing.Signer(salt=f"tea.list.v1.active.{self.owner.pk}")
        token = signer.sign(str(self.ids[99]))
        query = "?" + urlencode({"cursor": token})
        first = self.read(legacy, version="v1")
        self.assertEqual(first.data["next"], token)
        self.assertNotIn("Link", first)
        second = self.read(legacy + query, version="v1")
        self.assertEqual(second.data["results"][0]["id"], self.ids[100])
        with self.assertRaises(ValidationError):
            self.read(TEAS + query)

    def test_numbered_pages_preserve_encoded_filters_and_drop_end_links(self):
        route = "/api/v2/tastings/"
        filters = {
            "zone": "Europe/Prague",
            "name": 'Чай & Tea, >; rel="next"',
            "producer": "Hill + Lake",
            "rating": "3",
        }

        def timeline(number):
            url = route + "?" + urlencode({**filters, "page": number})
            request = Request(APIRequestFactory().get(url))
            data = {"total": 60, "aromas": [], "results": []}
            return page_response(request, data, page_number=number, page_size=20)

        for number, expected in (
            (1, [("next", 2)]),
            (2, [("prev", 1), ("next", 3)]),
            (3, [("prev", 2)]),
        ):
            links = timeline(number)["Link"].split(", ")
            for link, (relation, destination) in zip(links, expected, strict=True):
                url = urlsplit(target(link, relation))
                self.assertEqual(url.path, route)
                self.assertFalse(url.netloc or url.scheme or url.fragment)
                self.assertEqual(
                    parse_qs(url.query),
                    {
                        **{k: [v] for k, v in filters.items()},
                        "page": [str(destination)],
                    },
                )
