from tea.features.accounts.snapshots import notice

TERMS = "/api/v2/account/terms/"
SESSION = "/api/v2/session/"
MEDIA = "application/vnd.tea-taster+json"


def agreement(locale="en"):
    document = notice("terms", locale)
    return {
        "kind": "terms",
        "locale": locale,
        "version": document.version,
        "digest": document.digest,
        "accepted": True,
    }


def complete_pending(test, client):
    if "_auth_user_id" not in client.session:
        response = client.post(TERMS, agreement(), content_type="application/json")
        test.assertEqual(response.status_code, 200)
        test.assertEqual(response.json()["state"], "current")
