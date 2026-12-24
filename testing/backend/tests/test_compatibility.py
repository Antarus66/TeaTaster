import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import compatibility as runtime


class CompatibilityTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)

    @patch.dict(
        os.environ,
        {
            "POSTGRES_PASSWORD": "existing-db",
            "GITHUB_SECRET": "provider-key",
            "COMPOSE_FILE": "compose.production.yaml",
            "COMPOSE_PROJECT_NAME": "developer",
        },
    )
    @patch("compatibility.subprocess.run")
    def test_isolation(self, execute):
        stack = runtime.IsolatedStack(self.root)
        other = runtime.IsolatedStack(self.root)
        self.assertNotEqual(stack.project, other.project)
        self.assertNotEqual(stack.password, other.password)
        stack.start_database()
        stack.manage("check")
        stack.close()
        for call in execute.call_args_list:
            command = call.args[0]
            self.assertEqual(
                command[:8],
                [
                    "docker",
                    "compose",
                    "--env-file",
                    os.devnull,
                    "-p",
                    stack.project,
                    "-f",
                    "compose.yaml",
                ],
            )
            env = call.kwargs["env"]
            self.assertNotIn("GITHUB_SECRET", env)
            self.assertNotIn("COMPOSE_FILE", env)
            self.assertEqual(env["POSTGRES_PASSWORD"], stack.password)
            self.assertNotEqual(env["POSTGRES_PASSWORD"], "existing-db")
            self.assertNotIn("--service-ports", command)
        self.assertEqual(command[-4:], ["down", "--volumes", "--rmi", "local"])

    def test_cleanup_on_command_failure(self):
        with patch.object(runtime.IsolatedStack, "compose") as compose:
            with self.assertRaises(RuntimeError), runtime.fresh_stack(self.root):
                raise RuntimeError
            compose.assert_called_with("down", "--volumes", "--rmi", "local")

    def test_missing_docker(self):
        with patch("compatibility.subprocess.run", side_effect=FileNotFoundError):
            stages = runtime.Run(self.root).run()
        self.assertEqual([s.name for s in stages], list(runtime.STAGES))
        self.assertTrue(all(s.outcome == "blocked" for s in stages))

    def test_unavailable_database(self):
        stack = runtime.Run(self.root)
        stack.stack = Mock()
        stack.stack.start_database.side_effect = subprocess.CalledProcessError(
            1, ["private"], output="secret", stderr="/public/tastings/token/"
        )
        stages = stack.run()
        self.assertEqual(stages[1].outcome, "fail")
        self.assertEqual(stages[-1].outcome, "pass")
        stack.stack.close.assert_called_once()
        self.assertNotIn("secret", repr(stages))
        self.assertNotIn("token", repr(stages))
        self.assertNotIn("private", repr(stages))

    def test_block_invalid_reference_before_docker(self):
        ref = self.root / "runtime.json"
        with patch("compatibility.subprocess.run") as execute:
            for data in ("{", "[]", "{}", '{"tests":[],"tests":[]}'):
                ref.write_text(data)
                stages = runtime.check(self.root, self.root)
                self.assertEqual(len(stages), len(runtime.STAGES))
                self.assertTrue(all(s.outcome == "blocked" for s in stages))
                self.assertEqual(ref.read_text(), data)
            execute.assert_not_called()
        with self.assertRaises(FileExistsError):
            runtime.capture(self.root, self.root)

    def test_migrations(self):
        migrations = self.root / "backend/tea/migrations"
        migrations.mkdir(parents=True)
        path = migrations / "0007_sharelink.py"
        path.write_text("# original")
        original = runtime.migration_inventory(self.root)
        stack = Mock(root=self.root)
        path.write_text("# modified")
        stage = runtime.replay(stack, {}, {"migrations": original})
        self.assertEqual(stage.outcome, "fail")
        self.assertIn(path.name, str(stage))
        stack.manage.assert_not_called()

    def test_changed_seed_ids(self):
        stack = Mock()
        stack.python.side_effect = [
            '{"identifiers":{"a":"key"}}',
            '{"identifiers":{"b":"key"}}',
        ]
        with self.assertRaises(ValueError):
            runtime.seed_inventory(stack)
        self.assertEqual(stack.manage.call_count, 2)

    def test_test_identity_and_status(self):
        report = {"count": 2, "tests": ["tea.a", "tea.c"], "failures": 0, "skips": 0}
        expected = {"tea.a"}
        self.assertEqual(runtime.compare_tests(report, expected).outcome, "pass")
        for mutation in [
            {"count": 3},
            {"tests": ["tea.a", "tea.a"]},
            {"tests": ["tea.b", "tea.c"]},
            {"failures": 1},
            {"skips": 1},
        ]:
            with self.subTest(change=mutation):
                result = runtime.compare_tests(report | mutation, expected)
                self.assertEqual(result.outcome, "fail")

    def test_relocation_maps(self):
        originals = ["tea.a", "tea.b"]
        path = self.root / "first.json"
        path.write_text('{"tea.a":"tea.new"}')
        self.assertEqual(
            runtime.moved_tests(self.root, originals), {"tea.new", "tea.b"}
        )
        second = self.root / "second.json"
        for changes in (
            {"tea.a": "tea.old"},
            {"tea.b": "tea.new"},
            {"tea.missing": "tea.c"},
            {"tea.b": "tea.a"},
        ):
            second.write_text(json.dumps(changes))
            with self.assertRaises(ValueError):
                runtime.moved_tests(self.root, originals)

    def test_relocated_test_runs_once(self):
        maps = self.root / "testing/backend/test_moves"
        maps.mkdir(parents=True)
        (maps / "feature.json").write_text('{"tea.a":"tea.new"}')
        report = {"count": 1, "tests": ["tea.new"], "failures": 0, "skips": 0}
        stack = Mock(root=self.root)

        def run(**changes):
            stack.python.return_value = json.dumps(report | changes)
            return runtime.check_suite(stack, {}, {"tests": ["tea.a"]}).outcome

        self.assertEqual(run(), "pass")
        self.assertEqual(run(skips=1), "fail")
        self.assertEqual(run(tests=["tea.a"]), "fail")
        self.assertEqual(run(tests=["tea.a", "tea.new"], count=2), "fail")

    def test_schema(self):
        original = {
            "required": ["a", "b"],
            "security": [{}],
            "components": {"Name": {}},
        }
        reordered = dict(reversed(original.items()))
        self.assertIsNone(runtime.changed_path(original, reordered))
        for mutation in (
            {"security": []},
            {"required": ["b", "a"]},
            {"components": {"Renamed": {}}},
            {"fields": {}},
        ):
            self.assertTrue(runtime.changed_path(original, original | mutation))
        self.assertTrue(runtime.changed_path(True, 1))
        private = {"paths": {"/public/tastings/token/": {}}}
        self.assertNotIn("token", runtime.changed_path(private, {"paths": {}}))

    def test_first_difference_preserves_private_locations(self):
        for left, right, expected in (
            ({"b": 1, "a": 2}, {"a": 2, "b": 1}, None),
            ({"z": 1}, {"a": 2, "z": 3}, "schema.a"),
            ([1], [True], "schema[0]"),
            ([1, 2], [2, 1], "schema[0]"),
            ([2, 1], [1], "schema"),
            (
                {"paths": {"/secret": {"get": [False]}}},
                {"paths": {"/secret": {"get": [True]}}},
                "schema.paths.operation[0].get[0]",
            ),
        ):
            self.assertEqual(runtime.changed_path(left, right), expected)
