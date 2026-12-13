# Midea24.md — главный документ проекта

> Читать первым — и человеку, и ИИ-ассистенту. Здесь всё, что решено, как устроено и что дальше.
> Любое новое решение записывать в раздел 2, ход работ — в разделы 9 и 12.

---

## 1. Что строим

- **Сайт:** Midea24.md — моно-брендовый сайт кондиционеров Midea в Молдове: продажа, монтаж, обслуживание, чистка, ремонт, демонтаж.
- **Языки:** русский (основной, на корне `/`) и румынский (`/ro/`).
- **Заказы и переписка:** приходят в общую админку платформы Tesy (`admin.tesy.md`) — раздел «Заявки», «Входящие»; уведомления — в Telegram.
- **База:** одна общая PostgreSQL с tesy.md и te4ki.net; сайт отличается своим `siteId`.
- **Каталог:** модели и цены берутся парсером с h-t.md и пишутся в общую базу.

---

## 2. Ключевые решения

| Дата | Решение | Почему |
|---|---|---|
| 10.12.2026 | Midea24 — ещё один сайт платформы Tesy: общая база, общая админка, свой Docker-контейнер | Админка, CRM, заявки, мессенджеры, цены и акции уже есть и работают для двух сайтов |
| 10.12.2026 | Дизайн-система «Climate Tech Blue»: синий бренд, оранжевый акцент только для акций; шрифты Unbounded + Golos Text | Охлаждение + узнаваемый синий Midea; кириллица и румынская латиница |
| 13.12.2026 | **Отдельный репозиторий `midea24`** — https://github.com/CreciunValeri/midea24, локально — папка `~/Projects/Midea24` | Решение владельца: не смешивать с монорепозиторием Tesy |
| 13.12.2026 | Общий код Tesy (`@tesy/db`, `@tesy/triggers`) подключается git-сабмодулем `vendor/tesy-platform` (адрес относительный — `../tesy-platform.git`), закреплённым на конкретном коммите | Одна схема базы и одна логика заявок, нумерации и уведомлений на все сайты — без копий, которые разъедутся |
| 13.12.2026 | Схема базы принадлежит Tesy. В `midea24` никогда не запускаем `prisma migrate` — только `prisma generate` | Миграции общей базы делает только репозиторий tesy-platform |
| 13.12.2026 | Стек как у te4ki.net (самый свежий сайт платформы): Next.js 16, React 19, next-intl 4, Tailwind 4, `output: standalone`, Docker `node:22-alpine` | Проверенный на этой платформе набор; тот же способ сборки и деплоя |
| 13.12.2026 | Парсер h-t.md живёт в `midea24` (а не в админке Tesy); запуск — cron-адрес самого сайта `/api/cron/sync-ht` | Репозиторий Tesy не трогаем; товары всё равно видны в админке, потому что лежат в общей базе |
| 13.12.2026 | Товары — в базе (`Product`, `brand = "Midea"`), тексты страниц, описания услуг и SEO — в файлах `src/content` | Товары обновляет парсер, тексты правят люди через git |
| 13.12.2026 | Версии `next 16.4.6` и `next-intl 4.15.3` закреплены точно — те же, что работают у te4ki.net | Одинаковое поведение сайтов платформы; обновлять осознанно и вместе |
| 13.12.2026 | Адреса без слеша в конце (`/ro`, не `/ro/`) — по умолчанию Next | У te4ki.net слеш нужен ради старых адресов; у нового сайта их нет |
| 13.12.2026 | Шрифты — свои файлы из npm (`@fontsource-variable/unbounded`, `@fontsource-variable/golos-text`), не Google Fonts | Сборка не зависит от доступности Google, посетитель не делает запросов к Google |
| 13.12.2026 | До запуска `robots.txt` закрывает сайт целиком; `Site.isAggregator = true` (не «официальный дистрибьютор») | Нельзя случайно попасть в индекс или заявить статус, который не подтверждён |
| 13.12.2026 | CI/CD как у tesy-platform: образ собирается в GitHub Actions → `ghcr.io/creciunvaleri/midea24-site`, сервер только скачивает его; сервис `midea24` в общем стеке `/opt/sites`, окружение — `/opt/sites/midea24/.env`; на сервере нет копии репозитория | Сервер не тратит память на сборку; откат на прошлый образ автоматически |
| 13.12.2026 | Сид сайта и категорий — SQL-файл `scripts/seed-site.sql` (проверен на всех 13 миграциях Tesy, повторный запуск ничего не дублирует) | На сервере его запускает сама база, без Node и копии кода |

