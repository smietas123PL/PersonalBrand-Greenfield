import { notFound } from 'next/navigation';
import { isLocale } from '../../lib/i18n';
import { Hero } from '../../modules/home/Hero';

export const dynamic = 'force-static';
export default async function LocaleHome({params}: {params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return <main id="main-content" tabIndex={-1} className="shell-main"><Hero locale={locale}/></main>;
}
