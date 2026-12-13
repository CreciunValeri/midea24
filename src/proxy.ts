/**
 * Маршрутизация языков. В Next.js 16 этот файл называется proxy.ts (раньше middleware.ts).
 */
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Пропускаем api, служебные пути Next и всё, что похоже на файл
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
