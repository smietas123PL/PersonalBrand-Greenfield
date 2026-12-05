import { describe, expect, it } from 'vitest';
import * as api from '../../src/lib/i18n';

const approval={publicRepoAllowed:true};
const index={articles:[
  {id:'synthetic-01',locale:'en',slug:'example-en',status:'approved',approval},
  {id:'synthetic-01',locale:'pl',slug:'przyklad-pl',status:'approved',approval},
  {id:'synthetic-02',locale:'en',slug:'only-en',status:'approved',approval},
  {id:'synthetic-03',locale:'pl',slug:'../unsafe',status:'approved',approval},
  {id:'synthetic-04',locale:'pl',slug:'draft',status:'draft',approval},
  {id:'synthetic-05',locale:'pl',slug:'not-approved',status:'approved',approval:{publicRepoAllowed:false}}
],frameworks:[
  {id:'synthetic-model',locale:'en',slug:'model-en',status:'published',approval},
  {id:'synthetic-model',locale:'pl',slug:'model-pl',status:'approved',approval}
]};
type Lookup=(locale:string,id:string,fixture?:typeof index)=>string|null;
type Switch=(locale:string,pathname:string,fixture?:typeof index)=>string;
const functions=api as unknown as {equivalentPath?:Lookup; languageSwitchPath?:Switch};
describe('preferences_and_equivalent content contract',()=>{
  it('resolves approved translations by ID, not slug',()=>{
    expect(typeof functions.equivalentPath).toBe('function');
    const lookup=functions.equivalentPath!;
    expect(lookup('pl','synthetic-01',index)).toBe('/pl/insights/przyklad-pl');
    expect(lookup('en','synthetic-01',index)).toBe('/en/insights/example-en');
    expect(lookup('pl','synthetic-model',index)).toBe('/pl/frameworks/model-pl');
    expect(lookup('pl','vision')).toBe('/pl/vision');
    expect(lookup('pl','home')).toBe('/pl');
  });
  it('rejects missing, duplicate, unsafe, draft and unapproved targets',()=>{
    expect(typeof functions.equivalentPath).toBe('function');
    const lookup=functions.equivalentPath!;
    for(const id of ['synthetic-02','synthetic-03','synthetic-04','synthetic-05','unknown','__proto__']) expect(lookup('pl',id,index),id).toBeNull();
    expect(lookup('de','home',index)).toBeNull();
    expect(lookup('pl','synthetic-01',{...index,articles:[...index.articles,index.articles[1]]})).toBeNull();
  });
  it('switches equivalent article and model URLs or safely falls back to the existing section',()=>{
    expect(typeof functions.languageSwitchPath).toBe('function');
    const sw=functions.languageSwitchPath!;
    expect(sw('pl','/en/insights/example-en',index)).toBe('/pl/insights/przyklad-pl');
    expect(sw('en','/pl/frameworks/model-pl',index)).toBe('/en/frameworks/model-en');
    expect(sw('pl','/en/insights/only-en',index)).toBe('/pl/insights');
    expect(sw('pl','/en/insights/unknown',index)).toBe('/pl/insights');
    expect(sw('pl','/en/frameworks/unknown',index)).toBe('/pl/frameworks');
    expect(sw('pl','/en/unknown',index)).toBe('/pl');
    expect(sw('pl','https://example.invalid/en/vision',index)).toBe('/pl');
    expect(sw('pl','/en/vision',index)).toBe('/pl/vision');
    expect(sw('pl','/en',index)).toBe('/pl');
  });
});
