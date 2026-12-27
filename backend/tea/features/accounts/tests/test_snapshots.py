from dataclasses import FrozenInstanceError
from datetime import UTC
from unittest import TestCase

from tea.features.accounts.snapshots import current_terms, notice


class NoticeTests(TestCase):
    def test_exact_lookup_and_immutable_terms(self):
        terms = current_terms()
        self.assertEqual([row.locale for row in terms], ["en", "ua", "cs"])
        for row in terms:
            self.assertIs(notice("terms", row.locale, row.version), row)
            self.assertIs(row.effective_at.tzinfo, UTC)
            self.assertRegex(row.digest, r"^[0-9a-f]{64}$")
            with self.assertRaises(FrozenInstanceError):
                row.version = "changed"
        self.assertEqual(terms[1].language, "uk")
        self.assertIn("lang=uk", terms[1].path)
        self.assertIsNone(notice("terms", "en", "missing"))
        self.assertIsNone(notice("terms", "unsupported"))
        self.assertIsNone(notice("unknown", "en"))
        self.assertFalse(notice("privacy", "en").requires_acceptance)
