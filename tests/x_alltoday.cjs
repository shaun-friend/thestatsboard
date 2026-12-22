// v3.99.5: All games today (whole day), TBC pitch, Boys and Girls sections in Edit the lists.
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

await addg();await fill(0,'U7','Pitch 1','09:30',[1],[2]);
await p.click('.ed [data-ok]');await p.click('button[data-ag]',{timeout:4000}).catch(()=>{});
await addg();
await p.selectOption('.ed select[data-f="age"]',{label:'U9'});await p.selectOption('.ed select[data-f="ko"]',{label:'14:00'});
await p.click('.ed [data-ok]',{timeout:4000}).catch(()=>{});
await p.click('#pr');await p.waitForSelector('button[data-eg]');
await p.click('button:has-text("Afternoon")');await p.waitForTimeout(1500);
const tvf=p.frames().find(f=>/preview=1/.test(f.url())&&!/phone/.test(f.url()));
const tvt=tvf?await tvf.innerText('body'):'';
c('the preview shows a game with no pitch, with TBC',/TBC/.test(tvt)&&/U9/.test(tvt),tvt.slice(0,200).replace(/\n/g,' '));
await p.$eval('#sv',b=>{if(!b.disabled)b.click()});await p.waitForFunction(()=>/Screens and phones show it within 2 minutes/.test(document.body.innerText));
const pub=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();
c('published data says TBC for the missing pitch',JSON.stringify(pub.rows||[]).includes('"pitch":"TBC"'),JSON.stringify(pub.rows||[]).slice(0,200));
const q=await ctx.newPage();await q.route('https://t.test/**',RH);await q.addInitScript(d=>{const R=Date,t=R.parse(d+'T11:00:00Z');globalThis.Date=class extends R{constructor(...a){a.length?super(...a):super(t)}static now(){return t}}},NEXT);await q.route('**/api/pitch',r=>r.fulfill({json:pub}));
await q.goto('https://t.test/pitch-and-changing-room-allocation/phone');await q.waitForSelector('.gm',{timeout:20000});
const list=await q.$$eval('.gm',a=>a.map(x=>x.innerText.replace(/\s+/g,' ')));
c('All games today lists the morning and the afternoon game',list.length===2&&/U7/.test(list[0])&&/U9/.test(list[1])&&/TBC/.test(list[1]),list.join(' | '));
c('Morning and Afternoon labels sit above the two parts',(await q.$$eval('.gs',a=>a.map(x=>x.textContent))).join()==='Morning,Afternoon');
await q.click('.gm >> nth=1');await q.waitForTimeout(300);
c('tapping a game switches to its session and age group',/U9/.test(await q.innerText('.card h2'))&&/TBC/.test(await q.innerText('.card')));
c('the Age or Time switch is there, Age first',(await q.$$eval('.so button',a=>a.map(x=>x.textContent+(x.classList.contains('on')?'*':''))).then(a=>a.join()))==='Age*,Time');
await q.click('.so button[data-o="t"]');await q.waitForTimeout(200);
const lt=await q.$$eval('.gm',a=>a.map(x=>x.innerText.replace(/\\s+/g,' ')));
c('Time keeps morning and afternoon as sections and sorts inside each',lt.length===2&&/U7/.test(lt[0])&&/U9/.test(lt[1])&&(await q.$$eval('.gs',a=>a.length))===2);
// lists editor
await p.click('.st button[data-sv="e"]');await p.waitForSelector('#ls');await p.click('#ls');await p.waitForSelector('#ovl button[data-lg]');
await p.click('#ovl button[data-lg="2"]');
const hd=await p.$$eval('#ovl .gh',a=>a.map(x=>x.textContent));
c('Girls get their own heading once a group is set to Girls',hd.join()==='Boys,Girls',hd.join());
const order=await p.$$eval('#ovl input[data-ln^="ages"]',a=>a.map(x=>x.value));
c('the Girls group is listed after the Boys groups',order.indexOf('U16')<order.indexOf('U9')&&order[0]==='U7',order.join());
await p.click('#ovl [data-lu^="ages|"] >> nth=0');
c('moving the first one up does nothing',(await p.$$eval('#ovl input[data-ln^="ages"]',a=>a[0].value))==='U7');
c('no page errors',errs.length===0,errs.join('|'));
console.log(ok+' ok, '+bad+' failed');await b.close();})();
