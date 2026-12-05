import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, t } from '../../../lib/i18n';
import { ModulePlaceholder } from '../../../components/layout/ModulePlaceholder';

type Props={params:Promise<{locale:string}>};
export const dynamic = 'force-static';
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return {title:t(locale,'module.frameworks')+' — Beyond Technology',robots:{index:false,follow:false}};
}
export default async function Page({params}:Props){
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return <ModulePlaceholder locale={locale} id="frameworks" />;
}