---

## 3. Ссылки

- Концепция и архитектура (документ): https://claude.ai/artifact/E7c1UBEakkifQtFRn1J96R
- План реализации (вкладка того же документа): https://claude.ai/artifact/E7c1UBEakkifQtFRn1J96R#1078b2a2-b1f4
- Дизайн-система Midea24: https://claude.ai/artifact/VAPdPGBdUXNfXaRMCnmvfq
- Макеты страниц (главная, товар, услуга): https://claude.ai/artifact/Rjm4shnR3han1UuJWfS7Lq
- Эталон устройства сайта на платформе: `~/Projects/Tesy/sites/te4ki-net` (только читать)
- Источник каталога: https://h-t.md/ru/kondicionery/midea/

---

## 4. Архитектура

```
                 nginx + certbot (/opt/infra на VPS)
                               │
   ┌───────────────┬───────────┼───────────────┬──────────────────┐
   ▼               ▼           ▼               ▼                  
tesy-md-site   te4ki-site   tesy-admin   midea24 (НОВЫЙ, образ из репо midea24)
   └───────────────┴───────────┼───────────────┘
                               ▼
                 tesy-postgres (одна база на всех)
        все контейнеры в docker-сети `shared`; порт базы наружу не открыт
```

- Сайт Midea24 читает каталог, цены, акции и наличие из базы по своему `siteId`.
- Заявка с сайта создаёт `Lead` в общей базе той же функцией платформы, что у te4ki.net → уведомление в Telegram → заявка видна в админке.
- Если база недоступна, заявка не теряется: уходит текстом в Telegram-чат администраторов (как у te4ki.net).

---

## 5. Структура репозитория `midea24`

```
midea24/
├─ MIDEA24.md                 ← этот документ
├─ vendor/tesy-platform/      ← сабмодуль tesy-platform (ТОЛЬКО ЧТЕНИЕ)
├─ package.json               ← Next 16; @tesy/db и @tesy/triggers из сабмодуля
├─ next.config.ts, tsconfig.json, postcss.config.mjs
├─ .env.example               ← какие переменные нужны (значения — только в .env.local и на сервере)
├─ Dockerfile                 ← собирается из корня репозитория вместе с сабмодулем
├─ .github/workflows/deploy.yml ← CI/CD: проверки → образ в ghcr.io → деплой на VPS
├─ scripts/
│  ├─ setup-platform.sh       ← ставит зависимости сабмодуля и генерирует Prisma-клиент
│  └─ seed-site.sql           ← создаёт в общей базе сайт и категории Midea24 (повторный запуск безопасен)
├─ fixtures/                  ← сохранённые страницы h-t.md для тестов парсера
└─ src/
   ├─ app/[locale]/…          ← страницы (ru на корне, ro под /ro)
   ├─ app/api/health          ← проверка после деплоя
   ├─ app/api/cron/sync-ht    ← запуск синхронизации с h-t.md (будет)
   ├─ config/site.ts          ← контакты, домен, SITE_SLUG
   ├─ i18n/, messages/        ← языки
   ├─ lib/                    ← доступ к базе, заявки, парсер
   └─ proxy.ts                ← маршрутизация языков (в Next 16 бывший middleware.ts)
```

---

## 6. Данные Midea24 в общей базе

