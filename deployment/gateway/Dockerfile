FROM nginx:alpine
COPY browser.conf /etc/nginx/browser.conf.in
COPY --chmod=755 render-policy.sh /docker-entrypoint.d/19-render-policy.sh
COPY nginx.conf.template compose.listener cloud.listener /etc/nginx/tea/
RUN mkdir -p /etc/nginx/templates
COPY --chmod=755 prepare.sh /docker-entrypoint.d/18-prepare.sh
ENV NGINX_ENVSUBST_FILTER="^(PUBLIC_HOST|STAFF_HOST|LIGHTSAIL_ORIGIN|TEA_DEPLOYMENT|[A-Z]+_(RATE|BURST))$"
