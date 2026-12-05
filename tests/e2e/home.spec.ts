import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

const viewports=[{width:320,height:640},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}];
for(const locale of ['en','pl'] as const){
  const pl=locale==='pl';
  test('hero_accessible: '+locale+' real H1 and native CTA without JS or motion',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce',viewport:viewports[0]});
    try{
      const page=await context.newPage();
      const response=await page.goto('/'+locale);
      expect(response?.status()).toBe(200);
      const hero=page.getByRole('region',{name:'Beyond Technology',exact:true});
      await expect(hero).toBeVisible({timeout:5000});
      await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
      await expect(hero.getByRole('heading',{level:1})).toHaveText('Beyond Technology');
      await expect(hero.getByText(pl?'Marka osobista':'Personal Brand',{exact:true})).toBeVisible();
      await expect(hero.getByText(pl?'W przygotowaniu':'In preparation',{exact:true})).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      const explorer=hero.getByRole('link',{name:pl?'Poznaj moduły':'Explore modules',exact:true});
      const about=hero.getByRole('link',{name:pl?'O mnie':'About',exact:true});
      await expect(explorer).toHaveAttribute('href','#ecosystem-explorer');
      await expect(about).toHaveAttribute('href','/'+locale+'/about');
      await explorer.focus();
      await expect(explorer).toHaveCSS('outline-style','solid');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/#ecosystem-explorer$/);
      await expect(page.getByRole('main').getByRole('navigation',{name:pl?'Ekosystem':'Ecosystem Explorer',exact:true})).toBeInViewport();
      await about.click();
      await expect(page).toHaveURL(new RegExp('/'+locale+'/about$'));
      await expect(page.getByRole('heading',{level:1})).toHaveText(pl?'O mnie':'About');
    }finally{await context.close();}
  });
  for(const theme of ['adaptive','light','dark'] as const){
    test('hero visual: '+locale+' '+theme+' responsive and reduced motion',async({page})=>{
      test.setTimeout(60000);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.addInitScript(value=>localStorage.setItem('pbg-theme',value),theme);
      await page.goto('/'+locale);
      const hero=page.getByRole('region',{name:'Beyond Technology',exact:true});
      await expect(hero).toBeVisible({timeout:5000});
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      await expect(hero).toHaveCSS('background-color',theme==='light'?'rgb(246, 244, 239)':'rgb(16, 28, 44)');
      for(const viewport of viewports){
        await page.setViewportSize(viewport);
        await page.evaluate(async()=>{await document.fonts.ready;});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        await expect(hero.getByRole('heading',{level:1})).toBeVisible();
        const reveal=hero.locator('.ui-reveal');
        await expect(reveal).toHaveCSS('animation-name','none');
        await expect(reveal).toHaveCSS('opacity','1');
        for(const link of await hero.getByRole('link').all()){
          const size=await link.boundingBox();
          expect(size?.width).toBeGreaterThanOrEqual(44);
          expect(size?.height).toBeGreaterThanOrEqual(44);
        }
        if(process.env.PBG_CI_VISUAL==='1'){
          const bytes=await page.screenshot({type:'jpeg',quality:42,animations:'disabled'});
          expect(bytes.length).toBeLessThan(150000);
          const id='hero-'+locale+'-'+theme+'-'+viewport.width,encoded=bytes.toString('base64'),chunks=Math.ceil(encoded.length/2048);
          console.log('PBG_HERO_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
          for(let i=0;i<chunks;i++)console.log('PBG_HERO_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
          console.log('PBG_HERO_END',id);
        }
      }
    });
  }
}
