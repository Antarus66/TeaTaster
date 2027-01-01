import contextlib
import io
import socket
import sys
import unittest
from unittest.mock import patch
import verify


class VerifyTest(unittest.TestCase):
    def run_check(self, permanent=False, bad_location=False, bad_www=False, tls_failure=False, missing_family=False, bad_cache=False, candidate=False, mapped=False, extra=()):
        calls = []
        def curl(args, **kwargs):
            calls.append(args)
            if '--write-out' in args:
                return type('Result', (), {'returncode': 0, 'stdout': '500' if bad_www else '200'})()
            if tls_failure and args[-1].startswith('https://teawheel.com'):
                return type('Result', (), {'returncode': 60, 'stdout': '', 'stderr': 'certificate failed'})()
            url = args[-1]
            denied = '/accounts/' in url or '/%61ccounts/' in url or 'POST' in args or 'Host: example.invalid' in args
            status = 400 if denied else (301 if permanent else 302)
            location = '' if denied else 'Location: ' + ('https://evil.invalid/' if bad_location else verify.ROOT) + '\r\n'
            headers = f'HTTP/1.1 {status} OK\r\n{location}Referrer-Policy: no-referrer\r\nCache-Control: ' + ('max-age=999' if bad_cache else ('max-age=300' if permanent else 'no-store')) + '\r\n\r\n'
            return type('Result', (), {'returncode': 0, 'stdout': headers, 'stderr': ''})()
        def dns(host, port, family):
            if missing_family and family == socket.AF_INET6:
                raise socket.gaierror('no AAAA')
            if mapped and family == socket.AF_INET6:
                return [(family, 0, 0, '', ('::ffff:192.0.2.1', 0))]
            if candidate:
                self.assertEqual(host, 'd123.cloudfront.net')
            return [(family, 0, 0, '', (addr, 0)) for addr in (['192.0.2.1', '192.0.2.2'] if family == socket.AF_INET else ['2001:db8::1'])]
        argv = ['verify.py', '--public-path', '/public.css'] + (['--permanent'] if permanent else []) + (['--candidate-domain', 'd123.cloudfront.net'] if candidate else [])
        argv.extend(extra)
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
        self.assertTrue(self.run_check(tls_failure=True)[0])
        self.assertTrue(self.run_check(missing_family=True)[0])
        self.assertTrue(self.run_check(permanent=True, bad_cache=True)[0])
        self.assertTrue(self.run_check(bad_cache=True)[0])

    def test_ipv4_mapped_address_cannot_prove_ipv6(self):
        result, calls = self.run_check(mapped=True)
        self.assertTrue(result)
        self.assertFalse(any('-6' in args for args in calls))
        with self.assertRaises(SystemExit):
            self.run_check(extra=['--ipv4', '192.0.2.1', '--ipv6', '::ffff:192.0.2.1'])

    def test_explicit_records_retain_apex_sni(self):
        result, calls = self.run_check(extra=[
            '--ipv4', '192.0.2.1', '--ipv6', '2001:db8::1', '--ipv6', '2001:db8::2',
        ])
        self.assertFalse(result)
        resolved = [a[a.index('--resolve') + 1] for a in calls if '--resolve' in a]
        self.assertEqual(len(resolved), 54)
        for address in ('[2001:db8::1]', '[2001:db8::2]', '192.0.2.1'):
            self.assertIn(f'teawheel.com:443:{address}', resolved)

    def test_candidate_distribution_dns(self):
        result, calls = self.run_check(candidate=True)
        self.assertFalse(result)
        self.assertTrue(all('--noproxy' in args for args in calls))
        self.assertTrue(any('teawheel.com:443:192.0.2.2' in args for args in calls))

    def test_reject_ambiguous_headers(self):
        with patch('verify.subprocess.run') as curl:
            curl.return_value.returncode = 0
            curl.return_value.stdout = 'HTTP/2 302\n\nHTTP/2 200\n'
            with self.assertRaises(ValueError):
                verify.request(4, 'https', 'HEAD', '/')

    def test_bad_candidate_is_rejected(self):
        with patch.object(sys, 'argv', ['verify.py', '--public-path', '/a.css', '--candidate-domain', 'example.invalid']), contextlib.redirect_stderr(io.StringIO()):
            with self.assertRaises(SystemExit):
                verify.main()


if __name__ == '__main__':
    unittest.main()
