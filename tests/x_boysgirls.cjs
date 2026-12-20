// v3.99.4: Boys and Girls age groups on the fixtures team page.
// v3.83.0: fixtures team page driven in a real browser against the real worker (in-memory settings store).
const {chromium}=require('playwright');const path=require('path');
const crest=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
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
 if(u.pathname==='/api/builder/search')return r.fulfill({json:{teams:[{id:'1',name:'Newton Abbot'},{id:'2',name:'Newton Abbot II'},{id:'3',name:'Newton Abbot U16'},{id:'4',name:'Kingsbridge 1XV'}]}});
 const h={...q.headers(),cookie:ck};const body=q.postDataBuffer();
 const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:h,body:body&&q.method()!=='GET'?body:undefined}),env,ctxw);
 r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})};await p.route('https://t.test/**',RH);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://t.test/pitch-and-changing-room-allocation/manage');await p.waitForSelector('#ad');
const dm=async(id)=>{if(id==='nd'){await p.click('#nd');return}if(!(await p.$('.dm')))await p.click('#do');await p.click('.dm '+(id[0]==='['?id:'#'+id))};
const addg=async()=>{const d=await p.$('.ed [data-ok]');if(d)await p.click('.ed [data-ok]');await p.click('#ad')};
async function fill(i,age,pitch,ko,home,away){const sel=async(f,v)=>{await p.selectOption('.ed select[data-f="'+f+'"]',{label:v})};await sel('age',age);await sel('ko',ko);await sel('pitch',pitch);for(const h of home){await p.click('.ed label:has(input[data-k="home"][value="c'+h+'"])');if(await p.$('.cf [data-cy]'))await p.click('.cf [data-cy]')}for(const a of away){await p.click('.ed label:has(input[data-k="away"][value="c'+a+'"])');if(await p.$('.cf [data-cy]'))await p.click('.cf [data-cy]')}}

await p.click('#ls');await p.waitForSelector('#ovl [data-lo="ages"]');await p.waitForSelector('#ovl button[data-lg]');
const tg=await p.$$eval('#ovl button[data-lg]',a=>a.map(x=>x.textContent));
c('each age group has a Boys or Girls button',tg.length===13,String(tg.length));
c('names like Girls U11 start as Girls and the rest as Boys',tg.filter(x=>x==='Girls').length===3&&tg[0]==='Boys',tg.join());
// add a new age group named like a girls team, then flip another one
await p.fill('#na-ages','U12G');
c('typing a name ending in G switches the Add button to Girls',(await p.innerText('#nagb'))==='Girls');
await p.click('button[data-la="ages"]');await p.waitForSelector('#ovl .gh');
const ord1=await p.$$eval('#ovl input[data-ln^="ages"]',a=>a.map(x=>x.value));
c('a new Girls name is placed by age number in the Girls section',ord1.indexOf('U12G')>ord1.indexOf('Girls U11')&&ord1.indexOf('U12G')<ord1.indexOf('Girls U13'),ord1.join());
c('the Add button goes back to Boys after adding',(await p.innerText('#nagb'))==='Boys');
await p.fill('#na-ages','U14 Blues');await p.click('button[data-la="ages"]');
const ord2=await p.$$eval('#ovl input[data-ln^="ages"]',a=>a.map(x=>x.value));
c('a new Boys name goes in age order, after U14 and before U15',ord2.indexOf('U14 Blues')===ord2.indexOf('U14')+1&&ord2.indexOf('U15')===ord2.indexOf('U14 Blues')+1,ord2.join());
await p.fill('#na-ages','U14 Girls');await p.click('#nagb');c('tapping the button chooses Boys even for a Girls-looking name',(await p.innerText('#nagb'))==='Boys');await p.click('#nagb');await p.click('button[data-la="ages"]');
const ord3=await p.$$eval('#ovl input[data-ln^="ages"]',a=>a.map(x=>x.value));
c('U14 Girls added with Girls chosen lands in the Girls section in order',ord3.indexOf('U14 Girls')>ord3.indexOf('Girls U13')&&ord3.indexOf('U14 Girls')<ord3.indexOf('Girls U15'),ord3.join());
await p.click('button[data-lsort]');
const ord4=await p.$$eval('#ovl input[data-ln^="ages"]',a=>a.map(x=>x.value));
c('Sort youngest first puts Boys in age order then Girls in age order',ord4.join()==='U7,U8,U9,U10,U11,U12,U13,U14,U14 Blues,U15,U16,Girls U11,U12G,Girls U13,U14 Girls,Girls U15',ord4.join());
await p.click('#ovl button[data-lg="0"]');c('the button flips a group to Girls',(await p.innerText('#ovl button[data-lg="0"]'))==='Girls');
await p.click('#ovl button[data-lg="0"]');c('and back to Boys',(await p.innerText('#ovl button[data-lg="0"]'))==='Boys');
await p.click('#ovl .hd button');await p.waitForTimeout(300);
await addg();
const og=await p.$$eval('.ed select[data-f="age"] optgroup',g=>g.map(x=>x.label+':'+[...x.querySelectorAll('option')].map(o=>o.textContent).join(',')));
c('drop-down has a Boys and a Girls heading',og.length===2&&og[0].startsWith('Boys:U7,U8')&&og[1].startsWith('Girls:'),og.join(' / '));
c('girls teams show a G on the end in the drop-down',/Girls:U11G,U12G,U13G,U14G,U15G/.test(og[1]),og[1]);
c('boys teams get no G',!/G[,]|G$/.test(og[0].replace('Boys:','')),og[0]);
await fill(0,'U11G','Pitch 1','09:30',[1],[2]);
c('the edit row heading shows U11G',/U11G/.test(await p.innerText('.ed .et')+await p.innerText('.gt')));
await p.click('.ed [data-ok]');await p.click('#pr');await p.waitForSelector('button[data-eg]');
await p.$eval('#sv',b=>{if(!b.disabled)b.click()});await p.waitForFunction(()=>/Screens and phones show it within 2 minutes/.test(document.body.innerText));
const pub=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();
c('the published data (TV and phone) names the girls team U11G',JSON.stringify(pub).includes('"U11G"')&&!JSON.stringify(pub).includes('Girls U11'),JSON.stringify(pub).slice(0,300));
c('no page errors',errs.length===0,errs.join('|'));
console.log(ok+' ok, '+bad+' failed');await b.close();})();