| Что | Значение |
|---|---|
| `Site.id` | `site_midea24` |
| `Site.slug` (= `SITE_SLUG`) | `midea24` |
| `Site.domain` | `midea24.md` |
| `Site.templateKey` | `midea24-v1` |
| Языки | `ru`, `ro`; по умолчанию `ru` |
| `Site.isPublished` | `false` до запуска — в админке статус «наполняется» |
| Категории | id с префиксом `m24c_`: настенные, мульти-сплит, канальные, кассетные, напольно-потолочные, аксессуары |
| Бренд товаров | всегда `Midea` |
| Цены | `recommendedPrice` — цена h-t.md; наценка — `PriceRule` на сайт/категорию; своя цена — `priceManualOverride = true` (парсер её не трогает); акции — `Promotion` |
| Услуги | `Service` с категориями платформы: SALE, INSTALLATION, MAINTENANCE, CLEANING, DISMANTLING, REPAIR, PART_REPLACEMENT |

- Создаётся файлом `scripts/seed-site.sql` — команды для Mac и сервера в разделе 13 (шаги 2 и 4.3). Повторный запуск ничего не дублирует. То же можно сделать руками в админке: «Сайты» → «Добавить».
- Админка Tesy подхватывает новый сайт сама: список сайтов и права доступа строятся из таблицы `Site` (проверено по коду `sites/admin/src/lib/site-scope.ts`). Доступ сотрудникам к Midea24 выдаётся в админке: «Пользователи».

---

## 7. Парсер h-t.md — что уже известно (проверено 13.12.2026)

- **Страница бренда:** https://h-t.md/ru/kondicionery/midea/ — все карточки Midea на одной странице, без пагинации.
- **Сейчас там 7 позиций:** 6 кондиционеров + Wi-Fi модуль SK-105 (аксессуар — в категорию «Аксессуары», не в кондиционеры).

  | Модель | Код h-t.md | Цена, MDL |
  |---|---|---|
  | MIDEA AG11A-09HRDN8I | Т-000073659 | 6 599 |
  | MIDEA AG11A-12HRDN8I | Т-000073658 | 6 999 |
  | MIDEA AG11A-24HRDN8I | Т-000073656 | 16 999 |
  | MIDEA MSEPBU-12HRFN8 | Т-000078052 | 11 999 |
  | MIDEA MSEPCU-18HRFN8 | Т-000078053 | 16 999 |
  | MIDEA MSCB1BU-09HRFN8 | Т-000078145 | 8 799 |
  | Wi-Fi модуль MIDEA SK-105 | Т-000060689 | 399 |

- **Код товара** начинается с буквы «Т», скорее всего кириллической: шаблон должен принимать и кириллическую `Т`, и латинскую `T`. Код = `Product.sourceId`.
- **Страница товара** даёт таблицу характеристик «название: значение» (BTU, площадь, мощность, шум, класс энергопотребления, хладагент R32, гарантия 24 мес., размеры блоков), галерею фото, описание, наличие по магазинам («В наличии» / «Под заказ (1-3 дня)»), рассрочку.
- **Платформа h-t.md — CS-Cart.** robots.txt разрешает `/ru/kondicionery/` и страницы товаров, но запрещает адреса с параметрами `page=`, `features_hash=`, `sort_by=` и т.п. Ходим только по обычным адресам, без параметров, не чаще раза в сутки.
- **Из среды ИИ-ассистента h-t.md недоступен** → HTML-страницы для тестов сохраняет владелец (раздел 10); на проде парсер ходит с VPS.
- **⚠️ Мало моделей.** 6 настенных кондиционеров — тонкий каталог для моно-брендового сайта; канальных, кассетных и мульти-сплит у h-t.md нет. Нужен второй источник — вопрос владельцу (раздел 10).

---

## 8. Правила работы (обязательны)

