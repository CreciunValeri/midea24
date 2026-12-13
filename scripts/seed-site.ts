/**
 * Создаёт сайт Midea24 и дерево категорий в общей базе платформы Tesy.
 *
 *   npm run seed:site            — локальная база (DATABASE_URL из .env.local)
 *   SEED_CONFIRM=1 npm run seed:site   — любая другая база, только намеренно
 *
 * Повторный запуск безопасен: существующие записи не меняются — после создания их правят в админке
 * («Сайты», «Категории»). Услуги появятся здесь, когда владелец даст цены (MIDEA24.md, раздел 10).
 */
import { prisma } from '@tesy/db';

const SITE = {
  id: 'site_midea24',
  slug: 'midea24',
  domain: 'midea24.md',
  name: 'Midea24.md',
  templateKey: 'midea24-v1',
};

/** Копия ключевых токенов дизайн-системы — для админки и писем; источник правды — сама дизайн-система. */
const THEME_TOKENS = {
  system: 'Midea24 — Climate Tech Blue',
  url: 'https://claude.ai/artifact/VAPdPGBdUXNfXaRMCnmvfq',
  brand: '#1456d6',
  brandInk: '#0b3c8c',
  accent: '#ff6b1f',
  ink: '#121826',
  surface: '#ffffff',
};

/** Пустые категории выключены, пока в них нет товаров: включаются в админке. */
const CATEGORIES: { slug: string; ru: string; ro: string; active: boolean }[] = [
  { slug: 'nastennye', ru: 'Настенные сплит-системы', ro: 'Aparate de aer condiționat de perete', active: true },
  { slug: 'multi-split', ru: 'Мульти-сплит системы', ro: 'Sisteme multi-split', active: false },
  { slug: 'kanalnye', ru: 'Канальные кондиционеры', ro: 'Aparate de aer condiționat tip duct', active: false },
  { slug: 'kassetnye', ru: 'Кассетные кондиционеры', ro: 'Aparate de aer condiționat tip casetă', active: false },
  { slug: 'napolno-potolochnye', ru: 'Напольно-потолочные кондиционеры', ro: 'Aparate de aer condiționat pardoseală-tavan', active: false },
  { slug: 'aksessuary', ru: 'Аксессуары', ro: 'Accesorii', active: true },
];

function isLocalDatabase(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Нет DATABASE_URL — скопируйте .env.example в .env.local');
  if (!isLocalDatabase(url) && process.env.SEED_CONFIRM !== '1') {
    throw new Error('База не локальная. Если это сделано намеренно, запустите с SEED_CONFIRM=1.');
  }

  const site = await prisma.site.upsert({
    where: { slug: SITE.slug },
    update: {},
    create: {
      ...SITE,
      locales: ['ru', 'ro'],
      defaultLocale: 'ru',
      themeTokens: THEME_TOKENS,
      // true = независимый магазин, не официальный дистрибьютор — до подтверждения статуса владельцем
      isAggregator: true,
      // Статус «наполняется»: сайт не публикуется до чек-листа запуска
      isPublished: false,
    },
  });

  let created = 0;
  for (const [i, c] of CATEGORIES.entries()) {
    const existing = await prisma.category.findUnique({
      where: { siteId_slug: { siteId: site.id, slug: c.slug } },
      select: { id: true },
    });
    if (existing) continue;
    await prisma.category.create({
      data: {
        id: `m24c_${c.slug}`,
        siteId: site.id,
        slug: c.slug,
        name: { ru: c.ru, ro: c.ro },
        order: i + 1,
        isActive: c.active,
      },
    });
    created += 1;
  }

  console.log(`Сайт ${site.slug} (${site.id}), опубликован: ${site.isPublished ? 'да' : 'нет'}`);
  console.log(`Категорий создано: ${created}, уже было: ${CATEGORIES.length - created}`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
