FROM python:3.12-slim
WORKDIR /app
ENV GUNICORN_CMD_ARGS=--no-control-socket PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN DJANGO_SECRET_KEY=build python manage.py collectstatic --no-input
USER nobody
CMD ["gunicorn","config.wsgi","-b","0.0.0.0:8000","--workers","2"]