1. **Папку и репозиторий Tesy не менять без разрешения владельца.** Сабмодуль `vendor/tesy-platform` — только чтение; обновлять его осознанно: `git submodule update --remote vendor/tesy-platform`, проверить сборку, закоммитить.
2. **Не запускать `prisma migrate`** в этом репозитории. Только `prisma generate`. Нужна правка схемы — она делается в tesy-platform, с разрешения.
3. **Парсер:** первые прогоны только с `PARSE_DRY_RUN=1`; сверка товаров по `sourceId` (код h-t.md), не по названию; товары с `priceManualOverride = true` не трогать; нулевая или нераспознанная цена никогда не записывается; новые товары создаются с `isActive = false` — включает контент-менеджер.
4. **Заявки** создаются функциями платформы из `@tesy/db` (как у te4ki.net), не своим кодом; запасной путь — Telegram; повторные клики не плодят дубли (`dedupeKey` платформы).
5. **Сайт не публиковать** (`isPublished = false`) до чек-листа запуска.
6. **Секреты** — только в `.env.local` и на сервере, в git никогда.
7. **Не писать на сайте «официальный дилер Midea»**, пока владелец не подтвердил статус. В макете главной стоит «166+ моделей» — заменить на реальное число.
8. Каждая задача заканчивается проверкой (тест, сборка, запрос к базе) и коммитом.

---

## 9. План и статус

- [x] **0. Подготовка** — концепция, дизайн-система, макеты, план (10–13.12.2026)
- [x] **1. Репозиторий** `midea24` + сабмодуль Tesy (`vendor/tesy-platform` → tesy-platform@`0457551`, ветка main) — 13.12
- [x] **2. Каркас сайта** — Next.js 16, токены дизайн-системы, ru/ro, `/api/health`, `robots.txt`, Dockerfile — 13.12. Проверено: `tsc` без ошибок, `next build` проходит; запущенный сервер отдаёт `/` (ru, `lang="ru-MD"`), `/ro` (ro), `/ru` → 307 на `/`, `/de` → 404, `/api/health` → `{"ok":true,"db":false}` без базы. Docker-образ ещё не собирался (в среде ассистента нет Docker) — проверить на Mac: `docker build -t midea24-site .`
- [ ] **3. Сид** сайта и категорий в общую базу — `scripts/seed-site.sql` готов и проверен на всех миграциях Tesy (PGlite): создаёт сайт и 6 категорий, повторный запуск ничего не дублирует, работает и если сайт заведён в админке руками. Запустить: раздел 13, шаги 2 и 4.3. Услуги — после цен от владельца
- [ ] **4. Парсер h-t.md** — `src/lib/parser/ht-parse.ts` + тесты на сохранённых страницах + синхронизация + `scripts/parse-ht.ts` + `/api/cron/sync-ht` *(ждёт сохранённые страницы, раздел 10)*
- [ ] **5. Страницы** — главная, каталог и категории, товар, услуги и страница услуги, зона обслуживания, контакты, «спасибо», политика конфиденциальности
- [ ] **6. Заявки** — форма → `Lead` в общей базе → Telegram → админка; кнопки WhatsApp/Telegram/Viber
- [ ] **7. Docker и сервер** — сервис `midea24` (образ `midea24-site`) в `/opt/sites/docker-compose.yml`, сеть `shared`, окружение `/opt/sites/midea24/.env`, nginx и сертификат — раздел 13, шаги 4–6
- [ ] **8. CI/CD** — `.github/workflows/deploy.yml` написан (проверки → образ в ghcr.io → деплой с проверкой здоровья и откатом → проверка снаружи); YAML и shell-скрипты проверены на синтаксис, в реальном GitHub ещё не запускался. Нужны: файл в репозитории, секреты, сервис на сервере — раздел 13. Синхронизация с h-t.md по расписанию — вместе с парсером
- [ ] **9. Запуск** — DNS, проверка товаров, `isPublished = true`, сквозной тест заявки, счётчики, Search Console

---

## 10. Что нужно от владельца

### Сейчас — чтобы работа не стояла

1. ~~**GitHub:** создать репозиторий~~ — готово: https://github.com/CreciunValeri/midea24. Отправка кода и настройка CI/CD — раздел 13.
2. **Две страницы h-t.md для тестов парсера** — открыть в Chrome, `Cmd+S`, формат «Веб-страница, только HTML», сохранить в `~/Projects/Midea24/fixtures/`:
   - https://h-t.md/ru/kondicionery/midea/ → `ht-midea-listing.html`
   - https://h-t.md/ru/aer-conditionat-midea-ag11a-12hrdn8i/ → `ht-midea-product.html`
