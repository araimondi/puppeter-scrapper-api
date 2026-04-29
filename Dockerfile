# ────────────── 1️⃣ Build stage ──────────────────────────────────────────
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-slim AS builder

RUN npm install --global corepack@latest
WORKDIR /app

COPY package.json pnpm-lock.yaml ./

ARG PUPPETEER_SKIP_DOWNLOAD=1
ENV PUPPETEER_SKIP_DOWNLOAD=${PUPPETEER_SKIP_DOWNLOAD}

RUN corepack enable && corepack prepare
RUN chown node:node . && \
    su node -c "pnpm fetch && pnpm install --recursive --offline --frozen-lockfile"

COPY --chown=node:node . .

# ────────────── 2️⃣ Runtime stage ────────────────────────────────────────
FROM node:${NODE_VERSION}-slim AS runtime

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        chromium \
        ca-certificates fonts-liberation \
        libasound2 libatk1.0-0 libatk-bridge2.0-0 \
        libcairo2 libcups2 libdbus-1-3 libexpat1 \
        libfontconfig1 libgbm1 libglib2.0-0 libgtk-3-0 \
        libnspr4 libnss3 libpango-1.0-0 libpangocairo-1.0-0 \
        libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 \
        libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 \
        libxss1 libxtst6 wget \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    PUPPETEER_DISABLE_SANDBOX=true \
    NODE_OPTIONS=--max-old-space-size=8192

RUN npm install --global pm2@5 puppeteer-core

USER node
WORKDIR /app
ENV NODE_ENV=production \
    NPM_CONFIG_UPDATE_NOTIFIER=false

COPY --from=builder --chown=node:node /app/ecosystem.config.cjs .
COPY --from=builder --chown=node:node /app .

EXPOSE 3000
CMD ["pm2-runtime", "start", "ecosystem.config.cjs"]
