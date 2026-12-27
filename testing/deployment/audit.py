"""Check the launch checkout without printing paths, credentials or audit bodies."""

from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
PATTERNS = (
    rb"-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----",
    rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    rb"\b(?:gh[pousr]_|github_pat_|xox[baprs]-|sk_live_|sk-proj-)[a-zA-Z0-9_-]{20,}",
    rb"\b(?:postgres(?:ql)?|mysql|redis)://[^\s:@/]+:[^\s@/]{8,}@",
    rb"(?im)^[ \t]*(?:export[ \t]+)?[\w-]*(?:SECRET|API_KEY|PRIVATE_KEY|PASSWORD|ACCESS_TOKEN)"
    rb"[\"']?[ \t]*[:=][ \t]*[\"']?[A-Za-z0-9+/_.=-]{24,}[\r\n\"' ,]|"
    rb"(?i:Authorization:\s*Bearer\s+[A-Za-z0-9._-]{24,})",
)


def clean_source(data):
    return not any(re.search(pattern, data + b"\n") for pattern in PATTERNS)


def secrets(root):
    paths = subprocess.check_output(
        ["git", "ls-files", "-co", "--exclude-standard", "-z"],
        cwd=root,
        stderr=subprocess.DEVNULL,
    ).split(b"\0")
    scanned = 0
    for name in filter(None, paths):
        path = root / name.decode()
        if path.is_symlink() or not path.is_file():
            return False
        data = path.read_bytes()
        if (
            path.relative_to(root).as_posix()
            == ".agents/skills/owasp-security-check/rules/secrets-management.md"
        ):
            # Only the reviewed, synthetic localhost example in the OWASP lesson.
            example = "a1268c2495510e2d235607e8bc7c882d1ce7c25b8b4299d4d35c7c1cf5ceac9b"
            data = b"\n".join(
                line
                for line in data.splitlines()
                if sha256(line).hexdigest() != example
            )
        if not clean_source(data):
            return False
        scanned += 1
    return scanned > 0


def _run(command, cwd):
    result = subprocess.run(
        command, cwd=cwd, capture_output=True, check=True, timeout=300
    )
    return json.loads(result.stdout)


def python_packages(root):
    for relative in (
        "backend/requirements.txt",
        "testing/backend/requirements-dev.txt",
    ):
        pins = (root / relative).read_text().splitlines()
        expected = set()
        for pin in pins:
            if not re.fullmatch(r"[a-zA-Z0-9_.-]+==[a-zA-Z0-9_.+-]+", pin):
                return False
            name, version = pin.split("==")
            expected.add((re.sub(r"[-_.]+", "-", name.lower()), version))
        result = _run(
            [
                sys.executable,
                "-m",
                "pip_audit",
                "--strict",
                "--disable-pip",
                "--no-deps",
                "--format",
                "json",
                "-r",
                relative,
            ],
            root,
        )
        checked = set()
        for dep in result["dependencies"]:
            if dep.get("vulns") != [] or "skip_reason" in dep:
                return False
            checked.add((re.sub(r"[-_.]+", "-", dep["name"].lower()), dep["version"]))
        if not checked or expected != checked:
            return False
    return True


def javascript_packages(root):
    packages = json.loads((root / "frontend/package-lock.json").read_text())["packages"]
    if not packages or any(
        not info.get("resolved", "").startswith("https://registry.npmjs.org/")
        for key, info in packages.items()
        if key
    ):
        return False
    result = _run(
        [
            "npm",
            "audit",
            "--package-lock-only",
            "--ignore-scripts",
            "--include=dev",
            "--json",
            "--registry=https://registry.npmjs.org",
        ],
        root / "frontend",
    )
    return (
        result["auditReportVersion"] == 2
        and not result.get("error")
        and result["vulnerabilities"] == {}
        and result["metadata"]["vulnerabilities"]["total"] == 0
        and result["metadata"]["dependencies"]["total"] > 0
    )


def main():
    clean = True
    for check in (secrets, python_packages, javascript_packages):
        try:
            ok = check(ROOT)
        except (
            OSError,
            ValueError,
            TypeError,
            KeyError,
            AttributeError,
            subprocess.SubprocessError,
        ):
            ok = False
        print(check.__name__, "passed" if ok else "blocked")
        clean &= ok
    return 0 if clean else 1


if __name__ == "__main__":
    sys.exit(main())
