import { notFound } from 'next/navigation';
import { isLocale, t } from '../../lib/i18n';
import { Button } from '../../components/ui/Button';

export const dynamic = 'force-static';
export default async function LocaleHome({params}: {params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl place-content-center px-6 py-16 text-center">
      <h1 data-font-role="display" className="text-4xl sm:text-5xl">{t(locale,'home.title')}</h1>
      <p className="mt-5 text-lg">{t(locale,'home.pending')}</p>
      <div className="mt-8"><Button href="/" variant="secondary">{t(locale,'language.back')}</Button></div>
    </main>
  );
}