3. **Каталог:** у h-t.md только 6 моделей Midea (все настенные). Откуда брать остальные — официальный дистрибьютор Midea в Молдове, прайс поставщика, или пока работаем с этими шестью? `___`
4. **Локальная база:** чтобы сайт на Mac работал с данными, должна быть поднята локальная база Tesy (раздел 11).

### Данные для сайта — нужны к запуску

| Поле | Значение |
|---|---|
| Название для клиентов | `___` |
| Юридическое название, IDNO | `___` |
| Статус: официальный дилер Midea? (да / нет; есть ли документ) | `___` |
| Основной телефон | `___` |
| WhatsApp / Viber / Telegram для клиентов | `___` |
| Email | `___` |
| Адрес офиса или склада (или «только выезд») | `___` |
| Часы работы (пн–пт, сб, вс) | `___` |
| Зона выезда: Кишинёв, Бэльцы, остальная Молдова — цена выезда, за км | `___` |
| Монтаж по мощности: 7–9k / 12k / 18k / 24k BTU, MDL | `___` |
| Демонтаж, чистка, дозаправка, диагностика, ремонт, MDL | `___` |
| Гарантия на монтаж, мес. | `___` |
| Оплата: наличные / карта / перевод / рассрочка (с каким банком) | `___` |
| Цена кондиционеров: как у h-t.md, наценка в %, или своя | `___` |
| Фото: свои фото монтажей и бригады; можно ли брать фото товаров у h-t.md / дистрибьютора | `___` |

### Технические доступы

| Что | Значение |
|---|---|
| Где зарегистрирован домен midea24.md, есть ли доступ к DNS | `___` |
| VPS — тот же сервер, что у tesy.md? | `___` |
| Уведомления о заявках — тот же Telegram-чат, что у tesy.md, или отдельный | `___` |
| Счётчики: создать GA4 / Яндекс.Метрику / GTM для midea24.md, Google Search Console | `___` |
| Доступ GitHub Actions к приватному tesy-platform (ключ развёртывания) — инструкция будет на шаге 8 | — |

---

## 11. Команды

**Первый запуск на Mac** (после того как ассистент закоммитит каркас):
```
cd ~/Projects/Midea24
git submodule update --init        # скачать общий код Tesy в vendor/
npm run setup:platform             # зависимости сабмодуля + Prisma-клиент
npm install
cp .env.example .env.local         # вписать DATABASE_URL
npm run dev                        # http://localhost:3024
```

**Локальная база** — та же, что для разработки Tesy:
```
docker compose -f ~/Projects/Tesy/deploy/local/docker-compose.dev.yml up -d
# DATABASE_URL=postgresql://tesy:tesy@localhost:5432/tesy_platform
```
Схему в неё накатывает репозиторий Tesy (`npm run migrate:deploy -w @tesy/db` в папке Tesy), не этот.

**Сид сайта в базу:** раздел 13, шаг 2.3 (локально) и шаг 4.3 (сервер)
**Сборка:** `npm run build` · **Docker:** `docker build -t midea24-site .`
**Обновить общий код Tesy:** `git submodule update --remote vendor/tesy-platform`, затем сборка и коммит.

---

## 12. Журнал

