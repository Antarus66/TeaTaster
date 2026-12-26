def issue(client, path):
    return client.post(path, HTTP_IF_MATCH=client.get(path)["ETag"])
