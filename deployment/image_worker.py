"""Operations for a separate, disposable registration worker with an empty Docker daemon."""

import json
import re
import subprocess


class ImageWorker:
    def __init__(self, region, service):
        if not re.fullmatch(r"eu-[a-z]+-\d", region) or not re.fullmatch(
            "[a-z][a-z0-9-]{0,50}", service
        ):
            raise ValueError("Invalid image target")
        self.region, self.service = region, service
        self.loaded = {}

    @staticmethod
    def execute(command):
        return subprocess.run(
            command,
            check=True,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            timeout=300,
        ).stdout

    def load_verified(self, path, image_id):
        if not re.fullmatch(r"sha256:[a-f0-9]{64}", image_id) or path.stem not in (
            "web",
            "gateway",
            "api",
        ):
            raise ValueError("Unexpected image")
        if not self.loaded and self.execute(["docker", "image", "ls", "-aq"]).strip():
            raise ValueError("Require an empty isolated Docker daemon")
        self.execute(["docker", "image", "load", "--input", str(path)])
        (meta,) = json.loads(self.execute(["docker", "image", "inspect", image_id]))
        info = meta["Os"], meta["Architecture"], meta["Id"]
        if info != ("linux", "amd64", image_id):
            raise ValueError("Unexpected image identity")
        self.loaded[path.stem] = image_id
        return info

    def push(self, service, name, image_id):
        if (
            service != self.service
            or set(self.loaded) != {"web", "gateway", "api"}
            or self.loaded.get(name) != image_id
        ):
            raise ValueError("Unverified registration request")
        tag = f"tea-verified-{name}:" + image_id.split(":")[1]
        self.execute(["docker", "image", "tag", image_id, tag])
        self.execute(
            [
                "aws",
                "lightsail",
                "push-container-image",
                "--region",
                self.region,
                "--service-name",
                service,
                "--label",
                name,
                "--image",
                tag,
            ]
        )
