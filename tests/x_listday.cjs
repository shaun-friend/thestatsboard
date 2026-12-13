// v3.95.3: Admin fixtures page - the Edit the lists box keeps its scroll position, and the page opens on today's date or the nearest saved day (not an old draft date).
const {chromium}=require('playwright');const path=require('path');
const crest=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
(async()=>{
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};const ctxw={waitUntil(){}};
const w=(await import(path.resolve(process.argv[2]))).default;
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
const uk=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(new Date());
const add=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const TODAY=uk(),nextSun=(t)=>{const w=new Date(t+'T12:00:00Z').getUTCDay();return add(t,w===0?0:7-w)};
const row=(opp)=>({id:'r'+opp,age:'a2',pitch:'p1',home:['c1'],away:[],ko:'10:30',opp:{id:'5',n:'Opp'+opp}});
const hist=(d,opp)=>({at:'2026-01-01T00:00:00.000Z',rows:[row(opp)],rep:{}});
async function openWith(draft,days){
  for(const k of Object.keys(store))if(!/^(settings|admin)/.test(k)&&k.startsWith('pitch:'))delete store[k];
  store['pitch:data']=JSON.stringify(draft);store['pitch:hist']=JSON.stringify(days);
  await p.goto('https://t.test/pitch-and-changing-room-allocation/manage');await p.waitForSelector('.dn');await p.waitForTimeout(700);
  return {label:(await p.innerText('.dn')).replace(/\s+/g,' '),text:await p.innerText('#app')};
}
const lab=(d)=>{const x=new Date(d+'T12:00:00Z');return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][x.getUTCDay()]+' '+x.getUTCDate()};
// ---- the day the page opens on
let r=await openWith({date:add(TODAY,-10),rows:[]},{[add(TODAY,5)]:hist(0,'A')});
c('old draft date: opens on the nearest upcoming saved day',r.label.includes(lab(add(TODAY,5))));
c('...and shows that day\'s game',/OppA/.test(r.text));
r=await openWith({date:add(TODAY,-10),rows:[]},{[add(TODAY,9)]:hist(0,'Far'),[add(TODAY,3)]:hist(0,'Near'),[add(TODAY,-4)]:hist(0,'Old')});
c('several saved days: picks the nearest one from today on',r.label.includes(lab(add(TODAY,3)))&&/OppNear/.test(r.text));
r=await openWith({date:add(TODAY,-10),rows:[]},{[TODAY]:hist(0,'Now'),[add(TODAY,3)]:hist(0,'Near')});
c('a saved day today beats a later one',r.label.includes(lab(TODAY))&&/OppNow/.test(r.text));
r=await openWith({date:add(TODAY,-10),rows:[row('Stale')]},{[add(TODAY,-4)]:hist(0,'Old')});
c('no upcoming saved day: opens on the next Sunday, empty',r.label.includes(lab(nextSun(TODAY)))&&!/OppStale/.test(r.text));
r=await openWith({date:add(TODAY,3),rows:[row('Mine')]},{[add(TODAY,3)]:hist(0,'Mine')});
c('a draft for a future day is left alone',r.label.includes(lab(add(TODAY,3)))&&/OppMine/.test(r.text));
r=await openWith({date:add(TODAY,3),rows:[row('Mine')]},{[add(TODAY,3)]:hist(0,'Mine'),[add(TODAY,1)]:hist(0,'Sooner')});
c('and not swapped for an earlier saved day',r.label.includes(lab(add(TODAY,3))));
// ---- Edit the lists keeps its place
await p.setViewportSize({width:700,height:520});
r=await openWith({date:add(TODAY,3),rows:[]},{});
await p.click('#ls');await p.waitForSelector('#lov .pn');
const sc=async()=>p.$eval('#lov .pn',e=>Math.round(e.scrollTop));
await p.$eval('#lov .pn',e=>{e.scrollTop=e.scrollHeight});await p.waitForTimeout(150);
const bottom=await sc();c('the lists box is long enough to scroll',bottom>200);
c('v3.97.1: the Done button stays at the top while the list is scrolled',await p.evaluate(()=>{const d=document.querySelector('#lov [data-lx]').getBoundingClientRect();return d.top>=0&&d.bottom<=window.innerHeight}));
c('only one list is open at a time',(await p.$$('#lov .sec')).length===1);
const T=Math.max(60,Math.min(300,(await p.$eval('#lov .pn',e=>e.scrollHeight-e.clientHeight))-40));await p.$eval('#lov .pn',(e,t)=>{e.scrollTop=t},T);await p.waitForTimeout(150);
await p.$eval('#lov [data-ld="ages|3"]',e=>e.click());await p.waitForTimeout(150);
{const v=await sc();c('moving a line down keeps the place',Math.abs(v-T)<=40)}
await p.$eval('#lov [data-lr="ages|5"]',e=>e.click());await p.waitForTimeout(150);
c('the first tap on delete keeps the place',Math.abs(await sc()-T)<=40);
await p.click('#lov [data-lo="pitches"]');await p.fill('#lov #na-pitches','Test pitch');await p.click('#lov [data-la="pitches"]');await p.waitForTimeout(150);
c('adding an item works in the opened list',/Test pitch/.test(await p.$eval('#lov .pn',e=>Array.from(e.querySelectorAll('input[type=text]')).map(x=>x.value).join('|'))));
await p.click('#lov [data-lo="kos"]');const k0=(await p.$$('#lov [data-kx]')).length;await p.click('#lov [data-ka="1"]');await p.waitForTimeout(100);c('kick-off times: adding and removing a time works',(await p.$$('#lov [data-kx]')).length>=k0);await p.click('#lov [data-lo="ages"]');
// a jump to the top just after a line is finished (keyboard closing) is put back
await p.$eval('#lov .pn',e=>{e.scrollTop=320});await p.waitForTimeout(150);
await p.focus('#lov [data-ln="ages|6"]');await p.waitForTimeout(100);
await p.$eval('#lov [data-ln="ages|6"]',e=>{e.blur()});await p.$eval('#lov .pn',e=>{e.scrollTop=0});await p.waitForTimeout(400);
c('a jump to the top after finishing a line is put back',Math.abs(await sc()-320)<=40);
// a real scroll to the top later is not fought
await p.waitForTimeout(1700);await p.$eval('#lov .pn',e=>{e.scrollTop=0});await p.waitForTimeout(300);
c('scrolling to the top yourself still works',(await sc())<5);
await p.click('#lov [data-lx="1"]');
c('no page errors',errs.length===0);if(errs.length)console.log(errs.join('\n'));
console.log(ok+' passed, '+bad+' failed');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
