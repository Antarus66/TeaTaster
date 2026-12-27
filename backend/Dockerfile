FROM python:3.12-slim
WORKDIR /app
ENV GUNICORN_CMD_ARGS=--no-control-socket PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN test -s /etc/ssl/certs/ca-certificates.crt
RUN pip install --no-cache-dir -r requirements.txt
COPY --chown=root:nogroup . .
# Set directory traversal and file read permissions inside Linux, independently
# of the host umask and the builder's handling of symbolic COPY modes.
RUN chmod -R u=rwX,g=rX,o= config tea templates manage.py \
    && DJANGO_SECRET_KEY=build python manage.py collectstatic --no-input
RUN install -d -m 0700 -o nobody -g nogroup /var/lib/tea-removals
USER nobody
RUN python -c "import config.managed, tea"
CMD ["gunicorn","config.wsgi","-b","0.0.0.0:8000","--workers","2"]
