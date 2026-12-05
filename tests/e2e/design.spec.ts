import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createElement, type ReactNode, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test, expect, type Page } from '@playwright/test';

type Primitive = ComponentType<Record<string, unknown> & { children?: ReactNode }>;
async function specimen() {
  const ui: Record<string, Primitive> = {};
  for (const name of ['Button','Card','Section','MotionReveal']) {
    expect(existsSync('src/components/ui/'+name+'.tsx'), 'Required UI primitive: '+name).toBe(true);
    const path = '../../src/components/ui/'+name;
    const module = await import(path);
    ui[name] = module[name] as Primitive;
  }
  const { Button, Card, Section, MotionReveal } = ui;
  const h = createElement;
  return renderToStaticMarkup(h('div', {id:'design-specimen'},
    h(Section,{id:'cinematic',title:'Design system',context:'cinematic'},
      h(MotionReveal,null,
        h('p',{'data-font-role':'functional'},'Reusable components · Komponenty wielokrotnego użytku'),
        h('div',{className:'specimen-actions'},
          h(Button,{href:'#editorial',variant:'primary'},'Explore / Zobacz'),
          h('form',{action:'/',method:'get'},
            h(Button,{type:'submit',name:'action',value:'confirmed',variant:'secondary'},'Confirm / Potwierdź'),
            h(Button,{disabled:true},'Unavailable'))))),
    h(Section,{id:'editorial',title:'Editorial context',context:'editorial'},
      h(Card,null,h('h3',{'data-font-role':'display'},'Perspective and clarity'),
        h('p',{'data-font-role':'editorial'},'Zażółć gęślą jaźń. A readable, accessible foundation.'),
        h(Button,{href:'#cinematic',variant:'secondary'},'Back / Wróć')))));
}
async function mount(page: Page, theme = 'adaptive') {
  await page.goto('/');
  const html = await specimen();
  await page.evaluate(({html,theme}) => {
    document.documentElement.dataset.theme = theme;
    const main=document.querySelector('main')!;
    main.removeAttribute('class');
    main.innerHTML=html;
    const css=document.createElement('style');
    css.textContent='#design-specimen{max-width:1120px;margin:auto;padding:clamp(16px,5vw,56px)} #design-specimen .specimen-actions,#design-specimen form{display:flex;flex-wrap:wrap;gap:12px;align-items:center} #design-specimen p{margin-block:12px 20px} #design-specimen h3{font-size:clamp(22px,3vw,34px);line-height:1.2}';
    document.head.append(css);
  },{html,theme});
  await page.evaluate(async () => {await document.fonts.ready;});
}

test('reduced_motion_visible: motion is disabled and content stays visible', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await mount(page);
  const reveal=page.locator('.ui-reveal');
  await expect(reveal).toBeVisible();
  await expect(reveal).toHaveCSS('opacity','1');
  await expect(reveal).toHaveCSS('transform','none');
  await expect(reveal).toHaveCSS('animation-name','none');
  await expect(page.getByRole('link',{name:'Explore / Zobacz'})).toHaveCSS('transition-duration','0s');
  await expect(page.getByRole('region',{name:'Design system'})).toBeVisible();
  await expect(page.getByRole('region',{name:'Editorial context'})).toBeVisible();
});

test('reduced_motion_visible: keyboard focus, native link and form action, disabled button',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce'});
  try {
    const page=await context.newPage();
    await mount(page);
    const link=page.getByRole('link',{name:'Explore / Zobacz'});
    const submit=page.getByRole('button',{name:'Confirm / Potwierdź'});
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('outline-style','solid');
    await expect(link).toHaveCSS('outline-width','2px');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#editorial$/);
    await submit.focus();
    await expect(submit).toHaveCSS('outline-style','solid');
    await expect(page.getByRole('button',{name:'Unavailable'})).toBeDisabled();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link',{name:'Back / Wróć'})).toBeFocused();
    await submit.focus();
    await page.keyboard.press('Space');
    await expect(page).toHaveURL(/\?action=confirmed$/);
  } finally {await context.close();}
});

test('motion uses a bounded decorative transition, never hides the specimen',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await mount(page,'dark');
  const reveal=page.locator('.ui-reveal');
  const motion=await reveal.evaluate(el=>{
    const css=getComputedStyle(el);
    return {duration:parseFloat(css.animationDuration), name:css.animationName, opacity:Number(css.opacity), iterations:css.animationIterationCount};
  });
  expect(motion.name).not.toBe('none');
  expect(motion.duration).toBeGreaterThan(0);
  expect(motion.duration).toBeLessThanOrEqual(.5);
  expect(motion.opacity).toBeGreaterThanOrEqual(.9);
  expect(motion.iterations).toBe('1');
  await expect(reveal).toBeVisible();
});

for (const theme of ['adaptive','light','dark']) {
  test('design specimen: '+theme+' responsive, touch target and contrast',async({page})=>{
    test.setTimeout(90000);
    await page.emulateMedia({reducedMotion:'reduce'});
    await mount(page,theme);
    for(const viewport of [{width:320,height:640},{width:390,height:844},{width:768,height:1024},{width:844,height:390},{width:1440,height:900}]){
      await page.setViewportSize(viewport);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      for(const button of await page.locator('.ui-button').all()){
        const size=await button.boundingBox();
        expect(size?.height).toBeGreaterThanOrEqual(44);
        expect(size?.width).toBeGreaterThanOrEqual(44);
      }
      const contrast=await page.getByRole('link',{name:'Explore / Zobacz'}).evaluate(el=>{
        const luminance=(rgb:string)=>{
          const c=rgb.match(/[\d.]+/g)!.slice(0,3).map(v=>Number(v)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
          return .2126*c[0]+.7152*c[1]+.0722*c[2];
        };
        const css=getComputedStyle(el), a=luminance(css.color), b=luminance(css.backgroundColor);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      if(process.env.PBG_CI_VISUAL==='1'&&[390,1440].includes(viewport.width)){
        const bytes=await page.screenshot({type:'jpeg',quality:48,fullPage:true,animations:'disabled'});
        expect(bytes.length).toBeLessThan(150000);
        const id='design-'+theme+'-'+viewport.width, encoded=bytes.toString('base64'), chunks=Math.ceil(encoded.length/2048);
        console.log('PBG_DESIGN_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
        for(let i=0;i<chunks;i++)console.log('PBG_DESIGN_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
        console.log('PBG_DESIGN_END',id);
      }
    }
  });
}
