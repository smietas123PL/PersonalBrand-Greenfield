import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

const entries=[
  ['about','About','O mnie'],
  ['experience','Experience','Doświadczenie'],
  ['expertise','Expertise','Kompetencje'],
  ['projects','Projects','Projekty'],
  ['case-studies','Case Studies','Studia przypadków'],
  ['insights','Insights','Publikacje'],
  ['frameworks','Frameworks','Modele'],
  ['vision','Vision','Wizja'],
  ['connect','Connect','Kontakt'],
] as const;

for(const locale of ['en','pl'] as const){
  test('all_nine_routes: '+locale+' Home and all nine real static module pages without JS',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false});
    try{
      const page=await context.newPage();
      const home=await page.goto('/'+locale);
      expect(home?.status()).toBe(200);
      const nav=page.getByRole('navigation',{name:locale==='en'?'Modules':'Moduły',exact:true});
      const links=nav.getByRole('link');
      await expect(links).toHaveCount(9);
      expect(await links.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).toEqual(entries.map(row=>'/'+locale+'/'+row[0]));
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      for(const [id,en,pl] of entries){
        const label=locale==='en'?en:pl;
        const path='/'+locale+'/'+id;
        await nav.getByRole('link',{name:label,exact:true}).click();
        await expect(page).toHaveURL(new RegExp(path+'$'));
        await expect(page.locator('html')).toHaveAttribute('lang',locale);
        await expect(page.getByRole('heading',{level:1})).toHaveText(label);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
        const response=await page.reload();
        expect(response?.status(),path).toBe(200);
        expect(response?.headers()['x-robots-tag']).toContain('noindex');
        await expect(page.getByRole('banner')).toBeVisible();
        await expect(page.getByRole('contentinfo')).toBeVisible();
        if(id==='projects'||id==='case-studies'){
          const main=page.getByRole('main');
          await expect(main.getByText(locale==='en'?'Coming Soon':'W budowie',{exact:true})).toBeVisible();
          await expect(main.getByRole('paragraph')).toHaveCount(1);
        }
      }
      await page.getByRole('banner').getByRole('link',{name:locale==='en'?'Home':'Strona główna',exact:true}).click();
      await expect(page).toHaveURL(new RegExp('/'+locale+'$'));
    }finally{await context.close();}
  });
}
test('all_nine_routes: unknown modules and nested unknown paths return HTTP 404',async({request})=>{
  for(const path of ['/en/unknown','/pl/unknown','/en/home','/pl/About','/en/insights/unknown','/pl/frameworks/unknown','/en/about/extra','/de/about']){
    const response=await request.get(path,{maxRedirects:0});
    expect(response.status(),path).toBe(404);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
  }
});
test('all_nine_routes: keyboard skip and native module navigation without JS',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  try {
  const page=await context.newPage();
  await page.goto('/en');
  await page.keyboard.press('Tab');
  const skip=page.getByRole('link',{name:'Skip to content'});
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('banner').getByRole('link',{name:'Explore modules'}).click();
  await expect(page).toHaveURL(/#module-navigation$/);
  await page.getByRole('navigation',{name:'Modules',exact:true}).getByRole('link',{name:'About',exact:true}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('About');
  }finally{await context.close();}
});
for(const path of ['/en','/pl','/en/insights','/pl/projects']){
  test('shell visual: '+path+' responsive and real shell',async({page})=>{
    await page.goto(path);
    for(const vp of [{width:320,height:640},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]){
      await page.setViewportSize(vp);
      await page.evaluate(async()=>{await document.fonts.ready;});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      if(process.env.PBG_CI_VISUAL==='1'&&[390,1440].includes(vp.width)){
        const bytes=await page.screenshot({type:'jpeg',quality:48,fullPage:true,animations:'disabled'});
        expect(bytes.length).toBeLessThan(150000);
        const id='shell-'+path.slice(1).replaceAll('/','-')+'-'+vp.width;
        const encoded=bytes.toString('base64'),chunks=Math.ceil(encoded.length/2048);
        console.log('PBG_SHELL_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
        for(let i=0;i<chunks;i++)console.log('PBG_SHELL_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
        console.log('PBG_SHELL_END',id);
      }
    }
  });
}
