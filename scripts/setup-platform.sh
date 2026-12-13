#!/bin/sh
# Ставит зависимости общего кода Tesy (сабмодуль vendor/tesy-platform) и генерирует Prisma-клиент.
# Запускать после `git submodule update --init` и после каждого обновления сабмодуля.
# Миграции здесь НЕ запускаются: схема общей базы принадлежит репозиторию tesy-platform.
set -e
cd "$(dirname "$0")/../vendor/tesy-platform"
if [ ! -f packages/db/package.json ]; then
  echo "Нет общего кода Tesy в vendor/tesy-platform. Выполните: git submodule update --init" >&2
  exit 1
fi
# npm ci, а не npm install: ставит строго по lockfile платформы и ничего в сабмодуле не меняет
npm ci -w @tesy/db -w @tesy/triggers --include-workspace-root --no-audit --no-fund
npm run generate -w @tesy/db
echo "Готово: зависимости платформы установлены, Prisma-клиент сгенерирован."
