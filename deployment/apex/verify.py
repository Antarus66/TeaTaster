#!/usr/bin/env python3
"""Verify an apex redirect with synthetic requests and normal TLS validation.

Candidate: python3 deployment/apex/verify.py --candidate-domain d123.cloudfront.net --public-path /known.css
Public: python3 deployment/apex/verify.py --public-path /known.css [--permanent]
Use a currently verified public asset path. Commands perform network requests.
"""
import argparse
import ipaddress
import re
import subprocess
import socket
import sys

ROOT = 'https://www.teawheel.com/'


def request(family, scheme, method, path, address=None, host=None):
    args = ['curl', '--disable', '--globoff', f'-{family}', '--silent', '--show-error', '--max-time', '15',
            '--noproxy', '*', '--path-as-is', '--dump-header', '-', '--output', '/dev/null']
    args += ['--head'] if method == 'HEAD' else ['--request', method]
    if address:
        port = 443 if scheme == 'https' else 80
        target = f'[{address}]' if ':' in address else address
        args += ['--resolve', f'teawheel.com:{port}:{target}']
    if host:
        args += ['--header', f'Host: {host}']
    args.append(f'{scheme}://teawheel.com{path}')
    result = subprocess.run(args, capture_output=True, text=True, check=False)
    if result.returncode:
        raise RuntimeError(f'{scheme} IPv{family} {method}: curl failed ({result.returncode}): {result.stderr.strip()}')
    lines = result.stdout.splitlines()
    if sum(line.startswith("HTTP/") for line in lines) != 1:
        raise ValueError("ambiguous response headers")
    status = int(lines[0].split()[1])
    headers = {}
    for line in lines[1:]:
        if ':' in line:
            key, value = line.split(':', 1)
            headers.setdefault(key.lower(), []).append(value.strip())
    return status, headers


def native_address(value, version):
    address = ipaddress.ip_address(value)
    return address.version == version and not (version == 6 and address.ipv4_mapped is not None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ipv4', action='append', help='candidate IPv4 address, repeat for each A record')
    parser.add_argument('--ipv6', action='append', help='native IPv6 address, repeat for each AAAA record')
    parser.add_argument('--candidate-domain', help='CloudFront distribution hostname for preflight')
    parser.add_argument('--permanent', action='store_true', help='expect 301 rather than temporary 302')
    parser.add_argument('--public-path', required=True, help='known public path to check')
    opts = parser.parse_args()
    if not re.fullmatch(r'/[a-zA-Z0-9_./-]+', opts.public_path) or '..' in opts.public_path or '//' in opts.public_path:
        parser.error('expected a local public asset path without query or fragment')
    if bool(opts.ipv4) != bool(opts.ipv6):
        parser.error('supply both address families or neither')
    if opts.candidate_domain and not re.fullmatch(r'[a-z0-9-]+\.cloudfront\.net', opts.candidate_domain):
        parser.error('candidate domain must be a CloudFront distribution hostname')
    if opts.candidate_domain and (opts.ipv4 or opts.ipv6):
        parser.error('candidate domain cannot be combined with explicit addresses')
    for values, version in ((opts.ipv4, 4), (opts.ipv6, 6)):
        for value in values or []:
            try:
                if not native_address(value, version):
                    raise ValueError()
            except ValueError:
                parser.error(f'invalid IPv{version} address')
    expected = 301 if opts.permanent else 302
    failures = []
    endpoints = []
    for family, addresses in [(4, opts.ipv4), (6, opts.ipv6)]:
        if not addresses:
            try:
                af = socket.AF_INET if family == 4 else socket.AF_INET6
                answers = socket.getaddrinfo(opts.candidate_domain or 'teawheel.com', None, af)
                addresses = sorted({item[4][0] for item in answers if native_address(item[4][0], family)})
            except socket.gaierror as exc:
                failures.append(f'IPv{family} DNS: {exc}')
                addresses = []
            if not addresses:
                failures.append(f'IPv{family}: no native addresses, supply A and AAAA records explicitly')
        endpoints.extend((family, item) for item in addresses)
    for family, address in endpoints:
        print(f'Checking IPv{family} {address}')
        for scheme in ('http', 'https'):
            cases = [(method, path, False, None) for method in ('GET', 'HEAD') for path in ('/', opts.public_path)] + [
                     ('GET', '/?token=synthetic&next=https%3A%2F%2Fexample.invalid', False, None),
                     ('GET', '/accounts/github/login/callback/?code=synthetic', True, None),
                     ('GET', '/%61ccounts/github/login/callback/', True, None),
                     ('POST', '/', True, None), ('GET', '/', True, 'example.invalid')]
            for method, path, reject, host in cases:
                try:
                    status, headers = request(family, scheme, method, path, address, host)
                    if reject:
                        if not 400 <= status < 500 or 'location' in headers:
                            raise ValueError(f'expected 4xx without Location, received {status}')
                    else:
                        if status != expected or headers.get('location') != [ROOT]:
                            raise ValueError(f'expected {expected} and fixed Location, received {status}')
                        if headers.get('referrer-policy') != ['no-referrer']:
                            raise ValueError('missing Referrer-Policy no-referrer')
                        cache = 'max-age=300' if opts.permanent else 'no-store'
                        if headers.get('cache-control') != [cache]:
                            raise ValueError(f'expected Cache-Control {cache}')
                    print(f'PASS IPv{family} {scheme} {method} {path.split("?")[0]}')
                except (RuntimeError, AssertionError, ValueError, IndexError) as exc:
                    failures.append(f'IPv{family} {address} {scheme} {method} {path.split("?")[0]}: {exc}')
    result = subprocess.run(['curl', '--disable', '--globoff', '--silent', '--show-error', '--max-time', '15',
                             '--noproxy', '*', '--output', '/dev/null', '--write-out', '%{http_code}', ROOT],
                            capture_output=True, text=True, check=False)
    if result.returncode or result.stdout != '200':
        failures.append(f'www final response: curl={result.returncode} status={result.stdout}')
    else:
        print('PASS www final response 200')
    for failure in failures:
        print(f'FAIL {failure}', file=sys.stderr)
    return bool(failures)


if __name__ == '__main__':
    sys.exit(main())
