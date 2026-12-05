import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test, expect } from '@playwright/test';
import { Monogram } from '../../src/components/brand/Monogram';
import { Wordmark } from '../../src/components/brand/Wordmark';

const polish = 'Zażółć gęślą jaźń ĄĆĘŁŃÓŚŹŻ';
const samples = { display: 'Manrope', editorial: 'Source Serif 4', functional: 'Inter' };
const themes = ['adaptive','light','dark'] as const;
const locales = ['en','pl'] as const;

test('brand_glyphs: original monogram is named or decorative, wordmark localizes', async ({ page }) => {
  await page.goto('/');
  const markup = renderToStaticMarkup(createElement('div', null,
    createElement(Monogram,{title:'GC'}), createElement(Monogram,{title:'   '}),
    createElement(Wordmark,{locale:'en'}),createElement(Wordmark,{locale:'pl'})));
  await page.evaluate(html => { document.querySelector('main')!.innerHTML = html; }, markup);
  await expect(page.getByRole('img',{name:'GC',exact:true})).toHaveCount(1);
  await expect(page.locator('svg[aria-hidden="true"]')).toHaveCount(3);
  await expect(page.locator('svg[focusable="false"]')).toHaveCount(4);
  await expect(page.getByText('Beyond Technology',{exact:true})).toHaveCount(2);
  await expect(page.locator('.brand-wordmark[lang="pl"]')).toContainText('Marka osobista');
  await expect(page.locator('.brand-wordmark[lang="en"]')).toContainText('Personal brand');
});

test('brand_glyphs: actual local faces load for Polish text without external requests', async ({ page }) => {
  const external: string[] = [];
  const loadedUrls = new Set<string>();
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:3100/')) external.push(request.url()); });
  page.on('response', response => { if(response.url().includes('/brand/fonts/') && response.status() === 200) loadedUrls.add(response.url()); });
  await page.goto('/');
  const result = await page.evaluate(async ({ families, text }) => {
    const main=document.querySelector('main')!;
    main.innerHTML=Object.entries(families).map(([role]) => '<p data-font-role="'+role+'">'+text+'</p>').join('');
    const checks = [];
    for (const [role,family] of Object.entries(families)) {
      const element=main.querySelector('[data-font-role="'+role+'"]')!;
      const style=getComputedStyle(element);
      const faces=await document.fonts.load(style.fontWeight+' 24px "'+family+'"',text);
      checks.push({role,family:style.fontFamily,loaded:faces.length>0&&faces.every(face=>face.status==='loaded')});
    }
    await document.fonts.ready;
    return checks;
  },{families:samples,text:polish});
  for (const entry of result) {
    expect(entry.family).toContain(samples[entry.role as keyof typeof samples]);
    expect(entry.loaded).toBe(true);
  }
  expect(external).toEqual([]);
  expect(loadedUrls.size).toBe(3);
});

