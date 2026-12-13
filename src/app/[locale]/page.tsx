import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPrisma, midea24SiteId } from '@/lib/db';

/**
 * Временная главная: проверяет, что каркас, шрифты, токены и связь с общей базой работают.
 * Настоящая главная по макету — задача 5 (MIDEA24.md, раздел 9).
 */
export const revalidate = 60;

async function activeModelCount(): Promise<number | null> {
  try {
    const siteId = await midea24SiteId();
    if (!siteId) return null;
    const prisma = await getPrisma();
    return await prisma.product.count({ where: { siteId, isActive: true } });
  } catch {
    return null;
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const count = await activeModelCount();

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-16 md:px-10">
      <p className="mb-4 inline-flex rounded-sm bg-brand-100 px-3 py-1.5 text-label font-semibold text-brand-ink">Midea24.md</p>
      <h1 className="mb-4 max-w-[720px] font-display text-display-lg font-bold">{t('h1')}</h1>
      <p className="mb-6 max-w-[560px] text-ink-muted">{t('lead')}</p>
      <p className="text-body-sm text-ink-muted">{count === null ? t('noDb') : t('models', { count })}</p>
    </main>
  );
}
