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

        def complete(candidate):
            return {
                (m, path) for path, methods in candidate.items() for m in methods
            } == operations

        paths.update(wheels)
        self.assertTrue(complete(paths))
        for method, path in operations:
            wrong = deepcopy(paths)
            wrong[path].remove(method)
            self.assertFalse(complete(wrong))
            wrong[path].add("put")
            self.assertFalse(complete(wrong))
        self.assertFalse(complete(paths | {"/api/v2/logout/": {"post"}}))

    def test_exact_errors_and_targets(self):
        key = ("patch", "/api/v2/tastings/{id}/state/")
        operation = {
            "parameters": [
                {"name": name} for name in ("X-CSRFToken", "If-Match", "id")
            ],
            "responses": {
                code: {"content": {media: {}}}
                for code, media in matrix.response_keys()[key].items()
            },
            "requestBody": {"required": True, "content": {matrix.JSON: {}}},
        }
        responses = operation["responses"]
        responses["200"]["headers"] = {"ETag": {}}
        self.assertIsNone(matrix.check_resource(*key, operation))
        responses["404"]["content"] = {matrix.JSON: {}}
        self.assertEqual(matrix.check_resource(*key, operation), "response media")
        responses["302"] = {}
        self.assertEqual(matrix.check_resource(*key, operation), "response status")