for (const theme of themes) {
  test('brand visual specimen: '+theme+' EN and PL',async({page})=>{
    test.setTimeout(120000);
    await page.goto('/');
    for (const locale of locales) {
      const mark=renderToStaticMarkup(createElement(Monogram,{title:'GC'}));
      const wordmark=renderToStaticMarkup(createElement(Wordmark,{locale}));
      await page.evaluate(({mode,lang,markHtml,wordmarkHtml,polishText})=>{
        const pl=lang==='pl';
        document.documentElement.dataset.theme=mode;
        document.documentElement.lang=lang;
        const main=document.querySelector('main')!;
        main.removeAttribute('class');
        main.id='brand-sample';
        const style=document.getElementById('brand-sample-css')??document.createElement('style');
        style.id='brand-sample-css';
        style.textContent=[
          '#brand-sample{display:block;width:100%;max-width:1180px;margin:auto;padding:clamp(20px,5vw,70px);box-sizing:border-box;min-height:100vh;text-align:left}',
          '#brand-sample header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:24px;border-bottom:1px solid var(--border)}',
          '#brand-sample .eyebrow{font-family:var(--font-functional);font-size:11px;letter-spacing:.13em;text-transform:uppercase;color:var(--accent);font-weight:600}',
          '#brand-sample .hero{display:grid;grid-template-columns:1fr 124px;gap:32px;align-items:center;padding:clamp(28px,5vw,62px) 0}',
          '#brand-sample h1{font-size:clamp(38px,6.1vw,80px);line-height:1.04;margin:12px 0 0;overflow-wrap:anywhere}',
          '#brand-sample .mark{display:grid;place-items:center;aspect-ratio:1;border:1px solid var(--border);border-radius:var(--radius-ui);color:var(--accent)}',
          '#brand-sample .mark svg{width:78%;height:auto}',
          '#brand-sample .roles{display:grid;grid-template-columns:1fr 1fr;gap:16px}',
          '#brand-sample section{border:1px solid var(--border);border-radius:var(--radius-panel);padding:clamp(18px,3vw,34px);min-width:0}',
          '#brand-sample h2{font-size:clamp(23px,3vw,38px);line-height:1.22;margin:12px 0}',
          '#brand-sample .editorial-copy{font-size:clamp(17px,2vw,24px);margin:14px 0}',
          '#brand-sample .functional-copy{font-size:15px;line-height:1.55;margin:14px 0;color:var(--muted)}',
          '#brand-sample .foot{font-size:11px;color:var(--muted);margin:24px 0 0}',
          '@media(max-width:600px){#brand-sample .hero{grid-template-columns:minmax(0,1fr) 64px;gap:12px}#brand-sample .roles{grid-template-columns:1fr}#brand-sample header>.eyebrow{display:none}}',
        ].join('\n');
        document.head.append(style);
        main.innerHTML='<header>'+wordmarkHtml+'<span class="eyebrow">01 / Brand system</span></header>'+
          '<div class="hero"><div><p class="eyebrow">'+(pl?'Typografia display':'Display typography')+' · Manrope</p><h1 data-font-role="display">'+(pl?'Poza technologią.':'Beyond technology.')+'</h1></div><div class="mark">'+markHtml+'</div></div>'+
          '<div class="roles"><section data-context="editorial"><p class="eyebrow">Editorial · Source Serif 4</p><h2 data-font-role="editorial">'+(pl?'Perspektywa i czytelność':'Perspective and clarity')+'</h2><p class="editorial-copy" data-font-role="editorial">'+polishText+'</p></section>'+
          '<section data-context="cinematic"><p class="eyebrow">Functional · Inter</p><h2 data-font-role="functional">'+(pl?'Przejrzysta struktura':'A clear structure')+'</h2><p class="functional-copy" data-font-role="functional">'+polishText+'</p><p data-font-role="display">'+polishText+'</p></section></div>'+
          '<p class="foot">TASK-01-02 · Neutral CI specimen · '+mode+' / '+lang+' · Candidate only</p>';
      },{mode:theme,lang:locale,markHtml:mark,wordmarkHtml:wordmark,polishText:polish});
      await page.evaluate(async()=>{ await document.fonts.ready; });
      await expect(page.getByRole('heading',{level:1})).toHaveText(locale==='pl'?'Poza technologią.':'Beyond technology.');
      for (const viewport of [{width:390,height:844},{width:1440,height:900}]) {
        await page.setViewportSize(viewport);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        await expect(page.locator('#brand-sample .brand-wordmark')).toBeVisible();
        if(process.env.PBG_CI_VISUAL==='1'){
          const bytes=await page.screenshot({type:'jpeg',quality:48,fullPage:true,animations:'disabled'});
          expect(bytes.length).toBeLessThan(150000);
          const id='brand-'+theme+'-'+locale+'-'+viewport.width, encoded=bytes.toString('base64'), chunks=Math.ceil(encoded.length/2048);
          console.log('PBG_BRAND_START',id,createHash('sha256').update(bytes).digest('hex'),chunks,bytes.length);
          for(let i=0;i<chunks;i++)console.log('PBG_BRAND_CHUNK',id,String(i).padStart(4,'0'),encoded.slice(i*2048,(i+1)*2048));
          console.log('PBG_BRAND_END',id);
        }
      }
    }
  });
}
