import { defineRouting } from 'next-intl/routing';

/**
 * Языки: русский на корне, румынский под /ro.
 * localeDetection: false — осознанно (как у te4ki.net): язык выбирается адресом и переключателем,
 * тогда каждый адрес стабильно индексируется и Googlebot не получает редиректов.
 * Переводится только статическая часть пути; новые страницы добавляются в pathnames.
 */
export const routing = defineRouting({
  locales: ['ru', 'ro'],
  defaultLocale: 'ru',
  localePrefix: 'as-needed',
  localeDetection: false,
  pathnames: {
    '/': '/',
  },
});

export type AppLocale = (typeof routing.locales)[number];
