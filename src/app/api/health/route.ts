import { NextResponse } from 'next/server';
import { midea24SiteId } from '@/lib/db';

/**
 * Проверка после деплоя и мониторинг. 200 — сервер жив; поле db — найден ли сайт в общей базе
 * (база недоступна — сайт всё равно отвечает на последних данных).
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  let db = false;
  try {
    db = Boolean(await midea24SiteId());
  } catch {
    db = false;
  }
  return NextResponse.json({ ok: true, site: 'midea24.md', db }, { headers: { 'Cache-Control': 'no-store' } });
}
