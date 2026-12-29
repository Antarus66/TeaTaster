"""Synthetic Roles Anywhere references for isolated deployment checks."""


def journal_inputs():
    """Only the isolated runtime tests use real test certificates."""
    prefix = "arn:aws:rolesanywhere:eu-central-1:123456789012:"
    return {
        "TEA_JOURNAL_CLIENT": "tea-journal-0123456789abcdef",
        "TEA_JOURNAL_CERTIFICATE": "test-certificate-marker",
        "TEA_JOURNAL_PRIVATE_KEY": "test-private-marker",
        "TEA_JOURNAL_ROLE_ARN": "arn:aws:iam::123456789012:role/tea-journal",
        "TEA_JOURNAL_PROFILE_ARN": prefix
        + "profile/11111111-2222-4333-8444-555555555555",
        "TEA_JOURNAL_TRUST_ANCHOR_ARN": prefix
        + "trust-anchor/66666666-7777-4888-8999-aaaaaaaaaaaa",
    }
