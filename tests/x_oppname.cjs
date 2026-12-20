// v3.99.3: fixtures team page: typed opposition name is always offered (search empty, failing or rate limited).
// v3.83.0: fixtures team page driven in a real browser against the real worker (in-memory settings store).
const {chromium}=require('playwright');const path=require('path');
const crest=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
const MODE={m:'empty',log:[]};let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
(async()=>{
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};const ctxw={waitUntil(){}};
const w=(await import(path.resolve(process.argv[2]))).default;
const NEXT=(()=>{const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'});let d=new Date();for(let i=0;i<8;i++){d=new Date(d.getTime()+864e5);if(new Date(f.format(d)+'T12:00:00Z').getUTCDay()===0)return f.format(d)}})();
const r0=await w.fetch(new Request('https://t.test/pitch-and-changing-room-allocation/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})}),env,ctxw);const ck=r0.headers.get('Set-Cookie').split(';')[0];
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});const p=await ctx.newPage();
const RH=async r=>{const q=r.request(),u=new URL(q.url());
 if(u.pathname==='/api/crest')return r.fulfill({body:crest,contentType:'image/png'});
 if(u.pathname==='/api/builder/search'){const nm=u.searchParams.get('name');MODE.log.push(nm);if(MODE.m==='empty')return r.fulfill({json:{teams:[]}});if(MODE.m==='err')return r.fulfill({status:502,json:{error:'englandrugby.com returned HTTP 404'}});if(MODE.m==='text')return r.fulfill({status:429,body:'Please slow down',contentType:'text/plain'});return r.fulfill({json:{teams:[{id:'4',name:'Exeter Athletic'}]}})}
 const h={...q.headers(),cookie:ck};const body=q.postDataBuffer();
 const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:h,body:body&&q.method()!=='GET'?body:undefined}),env,ctxw);
 r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})};await p.route('https://t.test/**',RH);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://t.test/pitch-and-changing-room-allocation/manage');await p.waitForSelector('#ad');
const dm=async(id)=>{if(id==='nd'){await p.click('#nd');return}if(!(await p.$('.dm')))await p.click('#do');await p.click('.dm '+(id[0]==='['?id:'#'+id))};
const addg=async()=>{const d=await p.$('.ed [data-ok]');if(d)await p.click('.ed [data-ok]');await p.click('#ad')};
async function fill(i,age,pitch,ko,home,away){const sel=async(f,v)=>{await p.selectOption('.ed select[data-f="'+f+'"]',{label:v})};await sel('age',age);await sel('ko',ko);await sel('pitch',pitch);for(const h of home){await p.click('.ed label:has(input[data-k="home"][value="c'+h+'"])');if(await p.$('.cf [data-cy]'))await p.click('.cf [data-cy]')}for(const a of away){await p.click('.ed label:has(input[data-k="away"][value="c'+a+'"])');if(await p.$('.cf [data-cy]'))await p.click('.cf [data-cy]')}}

await addg();
for(const m of ['empty','err','text','hit']){MODE.m=m;for(const q of ['Exeter Withy','Exeter / Withy',"Exeter & Withy's"]){await p.fill('input[data-q="0"]','');await p.fill('input[data-q="0"]',q);await p.waitForTimeout(1400);
 const first=await p.$eval('[data-sr="0"] button',x=>x.getAttribute('data-pn')||'');
 c(m+' '+q+': typed name is the first option',first==='0|'+q.replace(/&/g,'&')||first==='0|'+q);}}
MODE.m='hit';await p.fill('input[data-q="0"]','');await p.fill('input[data-q="0"]','Exeter');await p.waitForTimeout(1400);c('club results still listed after the typed name',!!(await p.$('button[data-pk]')));
MODE.m='text';await p.fill('input[data-q="0"]','');await p.fill('input[data-q="0"]','Exeter Withy Cluster Team Combined Colts');await p.waitForTimeout(1400);
c('failed search says so and keeps the typed name',/did not answer/.test(await p.innerText('[data-sr="0"]'))&&!!(await p.$('button[data-pn]')));
await p.click('button[data-pn]');
c('typed name is used and keeps up to 40 characters',/Exeter Withy Cluster Team Combined Colts/.test(await p.innerText('.ed')));
MODE.m='empty';MODE.log.length=0;await p.click('.ed [data-oc]');await p.fill('input[data-q="0"]','');await p.type('input[data-q="0"]','Exeter Withy',{delay:150});await p.waitForTimeout(1500);
c('typing a name sends one search, not one per pause',MODE.log.length<=1,MODE.log.join('|'));
c('no page errors',errs.length===0,errs.join('|'));
console.log(ok+' ok, '+bad+' failed');await b.close();})();