- **10.12.2026** — анализ платформы Tesy и топ-5 сайтов с Midea, концепция, архитектура, дизайн-система, макеты главной, товара и услуги.
- **13.12.2026** — план реализации. Решено вести отдельный репозиторий `midea24` с сабмодулем Tesy. Проверено: страница бренда на h-t.md — `/ru/kondicionery/midea/`, 6 кондиционеров + Wi-Fi модуль; robots.txt допускает обход без параметров. Создан этот документ.
- **13.12.2026** — создан репозиторий `midea24` (локально, ветка main), сабмодуль Tesy на коммите `0457551`; каркас сайта на стеке te4ki.net (Next 16.4.6, next-intl 4.15.3, Tailwind 4), токены дизайн-системы в `src/app/globals.css`, ru/ro, `/api/health`, `robots.txt` закрыт, Dockerfile, `scripts/setup-platform.sh`, `scripts/seed-site.ts`. Сборка и маршруты проверены в чистой копии.
- **13.12.2026** — репозиторий на GitHub: `CreciunValeri/midea24`; адрес сабмодуля сделан относительным; сид переведён в SQL и проверен на миграциях Tesy; написан конвейер CI/CD `.github/workflows/deploy.yml`; в разделе 13 — команды для Mac и сервера.
- **13.12.2026** — первый запуск CI/CD упал: `TESY_PLATFORM_TOKEN` отклонён GitHub (HTTP 401), сервер не принял SSH-ключ. Конвейер исправлен: код сайта берётся встроенным токеном (репозиторий публичный), сабмодуль — отдельным шагом с понятной ошибкой про токен; определение архитектуры сервера по SSH убрано (настройка `capture_stdout` не поддерживается `appleboy/ssh-action@v1.2.0`) — вместо него переменная `SERVER_PLATFORM`, по умолчанию `linux/amd64`.

---

## 13. Запуск на сервере через CI/CD — команды по порядку

Подставляйте своё: `IP_СЕРВЕРА` — адрес VPS; `deploy` — пользователь деплоя (тот же, что у tesy-platform; если у вас он называется иначе — замените везде).
Как устроено: при каждом `git push` в `main` GitHub Actions проверяет код, собирает Docker-образ в `ghcr.io`, по SSH заходит на сервер, скачивает образ и перезапускает только сервис `midea24` в общем стеке `/opt/sites`; если сайт не ответил на `/api/health` за 90 секунд — откатывается на прежний образ. Файл конвейера — `.github/workflows/deploy.yml`.

### Шаг 1. Mac — положить файл конвейера и отправить код на GitHub

Файл `.github/workflows/deploy.yml` ассистент записать в папку не может (защищённый путь) — сохраните присланный в чате файл:
```bash
cd ~/Projects/Midea24
mkdir -p .github/workflows
mv ~/Downloads/deploy.yml .github/workflows/deploy.yml
git add .github/workflows/deploy.yml
git commit -m "CI/CD: деплой на VPS через ghcr.io"
git push -u origin main
```
Remote уже настроен: `git@github.com:CreciunValeri/midea24.git`. Первый запуск конвейера после push пройдёт только проверки — деплой пропускается, пока не заданы секреты (шаг 3).

### Шаг 2. Mac — проверить сайт локально
```bash
# 2.1 локальная база Tesy
docker compose -f ~/Projects/Tesy/deploy/local/docker-compose.dev.yml up -d
# 2.2 схема базы — из репозитория Tesy (если база новая; файлы Tesy не меняются)
cd ~/Projects/Tesy && DATABASE_URL=postgresql://tesy:tesy@localhost:5432/tesy_platform npm run migrate:deploy -w @tesy/db
# 2.3 сайт
cd ~/Projects/Midea24
npm run setup:platform
npm install
cp .env.example .env.local
docker compose -f ~/Projects/Tesy/deploy/local/docker-compose.dev.yml exec -T postgres \
  psql -v ON_ERROR_STOP=1 -U tesy -d tesy_platform < scripts/seed-site.sql
npm run dev
# 2.4 в другом окне Терминала
curl -s http://localhost:3024/api/health      # ждём {"ok":true,"site":"midea24.md","db":true}
docker build -t midea24-site .                # образ собирается так же, как в CI
```

