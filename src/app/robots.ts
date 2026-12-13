import type { MetadataRoute } from 'next';

/**
 * До запуска сайт закрыт от индексации целиком — даже если окажется в сети раньше времени.
 * При запуске (MIDEA24.md, раздел 9, шаг 9) заменить на allow и добавить sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', disallow: '/' },
  };
}
