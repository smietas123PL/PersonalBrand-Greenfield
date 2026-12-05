import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

const ids=['about','experience','expertise','projects','case-studies','insights','frameworks','vision','connect'];
test('overlay_keyboard: focus trap, inert background, Escape and focus restoration',async({page})=>{
  await page.goto('/en');
  await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeVisible();
  // The modal makes the trigger inert; use its stable ID to inspect aria-expanded.
  const opener=page.locator('#overlay-menu-trigger');
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
  const close=dialog.getByRole('button',{name:'Close menu'});
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();
  await expect(opener).toHaveAttribute('aria-expanded','true');
  expect(await dialog.evaluate(el=>el.matches(':modal'))).toBe(true);
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  for(let i=0;i<30;i++){
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  }
  for(let i=0;i<20;i++){
    await page.keyboard.press('Shift+Tab');
    expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  }
  await page.locator('#main-content').evaluate(el=>(el as HTMLElement).focus());
  expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(opener).toHaveAttribute('aria-expanded','false');
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  await opener.click();
  await close.click();
  await expect(opener).toBeFocused();
});

for(const locale of ['en','pl'] as const){
  test('overlay_keyboard: '+locale+' nine equal links and navigation closes overlay',async({page})=>{
    await page.goto('/'+locale);
    const opener=page.getByRole('button',{name:'Menu',exact:true});
    await opener.click();
    const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
    const nav=dialog.getByRole('navigation',{name:locale==='en'?'Modules':'Moduły',exact:true});
    const links=nav.getByRole('link');
    await expect(links).toHaveCount(9);
    expect(await links.evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')))).toEqual(ids.map(id=>'/'+locale+'/'+id));
    await links.nth(5).click();
    await expect(page).toHaveURL(new RegExp('/'+locale+'/insights$'));
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading',{level:1})).toHaveText(locale==='en'?'Insights':'Publikacje');
    await opener.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link',{name:locale==='en'?'Insights':'Publikacje',exact:true})).toHaveAttribute('aria-current','page');
    await dialog.getByRole('link',{name:locale==='en'?'Insights':'Publikacje',exact:true}).click();
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(()=>getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  });
}
test('overlay controls: temporary theme and explicit language navigation',async({page})=>{
  await page.goto('/en/vision');
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
  await dialog.getByRole('button',{name:'Light',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(dialog.getByRole('button',{name:'Light',exact:true})).toHaveAttribute('aria-pressed','true');
  await dialog.getByRole('button',{name:'Dark',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await dialog.getByRole('button',{name:'Adaptive',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','adaptive');
  await dialog.getByRole('link',{name:'Polski',exact:true}).click();
  await expect(page).toHaveURL(/\/pl\/vision$/);
  await expect(dialog).toBeHidden();
});
test('overlay mobile touch, reduced motion and responsive scroll',async({browser})=>{
  const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  try{
    const page=await context.newPage();
    await page.goto('/pl');
    await page.getByRole('button',{name:'Menu',exact:true}).tap();
    const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS('animation-name','none');
    for(const viewport of [{width:320,height:640},{width:390,height:844},{width:768,height:1024},{width:844,height:390}]){
      await page.setViewportSize(viewport);
      expect(await dialog.evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      for(const link of await dialog.getByRole('navigation',{name:'Moduły',exact:true}).getByRole('link').all()){
        expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      }
    }
    await dialog.getByRole('link',{name:'Kontakt',exact:true}).tap();
    await expect(page).toHaveURL(/\/pl\/connect$/);
    await expect(dialog).toBeHidden();
  }finally{await context.close();}
});

for(const locale of ['en','pl'] as const){
  test('overlay visual: '+locale+' three themes desktop and mobile',async({page})=>{
    test.setTimeout(90000);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/'+locale);
    await page.getByRole('button',{name:'Menu',exact:true}).click();
    const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
    for(const [theme,label] of (locale==='en'?[['adaptive','Adaptive'],['light','Light'],['dark','Dark']]:[['adaptive','Adaptacyjny'],['light','Jasny'],['dark','Ciemny']])){
      await dialog.getByRole('button',{name:label,exact:true}).click();
      for(const vp of [{width:390,height:844},{width:1440,height:900}]){
        await page.setViewportSize(vp);
        await page.evaluate(async()=>{await document.fonts.ready;});
        await expect(dialog).toHaveCSS('background-color',theme==='light'?'rgb(246, 244, 239)':'rgb(16, 28, 44)');
        const bounds=await dialog.boundingBox();
        expect(bounds?.width).toBe(vp.width);
        expect(bounds?.height).toBe(vp.height);
        expect(await dialog.evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(vp.width);
        if(process.env.PBG_CI_VISUAL==='1'){
          const bytes=await page.screenshot({type:'jpeg',quality:48,animations:'disabled'});
          expect(bytes.length).toBeLessThan(150000);
          const id='overlay-'+locale+'-'+theme+'-'+vp.width;
          const encoded=bytes.toString('base64'),chunks=Math.ceil(encoded.length/2048);
          console.log('PBG_OVERLAY_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
          for(let i=0;i<chunks;i++)console.log('PBG_OVERLAY_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
          console.log('PBG_OVERLAY_END',id);
        }
      }
    }
  });
}

test('overlay motion is bounded and does not hide navigation',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/en');
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Menu',exact:true});
  await expect(dialog).toBeVisible();
  const motion=await dialog.evaluate(el=>{
    const css=getComputedStyle(el);
    return {name:css.animationName,duration:parseFloat(css.animationDuration),opacity:Number(css.opacity)};
  });
  expect(motion.name).not.toBe('none');
  expect(motion.duration).toBeGreaterThan(0);
  expect(motion.duration).toBeLessThanOrEqual(.5);
  expect(motion.opacity).toBeGreaterThanOrEqual(.9);
  await expect(dialog.getByRole('navigation',{name:'Modules',exact:true}).getByRole('link')).toHaveCount(9);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
