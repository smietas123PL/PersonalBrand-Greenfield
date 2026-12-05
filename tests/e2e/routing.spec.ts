import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

test('locale_parity: root offers equal native links without JavaScript', async ({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,locale:'de-DE'});
  try {
    const page=await context.newPage();
    await context.addCookies([{name:'locale',value:'de',url:'http://127.0.0.1:3100/'}]);
    const response=await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('link',{name:'English',exact:true})).toHaveAttribute('href','/en');
    await expect(page.getByRole('link',{name:'Polski',exact:true})).toHaveAttribute('href','/pl');
    await page.getByRole('link',{name:'Polski',exact:true}).click();
    await expect(page).toHaveURL(/\/pl$/);
    await expect(page.locator('html')).toHaveAttribute('lang','pl');
    await expect(page.getByRole('heading',{level:1})).toHaveText('Beyond Technology');
    await expect(page.getByRole('region',{name:'Beyond Technology'}).getByText('Marka osobista',{exact:true})).toBeVisible();
  } finally {await context.close();}
});

test('locale_parity: unknown locales are real HTTP 404',async({request})=>{
  for(const path of ['/de','/EN','/pl-PL','/unknown/extra']) {
    const response=await request.get(path,{maxRedirects:0});
    expect(response.status(),path).toBe(404);
  }
});

for(const entry of [{path:'/en',lang:'en',heading:'Beyond Technology',identity:'Personal Brand',pending:'In preparation'},{path:'/pl',lang:'pl',heading:'Beyond Technology',identity:'Marka osobista',pending:'W przygotowaniu'}]){
  test('locale_parity: '+entry.lang+' static HTML and explicit language',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false,locale:'de-DE'});
    try {
      const page=await context.newPage();
      const response=await page.goto(entry.path);
      expect(response?.status()).toBe(200);
      expect(response?.headers()['x-robots-tag']).toContain('noindex');
      await expect(page.locator('html')).toHaveAttribute('lang',entry.lang);
      await expect(page.getByRole('heading',{level:1})).toHaveText(entry.heading);
      await expect(page.getByRole('region',{name:'Beyond Technology'}).getByText(entry.identity,{exact:true})).toBeVisible();
      await expect(page.getByText(entry.pending,{exact:true})).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
    } finally {await context.close();}
  });
}
for(const path of ['/','/en','/pl']){
  test('routing visual: '+path,async({page})=>{
    await page.goto(path);
    for(const vp of [{width:390,height:844},{width:1440,height:900}]){
      await page.setViewportSize(vp);
      await page.evaluate(async()=>{await document.fonts.ready;});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      if(process.env.PBG_CI_VISUAL==='1'){
        const bytes=await page.screenshot({type:'jpeg',quality:48,fullPage:true,animations:'disabled'});
        expect(bytes.length).toBeLessThan(150000);
        const id='routing-'+(path.slice(1)||'root')+'-'+vp.width, encoded=bytes.toString('base64'), chunks=Math.ceil(encoded.length/2048);
        console.log('PBG_ROUTE_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
        for(let i=0;i<chunks;i++)console.log('PBG_ROUTE_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
        console.log('PBG_ROUTE_END',id);
      }
    }
  });
}
