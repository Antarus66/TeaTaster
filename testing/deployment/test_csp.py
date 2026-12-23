from base64 import b64decode
from email.message import Message
import re
import unittest

from csp import HTML, MODES, NONCE, check_headers, fixtures, policy


class StyleContract(unittest.TestCase):
    def test_examples(self):
        for kind, values, expected in fixtures().values():
            valid = (kind in ("text/html", HTML) and len(values) == 1
                     and re.fullmatch(NONCE, values[0]))
            self.assertTrue((values[0] if valid else None) == expected)
            if expected:
                self.assertEqual(len(b64decode(expected, validate=True)), 16)
            for mode in MODES:
                response = Message()
                header = "Content-Security-Policy"
                response[header] = "frame-ancestors 'none'"
                response["X-Frame-Options"] = "DENY"
                response["X-Content-Type-Options"] = "nosniff"
                response["Referrer-Policy"] = "same-origin"
                response["Cache-Control"] = "private, no-store"
                response[header + ("-Report-Only" if mode == "report-only" else "")] = policy(expected)
                check_headers(response, mode, expected)
                response[header] = "default-src *"
                with self.assertRaises(AssertionError):
                    check_headers(response, mode, expected)
