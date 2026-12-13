/**
 * Корневой layout — проходной. html и body рендерит src/app/[locale]/layout.tsx,
 * потому что атрибут lang зависит от языка (документированный приём next-intl).
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
