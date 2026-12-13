/**
 * Доступ к общей базе платформы Tesy.
 * Без DATABASE_URL (сборка Docker-образа) функции возвращают null — страницы собираются без базы
 * и перегенерируются с данными после старта сервера.
 */
import { site } from '@/config/site';

let siteId: string | null = null;

export async function getPrisma() {
  const { prisma } = await import('@tesy/db');
  return prisma;
}

/** id сайта Midea24 в базе; null — база не подключена или сайт ещё не создан (npm run seed:site). */
export async function midea24SiteId(): Promise<string | null> {
  if (siteId) return siteId;
  if (!process.env.DATABASE_URL) return null;
  const prisma = await getPrisma();
  siteId = (await prisma.site.findUnique({ where: { slug: site.slug }, select: { id: true } }))?.id ?? null;
  return siteId;
}
