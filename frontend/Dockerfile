FROM node:24.24.0-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS development
ENV NEXT_PUBLIC_API_VALIDATION=strict
COPY . .
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]

FROM node:24.24.0-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_VALIDATION=warn
ENV NEXT_PUBLIC_API_VALIDATION=$NEXT_PUBLIC_API_VALIDATION
ARG PUBLIC_ORIGIN
ARG TEA_PUBLIC_DISPLAY_NAME
ARG TEA_PUBLIC_ORIGIN
ARG TEA_PUBLIC_SUPPORT_EMAIL
ARG TEA_PUBLIC_PRIVACY_EMAIL
ARG TEA_PUBLIC_OPERATOR_NAME
ARG TEA_PUBLIC_RIGHTS_HOLDER
ARG TEA_PUBLIC_BUSINESS_ADDRESS
ARG TEA_PUBLIC_BUSINESS_ICO
ARG TEA_PUBLIC_BUSINESS_REGISTRY
RUN npm run build

FROM node:24.24.0-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production HOSTNAME=0.0.0.0


COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node

EXPOSE 3000

ENV PORT=3000


CMD ["node", "server.js"]
