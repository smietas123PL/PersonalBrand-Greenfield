import { test, expect, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
const key='pbg-theme';
const themes=['adaptive','light','dark'] as const;
const ids=['about','experience','expertise','projects','case-studies','insights','frameworks','vision','connect'];

async function menu(page:Page){
  const opener=page.getByRole('button',{name:'Menu',exact:true});
  await expect(opener).toBeVisible({timeout:5000});
  await opener.click();
  const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
  await expect(dialog).toBeVisible({timeout:5000});
  return dialog;
}
test('preferences_and_equivalent: all themes persist on reload and actual context colors',async({page})=>{
  await page.goto('/en/insights');
  for(const [theme,label] of [['light','Light'],['dark','Dark'],['adaptive','Adaptive']]){
    const dialog=await menu(page);
    await dialog.getByRole('button',{name:label,exact:true}).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    await expect(dialog.getByRole('button',{name:label,exact:true})).toHaveAttribute('aria-pressed','true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#overlay-menu-trigger')).toBeFocused();
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(theme);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    await expect(page.getByRole('main')).toHaveCSS('background-color',theme==='dark'?'rgb(16, 28, 44)':'rgb(246, 244, 239)');
    const again=await menu(page);
    await expect(again.getByRole('button',{name:label,exact:true})).toHaveAttribute('aria-pressed','true');
    await page.keyboard.press('Escape');
  }
});
test('preferences_and_equivalent: denied storage does not prevent choosing a theme or navigation',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Denied','SecurityError')}})});
  await page.goto('/en/vision');
  await expect(page.locator('html')).toHaveAttribute('data-theme','adaptive',{timeout:5000});
  const dialog=await menu(page);
  await dialog.getByRole('button',{name:'Light',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await dialog.getByRole('link',{name:'Polski',exact:true}).click();
  await expect(page).toHaveURL(/\/pl\/vision$/);
  await expect(page.locator('html')).toHaveAttribute('lang','pl');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','adaptive');
  expect(errors).toEqual([]);
});
test('preferences_and_equivalent: invalid stored value defaults without hydration errors or first-paint theme flash',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/hydration|hydrated|did not match|server rendered/i.test(m.text())) errors.push(m.text())});
  await page.addInitScript(k=>{localStorage.setItem(k,'invalid-theme')},key);
  await page.goto('/en');
  await expect(page.locator('html')).toHaveAttribute('data-theme','adaptive',{timeout:5000});
  expect(errors).toEqual([]);
  // Block external Next JS bundles. The local inline pre-paint bootstrap must still work.
  await page.route('**/_next/static/**/*.js',route=>route.abort());
  await page.addInitScript(k=>{localStorage.setItem(k,'light')},key);
  await page.goto('/pl/insights');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.getByRole('main')).toHaveCSS('background-color','rgb(246, 244, 239)');
  await expect(page.getByRole('banner').getByRole('link',{name:'Poznaj moduły'})).toBeVisible();
});
test('preferences_and_equivalent: all 10 locale pairs preserve route, explicit URL overrides preferences',async({page})=>{
  test.setTimeout(90000);
  await page.addInitScript(()=>{localStorage.setItem('locale','de');localStorage.setItem('pbg-theme','dark')});
  for(const id of ['',...ids]){
    await page.goto('/en'+(id?'/'+id:''));
    const dialog=await menu(page);
    const link=dialog.getByRole('link',{name:'Polski',exact:true});
    const target='/pl'+(id?'/'+id:'');
    await expect(link).toHaveAttribute('href',target);
    await link.click();
    await expect(page).toHaveURL(new RegExp(target+'$'));
    await expect(page.locator('html')).toHaveAttribute('lang','pl');
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(dialog).toBeHidden();
    const back=await menu(page);
    await back.getByRole('link',{name:'English',exact:true}).click();
    await expect(page).toHaveURL(new RegExp('/en'+(id?'/'+id:'')+'$'));
    await expect(page.locator('html')).toHaveAttribute('lang','en');
  }
});
test('preferences_and_equivalent: stable content ID contract, different slugs and missing/unsafe pair',async()=>{
  const path='../../src/lib/i18n';
  const api=await import(path);
  expect(typeof api.equivalentPath).toBe('function');
  const approval={publicRepoAllowed:true};
  const index={articles:[
    {id:'synthetic-01',locale:'en',slug:'example-en',status:'approved',approval},
    {id:'synthetic-01',locale:'pl',slug:'przyklad-pl',status:'approved',approval},
    {id:'synthetic-02',locale:'en',slug:'only-en',status:'approved',approval},
    {id:'synthetic-03',locale:'pl',slug:'../unsafe',status:'approved',approval},
    {id:'synthetic-04',locale:'pl',slug:'draft',status:'draft',approval}
  ],frameworks:[]};
  expect(api.equivalentPath('pl','synthetic-01',index)).toBe('/pl/insights/przyklad-pl');
  expect(api.equivalentPath('en','synthetic-01',index)).toBe('/en/insights/example-en');
  for(const id of ['synthetic-02','synthetic-03','synthetic-04','unknown','__proto__']) expect(api.equivalentPath('pl',id,index)).toBeNull();
  expect(api.equivalentPath('pl','vision')).toBe('/pl/vision');
  expect(api.equivalentPath('pl','home')).toBe('/pl');
  expect(api.equivalentPath('pl','missing')).toBeNull();
});
for(const lang of ['en','pl'] as const){
  test('preferences visual: '+lang+' persisted theme, overlay and actual editorial route',async({page})=>{
    test.setTimeout(90000);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/'+lang+'/insights');
    for(const theme of themes){
      const dialog=await menu(page);
      const label=lang==='en'?({adaptive:'Adaptive',light:'Light',dark:'Dark'}[theme]):({adaptive:'Adaptacyjny',light:'Jasny',dark:'Ciemny'}[theme]);
      await dialog.getByRole('button',{name:label,exact:true}).click();
      await page.keyboard.press('Escape');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      for(const vp of [{width:390,height:844},{width:1440,height:900}]){
        await page.setViewportSize(vp);
        await page.evaluate(async()=>{await document.fonts.ready;});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
        if(process.env.PBG_CI_VISUAL==='1'){
          const bytes=await page.screenshot({type:'jpeg',quality:48,animations:'disabled'});
          expect(bytes.length).toBeLessThan(150000);
          const id='prefs-'+lang+'-'+theme+'-'+vp.width;
          const encoded=bytes.toString('base64'),chunks=Math.ceil(encoded.length/2048);
          console.log('PBG_PREFS_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
          for(let i=0;i<chunks;i++)console.log('PBG_PREFS_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
          console.log('PBG_PREFS_END',id);
        }
      }
    }
  });
}
