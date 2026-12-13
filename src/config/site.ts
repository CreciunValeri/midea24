/**
 * Данные сайта. Пустые контакты заполняются по MIDEA24.md (раздел 10);
 * пустое значение на сайте не показывается.
 */
export const site = {
  name: 'Midea24',
  domain: 'midea24.md',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://midea24.md',
  /** Слаг сайта в общей базе платформы Tesy */
  slug: process.env.SITE_SLUG || 'midea24',
  contacts: {
    phone: '',
    whatsapp: '',
    viber: '',
    telegram: '',
    email: '',
  },
  hreflang: { ru: 'ru-MD', ro: 'ro-MD' },
} as const;
