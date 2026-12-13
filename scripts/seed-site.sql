-- Сайт Midea24.md и дерево категорий в общей базе платформы Tesy.
-- Повторный запуск безопасен: существующие записи не меняются — после создания их правят в админке
-- («Сайты», «Категории»). Услуги добавятся сюда, когда владелец даст цены (MIDEA24.md, раздел 10).
--
-- Локально (база из ~/Projects/Tesy/deploy/local/docker-compose.dev.yml):
--   docker compose -f ~/Projects/Tesy/deploy/local/docker-compose.dev.yml exec -T postgres \
--     psql -v ON_ERROR_STOP=1 -U tesy -d tesy_platform < scripts/seed-site.sql
-- На сервере: MIDEA24.md, раздел 13.

BEGIN;

INSERT INTO "Site" ("id", "slug", "domain", "name", "templateKey", "locales", "defaultLocale", "themeTokens",
                    "isAggregator", "isPublished", "createdAt", "updatedAt")
VALUES (
  'site_midea24', 'midea24', 'midea24.md', 'Midea24.md', 'midea24-v1', ARRAY['ru', 'ro'], 'ru',
  '{"system":"Midea24 — Climate Tech Blue","url":"https://claude.ai/artifact/VAPdPGBdUXNfXaRMCnmvfq","brand":"#1456d6","brandInk":"#0b3c8c","accent":"#ff6b1f","ink":"#121826","surface":"#ffffff"}'::jsonb,
  true,   -- независимый магазин, не официальный дистрибьютор — пока владелец не подтвердил статус
  false,  -- «наполняется»: сайт не публикуется до чек-листа запуска
  NOW(), NOW()
)
ON CONFLICT DO NOTHING;

-- Пустые категории выключены, пока в них нет товаров: включаются в админке.
-- id сайта берётся по слагу — на случай, если сайт заранее завели в админке руками.
INSERT INTO "Category" ("id", "siteId", "slug", "parentId", "name", "order", "isActive", "createdAt", "updatedAt")
SELECT v.id, s.id, v.slug, NULL, v.name::jsonb, v.ord, v.active, NOW(), NOW()
FROM (VALUES
  ('m24c_nastennye',           'nastennye',           '{"ru":"Настенные сплит-системы","ro":"Aparate de aer condiționat de perete"}',                1, true),
  ('m24c_multi-split',         'multi-split',         '{"ru":"Мульти-сплит системы","ro":"Sisteme multi-split"}',                                   2, false),
  ('m24c_kanalnye',            'kanalnye',            '{"ru":"Канальные кондиционеры","ro":"Aparate de aer condiționat tip duct"}',                3, false),
  ('m24c_kassetnye',           'kassetnye',           '{"ru":"Кассетные кондиционеры","ro":"Aparate de aer condiționat tip casetă"}',              4, false),
  ('m24c_napolno-potolochnye', 'napolno-potolochnye', '{"ru":"Напольно-потолочные кондиционеры","ro":"Aparate de aer condiționat pardoseală-tavan"}', 5, false),
  ('m24c_aksessuary',          'aksessuary',          '{"ru":"Аксессуары","ro":"Accesorii"}',                                                       6, true)
) AS v(id, slug, name, ord, active)
CROSS JOIN (SELECT "id" FROM "Site" WHERE "slug" = 'midea24') AS s
ON CONFLICT DO NOTHING;

COMMIT;

-- Что получилось
SELECT s."slug", s."isPublished", count(c."id") AS "categories"
FROM "Site" s LEFT JOIN "Category" c ON c."siteId" = s."id"
WHERE s."slug" = 'midea24'
GROUP BY s."slug", s."isPublished";