### Шаг 3. Mac — ключ деплоя и секреты GitHub
```bash
brew install gh                 # если ещё нет
gh auth login                   # GitHub.com → HTTPS → вход через браузер

# отдельный ключ деплоя для этого репозитория
ssh-keygen -t ed25519 -f ~/.ssh/midea24_deploy -N "" -C "midea24 deploy"
cat ~/.ssh/midea24_deploy.pub   # эту строку — на сервер, шаг 4.1

gh secret set VPS_HOST    -R CreciunValeri/midea24 --body "IP_СЕРВЕРА"
gh secret set VPS_USER    -R CreciunValeri/midea24 --body "deploy"
gh secret set VPS_SSH_KEY -R CreciunValeri/midea24 < ~/.ssh/midea24_deploy
```
**Токен для сабмодуля** (CI скачивает общий код из приватного tesy-platform; код самого сайта — встроенным токеном GitHub): https://github.com/settings/personal-access-tokens/new → Repository access: *Only select repositories* → `tesy-platform` → Permissions → *Contents: Read-only* → срок — год → Generate. Проверить токен до сохранения (на Mac; ответ должен быть `200`):
```bash
read -s TOKEN    # вставить токен, Enter — на экране не видно
curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $TOKEN" https://api.github.com/repos/CreciunValeri/tesy-platform; unset TOKEN
```
Сохранить — на сайте: https://github.com/CreciunValeri/midea24/settings/secrets/actions → New repository secret (или карандаш у существующего) — или командой:
```bash
gh secret set TESY_PLATFORM_TOKEN -R CreciunValeri/midea24     # вставить токен, Enter
```
Через год токен истечёт — CI упадёт на шаге «Общий код Tesy» с текстом «HTTP 401»: выпустить новый и обновить секрет.

Сервер на ARM (`uname -m` показывает `aarch64`)? Добавить переменную `SERVER_PLATFORM` = `linux/arm64` (Settings → Secrets and variables → Actions → Variables). Для обычного `x86_64` ничего не нужно.

### Шаг 4. Сервер — один раз

**4.1 Ключ деплоя.** Под своим обычным пользователем на сервере:
```bash
echo 'СТРОКА_ИЗ_midea24_deploy.pub' | sudo tee -a /home/deploy/.ssh/authorized_keys
```
Проверка с Mac — вход без пароля и доступ к docker:
```bash
ssh -i ~/.ssh/midea24_deploy deploy@IP_СЕРВЕРА 'docker ps --format "{{.Names}}"'
```

**4.2 Окружение сайта и сервис в общем стеке** — под пользователем `deploy` (`ssh -i ~/.ssh/midea24_deploy deploy@IP_СЕРВЕРА`):
```bash
mkdir -p /opt/sites/midea24
{
  echo "NEXT_PUBLIC_SITE_URL=https://midea24.md"
  echo "SITE_SLUG=midea24"
  grep -h '^DATABASE_URL=' /opt/sites/tesy-platform/sites/admin/.env
  grep -h '^TELEGRAM_BOT_TOKEN=\|^TELEGRAM_ADMIN_CHAT_ID=' /opt/sites/tesy-platform/sites/tesy-md/.env
  echo "ADMIN_PUBLIC_URL=https://admin.tesy.md"
  echo "CRON_SECRET=$(openssl rand -hex 32)"
  echo "PARSE_DRY_RUN=1"
} > /opt/sites/midea24/.env
chmod 600 /opt/sites/midea24/.env
cut -c1-30 /opt/sites/midea24/.env            # строки на месте (значения обрезаны)

cd /opt/sites
cp docker-compose.yml docker-compose.yml.bak-$(date +%F)
grep -n -A10 '^  te4ki:' docker-compose.yml    # образец: отступы и как подключена сеть shared
nano docker-compose.yml                        # добавить в services блок ниже
docker compose config --services | grep -x midea24   # должно вывести: midea24
```
Блок для `services:` (отступы — как у `te4ki`; если у него сеть записана иначе, повторите так же):
```yaml
  midea24:
    image: midea24-site:latest
    pull_policy: never
    restart: unless-stopped
    env_file: ./midea24/.env
    networks:
      - shared
```
Запускать сервис руками не нужно: образ привезёт CI на шаге 5. `pull_policy: never` — compose не пытается искать этот образ на Docker Hub.

