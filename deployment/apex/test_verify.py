import contextlib
import io
import socket
import sys
import unittest
from unittest.mock import patch
import verify


class VerifyTest(unittest.TestCase):
    def run_check(self, permanent=False, bad_location=False, bad_www=False):
        calls = []
        def curl(args, **kwargs):
            calls.append(args)
            if '--write-out' in args:
                return type('Result', (), {'returncode': 0, 'stdout': '500' if bad_www else '200'})()
            url = args[-1]
            denied = '/accounts/' in url or '/%61ccounts/' in url or 'POST' in args or 'Host: example.invalid' in args
            status = 400 if denied else (301 if permanent else 302)
            location = '' if denied else 'Location: ' + ('https://evil.invalid/' if bad_location else verify.ROOT) + '\r\n'
            headers = f'HTTP/1.1 {status} OK\r\n{location}Referrer-Policy: no-referrer\r\nCache-Control: ' + ('max-age=300' if permanent else 'no-store') + '\r\n\r\n'
            return type('Result', (), {'returncode': 0, 'stdout': headers, 'stderr': ''})()
        def dns(host, port, family):
            return [(family, 0, 0, '', (addr, 0)) for addr in (['192.0.2.1', '192.0.2.2'] if family == socket.AF_INET else ['2001:db8::1'])]
        argv = ['verify.py', '--public-path', '/public.css'] + (['--permanent'] if permanent else [])
        with patch.object(sys, 'argv', argv), patch('verify.subprocess.run', side_effect=curl), patch('verify.socket.getaddrinfo', side_effect=dns), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            result = verify.main()
        return result, calls

    def test_all_addresses_methods_and_protocols(self):
        result, calls = self.run_check()
        self.assertFalse(result)
        resolved = [a[a.index('--resolve') + 1] for a in calls if '--resolve' in a]
        self.assertEqual(len(resolved), 54)
        self.assertTrue(any('192.0.2.2' in v for v in resolved))
        self.assertTrue(any('[2001:db8::1]' in v for v in resolved))
        self.assertTrue(any('--head' in a and a[-1].endswith('/public.css') for a in calls))
        self.assertTrue(all('--path-as-is' in a for a in calls if '--resolve' in a))

    def test_permanent_and_failures(self):
        self.assertFalse(self.run_check(permanent=True)[0])
        self.assertTrue(self.run_check(bad_location=True)[0])
        self.assertTrue(self.run_check(bad_www=True)[0])


if __name__ == '__main__':
    unittest.main()
