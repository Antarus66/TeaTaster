import subprocess
import unittest

import redirect


ACCOUNT = "123456789012"
CERT = f"arn:aws:acm:us-east-1:{ACCOUNT}:certificate/12345678-1234-1234-1234-123456789abc"


class RedirectTest(unittest.TestCase):
    def test_viewer(self):
        for permanent in (False, True):
            with self.subTest(permanent=permanent):
                source = redirect.viewer_code(permanent=permanent)
                self.assertNotIn(b"console.", source)
                self.assertLessEqual(len(source), 10240)
                subprocess.run(["node", "-e", TEST, str(301 if permanent else 302)],
                               input=source, check=True)

    def test_distribution(self):
        config = redirect.distribution(account=ACCOUNT, cert_arn=CERT)
        self.assertEqual(config["Aliases"], {"Quantity": 1, "Items": ["teawheel.com"]})
        self.assertTrue(config["IsIPV6Enabled"])
        self.assertEqual(config["ViewerCertificate"]["ACMCertificateArn"], CERT)
        self.assertNotIn("Logging", config)
        self.assertNotIn("CacheBehaviors", config)
        self.assertEqual(config["Origins"], {"Quantity": 1, "Items": [{
            "Id": "deny", "DomainName": f"teawheel-apex-deny-{ACCOUNT}.s3.us-east-1.amazonaws.com",
            "S3OriginConfig": {"OriginAccessIdentity": ""},
        }]})
        behavior = config["DefaultCacheBehavior"]
        self.assertEqual(behavior["TargetOriginId"], "deny")
        self.assertEqual(behavior["ViewerProtocolPolicy"], "allow-all")
        self.assertEqual(behavior["AllowedMethods"]["Items"], ["GET", "HEAD"])
        self.assertNotIn("RealtimeLogConfigArn", behavior)
        self.assertNotIn("OriginRequestPolicyId", behavior)
        self.assertEqual(behavior["FunctionAssociations"], {"Quantity": 1, "Items": [{
            "EventType": "viewer-request",
            "FunctionARN": f"arn:aws:cloudfront::{ACCOUNT}:function/teawheel-apex-redirect",
        }]})

    def test_wrong_region_account_and_stage(self):
        for cert in (CERT.replace("east", "west"), CERT.replace(ACCOUNT, "000000000000")):
            with self.assertRaises(ValueError):
                redirect.distribution(account=ACCOUNT, cert_arn=cert)
        with self.assertRaises(ValueError):
            redirect.viewer_code(permanent="false")


TEST = r"""
const assert = require('assert').strict;
const source = require('fs').readFileSync(0, 'utf8');
const handler = require('vm').runInNewContext(source + '\nhandler', {
    console: {log: () => assert.fail('unexpected log')}
});
const expected = Number(process.argv[1]);
const host = {value: 'teawheel.com'};
function probe(uri, method, authority, protocol, allow) {
    const response = handler({request: {
        uri, method, headers: {host: authority, 'x-forwarded-proto': {value: protocol}},
        cookies: {session: {value: 'synthetic'}},
        querystring: {token: {value: 'synthetic'}, next: {value: 'https://example.invalid/'}}
    }});
    const headers = {
        'cache-control': {value: allow && expected === 301 ? 'max-age=300' : 'no-store'},
        'referrer-policy': {value: 'no-referrer'}
    };
    if (allow) {
        assert.equal(response.statusCode, expected);
        headers.location = {value: 'https://www.teawheel.com/'};
    } else {
        assert.ok(response.statusCode >= 400 && response.statusCode < 500, uri);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(response)), {statusCode: response.statusCode, headers});
}
for (const protocol of ['http', 'https']) {
    for (const method of ['GET', 'HEAD']) {
        for (const path of ['/', '/assets/tea.css', '/green%20tea']) {
            probe(path, method, host, protocol, true);
        }
        for (const path of ['/accounts/github/login/callback/', '/%61ccounts/google/',
             '/%256cogin', '/a%2fLOGIN', '/CALLBACK', '/auth', '/oauth2', '/login;id',
             '/%zz', '/a/../login', '/a%5ccallback', '//example.invalid']) {
            probe(path, method, host, protocol, false);
        }
        for (const value of [undefined, {value: 'www.teawheel.com'}, {value: 'teawheel.com.evil'},
                             {...host, multiValue: [host, host]}]) {
            probe('/', method, value, protocol, false);
        }
    }
    for (const method of ['POST', 'PUT', 'PATCH', 'OPTIONS', 'DELETE']) {
        probe('/', method, host, protocol, false);
    }
}
"""


if __name__ == "__main__":
    unittest.main()
