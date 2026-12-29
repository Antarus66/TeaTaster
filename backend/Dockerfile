FROM python:3.12-slim
WORKDIR /app
ENV GUNICORN_CMD_ARGS=--no-control-socket PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN test -s /etc/ssl/certs/ca-certificates.crt
RUN pip install --no-cache-dir -r requirements.txt
# AWS IAM Roles Anywhere 1.8.7. Verify the AWS-published Linux digest
# before running the helper. Fail the build on an unknown architecture.
RUN python - <<'PYTHON'
import hashlib
import pathlib
import platform
import urllib.request

arch, checksum = {
    "x86_64": ("X86_64", "f11193c03ec71aec6f0f7523b734ba8d439f7c85dc09fa77011ea5e67ae33061"),
    "aarch64": ("Aarch64", "d2af61935d63be1b3d1d5cb17421b5d7e8ae4d40de01a257620846272cfb6bad"),
}[platform.machine()]
url = f"https://rolesanywhere.amazonaws.com/releases/1.8.7/{arch}/Linux/Amzn2023/aws_signing_helper"
with urllib.request.urlopen(url, timeout=60) as response:
    data = response.read()
if hashlib.sha256(data).hexdigest() != checksum:
    raise SystemExit("Incorrect AWS signing helper checksum")
helper = pathlib.Path("/usr/local/bin/aws_signing_helper")
helper.write_bytes(data)
helper.chmod(0o555)
PYTHON
COPY --chown=root:nogroup . .
# Set directory traversal and file read permissions inside Linux, independently
# of the host umask and the builder's handling of symbolic COPY modes.
RUN chmod -R u=rwX,g=rX,o= config tea templates manage.py \
    && DJANGO_SECRET_KEY=build python manage.py collectstatic --no-input
RUN install -d -m 0700 -o nobody -g nogroup /var/lib/tea-removals
USER nobody
RUN aws_signing_helper version && python -c "import config.managed, tea"
CMD ["gunicorn","config.wsgi","-b","0.0.0.0:8000","--workers","2"]
