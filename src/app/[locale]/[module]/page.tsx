import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isLocale, t } from '../../../lib/i18n';
import { dynamicModuleIds, isModuleId } from '../../../lib/routes';
import { ModulePlaceholder } from '../../../components/layout/ModulePlaceholder';

type Props = {params:Promise<{locale:string;module:string}>};
export const dynamic = 'force-static';
export const dynamicParams = false;
export function generateStaticParams() { return dynamicModuleIds.map(module => ({module})); }

export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {locale,module}=await params;
  if(!isLocale(locale)||!isModuleId(module)||module==='insights'||module==='frameworks') notFound();
  return {title:t(locale,'module.'+module)+' — Beyond Technology',robots:{index:false,follow:false}};
}
export default async function ModulePage({params}:Props) {
  const {locale,module}=await params;
  if(!isLocale(locale)||!isModuleId(module)||module==='insights'||module==='frameworks') notFound();
  return <ModulePlaceholder locale={locale} id={module} />;
}
