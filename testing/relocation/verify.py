"""Generate a disposable two-target contract and exercise one build."""

import argparse
import os
import shutil
import subprocess
import tempfile
import uuid
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PAIR = ("src/shared/types/schema.ts", "src/shared/http/validation/validators.mjs")


def hashes(frontend):
    return [sha256((frontend / item).read_bytes()).hexdigest() for item in PAIR]


def copy_frontend(target):
    # Never copy untracked secrets, local build output or dependencies.
    tracked = subprocess.check_output(
        ["git", "ls-files", "-z", "--", "frontend"], cwd=ROOT, text=True
    )
    for name in tracked.rstrip("\0").split("\0"):
        destination = target / Path(name).relative_to("frontend")
        destination.parent.mkdir(exist_ok=True, parents=True)
        shutil.copy2(ROOT / name, destination)


class Fixture:
    def __init__(self, directory):
        self.frontend = directory / "frontend"
        self.project = "tea-relocation-" + uuid.uuid4().hex
        keys = (
            "PATH",
            "HOME",
            "DOCKER_CONFIG",
            "DOCKER_CONTEXT",
            "TMPDIR",
            "PLAYWRIGHT_BROWSERS_PATH",
        )
        self.env = {key: os.environ[key] for key in keys if key in os.environ}
        self.env.update(
            RELOCATION_DIR=str(directory),
            PORT="0",
            NEXT_PUBLIC_API_VALIDATION="strict",
            TEA_API_VERSION="v2",
        )
        scenario = directory / "scenario"
        scenario.mkdir()
        (scenario / "phase").write_text("original")
        copy_frontend(self.frontend)

    def compose(self, *args, capture=False):
        command = [
            "docker",
            "compose",
            "--env-file",
            os.devnull,
            "-p",
            self.project,
            "-f",
            "compose.yaml",
            "-f",
            "testing/relocation/compose.yaml",
            *args,
        ]
        result = subprocess.run(
            command,
            cwd=ROOT,
            env=self.env,
            text=True,
            check=True,
            stdout=subprocess.PIPE if capture else None,
            timeout=900,
        )
        return result.stdout.strip() if capture else None

    def port(self, service, port):
        address = self.compose("port", service, port, capture=True)
        host, number = address.rsplit(":", 1)
        if host != "127.0.0.1" or not 1 <= int(number) <= 65535:
            raise RuntimeError("Expected an isolated loopback port")
        return number

    def run(self, *args):
        subprocess.run(args, cwd=self.frontend, env=self.env, check=True, timeout=300)

    def contracts(self):
        self.compose("up", "--wait", "-d", "--build", "api")
        self.compose(
            "run",
            "--rm",
            "--no-deps",
            "-T",
            "api",
            "python",
            "manage.py",
            "test",
            "relocation.tests",
        )
        self.compose(
            "exec",
            "-T",
            "api",
            "python",
            "manage.py",
            "spectacular",
            "--validate",
            "--fail-on-warn",
            "--format",
            "openapi-json",
            "--file",
            "/tmp/schema.json",
        )
        self.env["TEA_SCHEMA_PORT"] = self.port("api", "8000")
        self.run("npm", "ci", "--prefer-offline", "--no-fund", "--no-audit")
        self.run("npm", "run", "api:generate")
        self.run("npm", "run", "api:check")
        shutil.copy2(HERE / "contracts.mjs", self.frontend / "contracts.mjs")
        self.run("node", "contracts.mjs")
        print("Isolated pair SHA-256", *hashes(self.frontend), flush=True)

    def browser(self):
        self.compose("up", "-d", "--wait", "--build", "--no-deps", "web")
        self.compose("up", "-d", "--wait", "--no-build", "gateway")
        self.env["BASE_URL"] = "http://127.0.0.1:" + self.port("gateway", "80")
        image = self.compose("images", "-q", "web", capture=True)
        if not image:
            raise RuntimeError("Missing web build")
        print("Strict web image", image, flush=True)
        script = "browser/relocation.spec.js"
        shutil.copy2(HERE / "journey.spec.js", self.frontend / script)
        self.run("node_modules/.bin/playwright", "test", script, "--reporter=list")
        if self.compose("images", "-q", "web", capture=True) != image:
            raise RuntimeError("The web image changed")

    def check_journey(self):
        script = "browser/relocation.spec.js"
        shutil.copy2(HERE / "journey.spec.js", self.frontend / script)
        self.run("node_modules/.bin/playwright", "test", script, "--list")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fixture", action="store_true", help="Skip the browser")
    args = parser.parse_args()
    before = hashes(ROOT / "frontend")
    with tempfile.TemporaryDirectory(prefix="tea-relocation-") as directory:
        fixture = Fixture(Path(directory))
        print("Starting", fixture.project, flush=True)
        try:
            fixture.contracts()
            if args.fixture:
                fixture.check_journey()
            else:
                fixture.browser()
        finally:
            fixture.compose("down", "--volumes", "--remove-orphans", "--rmi", "local")
    if hashes(ROOT / "frontend") != before:
        raise RuntimeError("The checkout's generated pair changed during verification")


if __name__ == "__main__":
    main()
