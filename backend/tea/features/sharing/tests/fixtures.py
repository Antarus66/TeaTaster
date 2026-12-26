def issue_grant(client, path):
    return client.post(path, HTTP_IF_MATCH=client.get(path)["ETag"])


def purge_entry(client, pk):
    rows = client.get("/api/v1/trash/").json()["results"]
    entry = next(row for row in rows if row["id"] == pk)
    confirmation = {"ids": [pk], "entry_versions": {str(pk): entry["entry_version"]}}
    return client.post("/api/v1/trash/empty/", confirmation, format="json")