**4.3 Сайт и категории в общей базе.** С Mac:
```bash
scp -i ~/.ssh/midea24_deploy ~/Projects/Midea24/scripts/seed-site.sql deploy@IP_СЕРВЕРА:/tmp/
```
На сервере:
```bash
cd /opt/sites
docker compose exec -T tesy-postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < /tmp/seed-site.sql
```
Ожидаемо в конце: `midea24 | f | 6`. В админке → «Сайты» появится Midea24.md со статусом «наполняется». Повторный запуск ничего не дублирует.

### Шаг 5. Первый деплой
С Mac:
```bash
gh workflow run "Deploy to VPS" -R CreciunValeri/midea24
gh run watch -R CreciunValeri/midea24
```
Дальше деплой идёт сам при каждом `git push` в `main`. Проверка на сервере:
```bash
cd /opt/sites
docker compose ps midea24
docker compose logs --tail 50 midea24
docker compose exec midea24 node -e "fetch('http://'+require('os').hostname()+':3000/api/health').then(r=>r.text()).then(console.log)"
# ждём {"ok":true,"site":"midea24.md","db":true}
```

### Шаг 6. Домен и HTTPS
**6.1 DNS** у регистратора midea24.md: A-записи `midea24.md` и `www.midea24.md` → `IP_СЕРВЕРА`. Проверка с Mac:
```bash
dig +short midea24.md
dig +short www.midea24.md
```
**6.2 nginx и сертификат.** Общий nginx и certbot всех сайтов сервера живут в `/opt/infra`, их настройки есть только на сервере — в репозиториях их нет, а ошибка в них останавливает все сайты сразу (tesy.md, admin, te4ki.net). Поэтому сначала посмотреть, как подключён te4ki.net, — **и прислать вывод ассистенту**, он даст точные команды:
```bash
cd /opt/infra
grep -n -A12 'nginx:\|certbot:' docker-compose.yml
grep -rln 'te4ki.net' . --include=*.conf
sudo find / -path '*letsencrypt/renewal/te4ki.net.conf' 2>/dev/null | head -1 | xargs -r sudo cat
```
Общая схема: конфиг `midea24.md` по образцу te4ki.net с `proxy_pass http://midea24:3000`, проверка `nginx -t`, перезагрузка nginx, выпуск сертификата на `midea24.md` и `www.midea24.md` тем же способом, что у te4ki.net.

**6.3 Проверка снаружи в CI** — когда https://midea24.md открывается:
```bash
gh variable set SITE_URL -R CreciunValeri/midea24 --body "https://midea24.md"
```

### Шаг 7. Плановая синхронизация с h-t.md — после задачи 4 (парсер)
Файл `.github/workflows/sync-ht.yml` появится вместе с парсером. Секрет — тот же `CRON_SECRET`, что на сервере:
```bash
gh secret set CRON_SECRET -R CreciunValeri/midea24 \
  --body "$(ssh -i ~/.ssh/midea24_deploy deploy@IP_СЕРВЕРА 'grep ^CRON_SECRET= /opt/sites/midea24/.env | cut -d= -f2-')"
```

### Шаг 8. Запуск сайта — когда наполнен
- Ассистент открывает `robots.txt` и добавляет sitemap (правка кода → push → деплой сам).
- Админка → «Сайты» → Midea24.md → «Опубликован»; товары от парсера — включить после проверки.
- Сквозной тест: заявка с сайта → уведомление в Telegram → заявка в админке.
- Search Console, счётчики — по данным из раздела 10.

### Обслуживание
```bash
# Откат на прошлую версию (SHA удачного коммита — в списке запусков Actions)
gh workflow run "Deploy to VPS" -R CreciunValeri/midea24 -f tag=SHA_КОММИТА
# То же руками на сервере
cd /opt/sites && docker tag midea24-site:previous midea24-site:latest && docker compose up -d --no-build midea24

# Обновить общий код Tesy (например, после новой миграции в tesy-platform)
cd ~/Projects/Midea24
git submodule update --remote vendor/tesy-platform
npm run setup:platform && npm run typecheck && npm run build
git add vendor/tesy-platform && git commit -m "Общий код Tesy: обновление" && git push
```
