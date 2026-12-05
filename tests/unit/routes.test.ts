import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ids=['about','experience','expertise','projects','case-studies','insights','frameworks','vision','connect'];
async function api() {
  expect(existsSync('src/lib/routes.ts'),'route registry is required').toBe(true);
  const path='../../src/lib/routes.ts';
  return import(path);
}

describe('all_nine_routes',()=>{
  it('has exactly nine stable module IDs in agreed order, no Home duplicate',async()=>{
    const {moduleIds}=await api();
    expect(moduleIds).toEqual(ids);
  });
  it.each(['en','pl'])('builds nine unique canonical %s module URLs',async(locale)=>{
    const {moduleIds,routeFor}=await api();
    const actual=moduleIds.map((id:string)=>routeFor(locale,id));
    expect(actual).toEqual(ids.map(id=>'/'+locale+'/'+id));
    expect(new Set(actual).size).toBe(9);
  });
  it('rejects unknown modules, prototype keys, noncanonical values and locales',async()=>{
    const {isModuleId,routeFor}=await api();
    for(const id of ids) expect(isModuleId(id)).toBe(true);
    for(const id of ['','home','toString','__proto__','About','../about','insights/unknown']) {
      expect(isModuleId(id)).toBe(false);
      expect(()=>routeFor('en',id)).toThrow();
    }
    expect(()=>routeFor('de','about')).toThrow();
  });
  it('excludes the reserved static segments from dynamic generation',async()=>{
    const {dynamicModuleIds}=await api();
    expect(dynamicModuleIds).toEqual(['about','experience','expertise','projects','case-studies','vision','connect']);
    expect(existsSync('src/app/[locale]/insights/page.tsx')).toBe(true);
    expect(existsSync('src/app/[locale]/frameworks/page.tsx')).toBe(true);
  });
});
