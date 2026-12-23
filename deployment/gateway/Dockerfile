FROM nginx:alpine
COPY browser.conf /etc/nginx/browser.conf.in
COPY --chmod=755 render-policy.sh /docker-entrypoint.d/19-render-policy.sh
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_FILTER="^(PUBLIC_HOST|STAFF_HOST|[A-Z]+_(RATE|BURST))$"
