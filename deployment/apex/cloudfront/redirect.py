"""Build offline CloudFront inputs for the bare domain only."""
from pathlib import Path
import re


FUNCTION_NAME = "teawheel-apex-redirect"
FUNCTION_CONFIG = {"Runtime": "cloudfront-js-2.0", "Comment": "Tea Wheel apex only"}


def viewer_code(*, permanent=False):
    source = Path(__file__).with_name("viewer.js").read_text()
    if type(permanent) is not bool or source.count("var permanent = false;") != 1:
        raise ValueError("Check redirect stage")
    if permanent:
        source = source.replace("var permanent = false;", "var permanent = true;")
    return source.encode("utf-8")


def _items(*items):
    return {"Quantity": len(items), "Items": list(items)}


def distribution(*, account, cert_arn):
    """Use the verified private, empty bucket in us-east-1 without OAI or OAC."""
    if not re.fullmatch(r"[0-9]{12}", account) or not re.fullmatch(
        rf"arn:aws:acm:us-east-1:{account}:certificate/"
        r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", cert_arn
    ):
        raise ValueError("Expected a matching us-east-1 certificate and account")
    return {
        "CallerReference": f"{FUNCTION_NAME}-{account}-v1",
        "Comment": "Tea Wheel apex redirect",
        "Enabled": True,
        "IsIPV6Enabled": True,
        "Aliases": _items("teawheel.com"),
        "Origins": _items({
            "Id": "deny",
            "DomainName": f"teawheel-apex-deny-{account}.s3.us-east-1.amazonaws.com",
            "S3OriginConfig": {"OriginAccessIdentity": ""},
        }),
        "DefaultCacheBehavior": {
            "TargetOriginId": "deny",
            "ViewerProtocolPolicy": "allow-all",
            "AllowedMethods": {**_items("GET", "HEAD"), "CachedMethods": _items("GET", "HEAD")},
            "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
            "FunctionAssociations": _items({
                "EventType": "viewer-request",
                "FunctionARN": f"arn:aws:cloudfront::{account}:function/{FUNCTION_NAME}",
            }),
        },
        "ViewerCertificate": {
            "ACMCertificateArn": cert_arn,
            "SSLSupportMethod": "sni-only",
            "MinimumProtocolVersion": "TLSv1.2_2021",
        },
    }
