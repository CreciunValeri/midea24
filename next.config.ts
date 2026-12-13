import path from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // Минимальный самодостаточный сервер для контейнера: .next/standalone/server.js
  output: 'standalone',
  // Общий код платформы лежит внутри репозитория (сабмодуль vendor/tesy-platform),
  // поэтому корень сборки и трассировки — корень этого репозитория.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  // Пакеты платформы подключены исходниками TypeScript — как у te4ki.net
  transpilePackages: ['@tesy/db', '@tesy/triggers'],
  serverExternalPackages: ['@prisma/client', '.prisma/client'],
  // Адреса без слеша в конце — поведение Next по умолчанию. У te4ki.net trailingSlash: true нужен,
  // чтобы сохранить адреса старого сайта; у нового сайта старых адресов нет.
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default withNextIntl(nextConfig);
