import { notFound } from 'next/navigation';
import { isLocale } from '../../lib/i18n';
import { HomePage } from '../../modules/home/HomePage';

export const dynamic = 'force-static';
export default async function LocaleHome({params}: {params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return <HomePage locale={locale}/>;
}
