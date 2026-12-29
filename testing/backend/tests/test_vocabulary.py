from unittest import TestCase

from vocabulary import reconcile


class VocabularyComparisonTests(TestCase):
    def test_detects_role_drift_and_lost_dormant_work(self):
        nodes = [{"kind": "category", "id": 1}, {"kind": "leaf", "id": 2}]
        links = [(1, 2, 0, "Czech")]
        reconcile(nodes, [1], [2], [2], links, links)
        for family, leaves, picks, actual in (
            ([4], [2], [2], links),
            ([1], [3], [2], links),
            ([1], [2], [1], links),
            ([1], [2], [2], []),
            ([1], [2], [2], links * 2),
            ([1], [2], [2], [(1, 2, 0, "Changed")]),
        ):
            with self.assertRaises(ValueError):
                reconcile(nodes, family, leaves, picks, actual, links)

    def test_population_comparison_rejects_lost_coverage(self):
        from upgrade import compare

        original = {
            "tea.WheelTranslation": [{"version_id": 1, "labels": {"2": "Limetka"}}],
            "tea.WheelVersion": [{"id": 1, "root": {"children": [{"id": "2"}]}}],
            "auth.Permission": [{"codename": "view_aroma", "content_type_id": 1}],
        }
        compare(original, original)
        for key in original:
            with self.subTest(key=key), self.assertRaises(ValueError):
                compare(original, original | {key: []})
        altered = [{"id": 1, "root": {"children": [{"id": "3"}]}}]
        with self.assertRaises(ValueError):
            compare(original, original | {"tea.WheelVersion": altered})
