import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

const ids=['about','experience','expertise','projects','case-studies','insights','frameworks','vision','connect'];
const names={en:['About','Experience','Expertise','Projects','Case Studies','Insights','Frameworks','Vision','Connect'],pl:['O mnie','Doświadczenie','Kompetencje','Projekty','Studia przypadków','Publikacje','Modele','Wizja','Kontakt']};
const sizes=[{width:320,height:640},{width:390,height:844},{width:768,height:1024},{width:1440,height:900}];
for(const locale of ['en','pl'] as const){
  const pl=locale==='pl';
  const explorerName=pl?'Ekosystem':'Ecosystem Explorer';
  const featuredName=pl?'Wyróżnione treści':'Featured content';
  test('homepage_explorer: '+locale+' native links, order, placeholder status and empty featured content',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce',viewport:sizes[1]});
    try{
      const page=await context.newPage();
      await page.goto('/'+locale);
      const main=page.getByRole('main');
      await expect(main.getByRole('heading',{level:1})).toHaveCount(1);
      const nav=main.getByRole('navigation',{name:explorerName,exact:true});
      await expect(nav).toBeVisible({timeout:5000});
      const links=nav.getByRole('link');
      await expect(links).toHaveCount(9);
      expect(await links.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).toEqual(ids.map(id=>'/'+locale+'/'+id));
      for(let i=0;i<ids.length;i++){
        await expect(links.nth(i)).toHaveAccessibleName(names[locale][i]);
        const status=links.nth(i).locator('[data-module-status]');
        if(i===3||i===4) await expect(status).toHaveText(pl?'W budowie':'Coming Soon');
        else await expect(status).toHaveCount(0);
      }
      const hero=main.getByRole('region',{name:'Beyond Technology',exact:true});
      const cta=hero.getByRole('link',{name:pl?'Poznaj moduły':'Explore modules',exact:true});
      await expect(cta).toHaveAttribute('href','#ecosystem-explorer');
      await cta.focus(); await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/#ecosystem-explorer$/);
      await expect(nav).toBeInViewport();
      const featured=main.getByRole('region',{name:featuredName,exact:true});
      await expect(featured.getByText(pl?'Brak opublikowanych treści.':'No published content yet.',{exact:true})).toBeVisible();
      await expect(featured.getByRole('article')).toHaveCount(0);
      expect(await featured.getByRole('link').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).toEqual(['/'+locale+'/insights','/'+locale+'/frameworks']);
      await links.nth(0).focus(); await expect(links.nth(0)).toHaveCSS('outline-style','solid');
      await page.keyboard.press('Enter'); await expect(page).toHaveURL(new RegExp('/'+locale+'/about$'));
    }finally{await context.close();}
  });
  for(const theme of ['adaptive','light','dark'] as const){
    test('homepage visual: '+locale+' '+theme+' explorer and featured responsive',async({page})=>{
      test.setTimeout(90000);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.addInitScript(value=>localStorage.setItem('pbg-theme',value),theme);
      await page.goto('/'+locale);
      const nav=page.getByRole('main').getByRole('navigation',{name:explorerName,exact:true});
      const featured=page.getByRole('main').getByRole('region',{name:featuredName,exact:true});
      await expect(nav).toBeVisible({timeout:5000});
      await expect(featured).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      await expect(nav).toHaveCSS('background-color',theme==='light'?'rgb(246, 244, 239)':'rgb(16, 28, 44)');
      await expect(featured).toHaveCSS('background-color',theme==='dark'?'rgb(16, 28, 44)':'rgb(246, 244, 239)');
      for(const size of sizes){
        await page.setViewportSize(size);
        await page.evaluate(async()=>{await document.fonts.ready;});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width);
        for(const link of [...await nav.getByRole('link').all(),...await featured.getByRole('link').all()]){
          const bounds=await link.boundingBox();
          expect(bounds?.width).toBeGreaterThanOrEqual(44);
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
        if(process.env.PBG_CI_VISUAL==='1'){
          for(const [section,locator] of [['explorer',nav],['featured',featured]] as const){
            const bytes=await locator.screenshot({type:'jpeg',quality:42,animations:'disabled'});
            expect(bytes.length).toBeLessThan(150000);
            const id='homepage-'+section+'-'+locale+'-'+theme+'-'+size.width;
            const encoded=bytes.toString('base64'),chunks=Math.ceil(encoded.length/2048);
            console.log('PBG_HOMEPAGE_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
            for(let i=0;i<chunks;i++)console.log('PBG_HOMEPAGE_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
            console.log('PBG_HOMEPAGE_END',id);
          }
        }
      }
    });
  }
}
