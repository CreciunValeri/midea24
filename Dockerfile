# Midea24.md — сайт платформы Tesy в отдельном репозитории github.com/CreciunValeri/midea24.
# Собирается из корня репозитория; сабмодуль с общим кодом должен быть скачан:
#   git submodule update --init
#   docker build -t midea24-site .
# Устройство как у te4ki.net: пакеты платформы @tesy/db и @tesy/triggers подключены по file:,
# их зависимости ставятся отдельно, сам сайт — строго по своему package-lock.json.
FROM node:22-alpine AS base
RUN apk add --no-cache openssl
WORKDIR /repo

FROM base AS deps
# 1) пакеты платформы (Prisma и т.д.) из сабмодуля
COPY vendor/tesy-platform/package.json vendor/tesy-platform/package.json
COPY vendor/tesy-platform/packages/db/package.json vendor/tesy-platform/packages/db/package.json
COPY vendor/tesy-platform/packages/triggers/package.json vendor/tesy-platform/packages/triggers/package.json
RUN cd vendor/tesy-platform && npm install -w @tesy/db -w @tesy/triggers --include-workspace-root --no-audit --no-fund
# 2) сам сайт
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS build
COPY vendor/tesy-platform/packages/db vendor/tesy-platform/packages/db
COPY vendor/tesy-platform/packages/triggers vendor/tesy-platform/packages/triggers
COPY next.config.ts tsconfig.json postcss.config.mjs ./
COPY src src
COPY public public
# Только генерация клиента. Миграции общей базы делает репозиторий tesy-platform, не этот.
RUN cd vendor/tesy-platform && npm run generate -w @tesy/db
ARG NEXT_PUBLIC_SITE_URL=https://midea24.md
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# База при сборке не нужна: страницы с данными из базы перегенерируются после старта (revalidate).
RUN npm run build

FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# 0.0.0.0, а не 127.0.0.1: иначе nginx из соседнего контейнера получит 502
ENV HOSTNAME=0.0.0.0
RUN addgroup -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=build --chown=nextjs:nodejs /repo/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /repo/.next/static ./.next/static
COPY --from=build /repo/public ./public
# ISR пишет перегенерированные страницы в .next — каталог должен быть доступен на запись
RUN mkdir -p ./.next/cache && chown -R nextjs:nodejs ./.next
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
