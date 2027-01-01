import unittest
import subprocess
import sys
from pathlib import Path

from reconcile import compare


class MailTest(unittest.TestCase):
    def test_empty_and_unknown(self):
        with self.assertRaises(ValueError):
            compare({}, {'INBOX': []})
        empty = {'INBOX': [], 'Sent': []}
        self.assertFalse(any(compare(empty, empty).values()))
        self.assertEqual(compare(empty, {'INBOX': []})['missing_folders'], 1)

    def test_destination_only_empty_folder_blocks(self):
        self.assertEqual(compare({'INBOX': []}, {'INBOX': [], 'Archive': []})['destination_only_folders'], 1)

    def test_invalid_folders_rejected(self):
        for invalid in ({'INBOX': [], 1: []}, {'INBOX': [], ' ': []}, {'INBOX': ['']}, {'INBOX': 'x'}):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                compare(invalid, {'INBOX': []})

    def test_cli_interrupted_and_late_items_block(self):
        script = str(Path(__file__).with_name('reconcile.py'))
        for data in ('{', '{"source":{"INBOX":["a","a"]},"destination":{"INBOX":["a"]}}', '{"source":{"INBOX":[]},"destination":{"INBOX":["late"]}}', '{"source":{"INBOX":[]},"destination":{"INBOX":[],"Archive":[]}}'):
            with self.subTest(data=data):
                result = subprocess.run([sys.executable, script], input=data, text=True, capture_output=True, check=False)
                self.assertNotEqual(result.returncode, 0)
                self.assertNotIn('Traceback', result.stderr)

    def test_resume_duplicates_and_late_mail(self):
        full = {'INBOX': ['a', 'a'], 'Sent': ['b']}
        partial = {'INBOX': ['a'], 'Sent': ['b']}
        self.assertEqual(compare(full, partial)['missing_messages'], 1)
        self.assertEqual(compare(full, full)['missing_messages'], 0)
        late = {'INBOX': ['a', 'a', 'late'], 'Sent': ['b']}
        self.assertEqual(compare(late, full)['missing_messages'], 1)
        self.assertEqual(compare(full, late)['destination_only'], 1)
        self.assertEqual(compare(late, late)['source_messages'], 4)
