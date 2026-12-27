from copy import deepcopy
from unittest import TestCase

import resource_contract as matrix
import v2_contract


class ResourceTests(TestCase):
    def test_exact_matrix(self):
        keys = matrix.response_keys()
        self.assertEqual(len(keys), 18)
        paths = {item.path: set(item.methods) for item in matrix.RESOURCES}
        wheels = {matrix.PREFIX + route: {"get"} for route in v2_contract.WHEELS}
        operations = set(keys) | {("get", path) for path in wheels}

        paths.update(wheels)
        self.assertEqual(len(operations), 20)
        self.assertTrue(v2_contract.complete(paths, set()))
        for method, path in operations:
            wrong = deepcopy(paths)
            wrong[path].remove(method)
            self.assertFalse(v2_contract.complete(wrong, set()))
            wrong[path].add("put")
            self.assertFalse(v2_contract.complete(wrong, set()))
        self.assertFalse(
            v2_contract.complete(paths | {"/api/v2/logout/": {"post"}}, set())
        )

    def test_exact_errors_and_targets(self):
        key = ("patch", "/api/v2/tastings/{id}/state/")
        operation = {
            "parameters": [
                {"name": name} for name in ("X-CSRFToken", "If-Match", "id")
            ],
            "responses": {
                code: {
                    "content": {m: {} for m in matrix.media_set(media)},
                    "headers": {"Vary": {}},
                }
                for code, media in matrix.response_keys()[key].items()
            },
            "requestBody": {"required": True, "content": {matrix.JSON: {}}},
        }
        responses = operation["responses"]
        responses["200"]["headers"]["ETag"] = {}
        self.assertIsNone(matrix.check_resource(*key, operation))
        for kind in (matrix.JSON, matrix.VENDOR):
            del responses["200"]["content"][kind]
            self.assertEqual(matrix.check_resource(*key, operation), "response media")
            responses["200"]["content"][kind] = {}
        responses["404"]["content"] = {matrix.JSON: {}}
        self.assertEqual(matrix.check_resource(*key, operation), "response media")
        responses["302"] = {}
        self.assertEqual(matrix.check_resource(*key, operation), "response status")
