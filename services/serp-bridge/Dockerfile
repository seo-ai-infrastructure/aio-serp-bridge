FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libc6 \
    libcairo2 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libexpat1 \
    libfontconfig1 \
    libgbm1 \
    libglib2.0-0 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    libstdc++6 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxi6 \
    libxkbcommon0 \
    libxrandr2 \
    libxrender1 \
    libxss1 \
    libxtst6 \
    xvfb \
  && rm -rf /var/lib/apt/lists/*

COPY tsconfig.base.json /app/tsconfig.base.json

WORKDIR /app/packages/shared
COPY packages/shared ./
RUN npm install && npm run build

WORKDIR /app/services/serp-bridge
COPY services/serp-bridge/package.json services/serp-bridge/package-lock.json* ./
RUN npm install
COPY services/serp-bridge ./

ENV NODE_ENV=production
ENV PORT=9321
ENV CLOAK_HEADLESS=1

EXPOSE 9321

CMD ["npm", "start"]