import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { isLocale, locales, t } from '../../lib/i18n';
import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';
import { ThemeProvider } from '../../components/theme/ThemeProvider';
import { ThemeBootstrap } from '../../components/theme/ThemeBootstrap';
import '../globals.css';

type Props = { children: ReactNode; params: Promise<{ locale: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: Pick<Props,'params'>): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  return { title: t(locale,'home.title') + ' — Preview', robots: {index:false,follow:false} };
}
export default async function LocaleLayout({ children, params }: Props) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  return <html lang={locale} suppressHydrationWarning><head><ThemeBootstrap /></head><body className="application-shell"><ThemeProvider><Header locale={locale} />{children}<Footer locale={locale} /></ThemeProvider></body></html>;
}
