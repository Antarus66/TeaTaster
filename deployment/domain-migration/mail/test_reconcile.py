import unittest

from reconcile import compare


class MailTest(unittest.TestCase):
    def test_empty_and_unknown(self):
        with self.assertRaises(ValueError):
            compare({}, {'INBOX': []})
        empty = {'INBOX': [], 'Sent': []}
        self.assertFalse(any(compare(empty, empty).values()))
        self.assertEqual(compare(empty, {'INBOX': []})['missing_folders'], 1)

    def test_resume_duplicates_and_late_mail(self):
        full = {'INBOX': ['a', 'a'], 'Sent': ['b']}
        partial = {'INBOX': ['a'], 'Sent': ['b']}
        self.assertEqual(compare(full, partial)['missing_messages'], 1)
        self.assertEqual(compare(full, full)['missing_messages'], 0)
        late = {'INBOX': ['a', 'a', 'late'], 'Sent': ['b']}
        self.assertEqual(compare(late, full)['missing_messages'], 1)
        self.assertEqual(compare(full, late)['destination_only'], 1)
        self.assertEqual(compare(late, late)['source_messages'], 4)
