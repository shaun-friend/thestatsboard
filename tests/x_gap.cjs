// v3.99.15: pitch TV screen cycle while a session is empty, in a real browser against the real worker.
const {chromium}=require('playwright');const path=require('path');
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
(async()=>{
const store={};const kv={get:async(k,o)=>{const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:null}),put:async(k,v)=>{store[k]=v},delete:async k=>{delete store[k]},list:async()=>({keys:[]})};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};const cx={waitUntil(){}};
const w=(await import(path.resolve(process.argv[2]))).default;
const ukDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(new Date());
const base=await (await w.fetch(new Request('https://t.test/api/pitch'),env,cx)).json();
let MODE='empty';
const GAP={on:true,hold:true,holdS:1,rot:true,urls:[{u:'https://ext.test/a',s:1}]};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080}});const p=await ctx.newPage();
await p.route('https://ext.test/**',r=>r.fulfill({body:'<html><body>ext</body></html>',contentType:'text/html'}));
await p.route('https://t.test/**',async r=>{const q=r.request(),u=new URL(q.url());
 if(u.pathname==='/api/pitch'){const d={...base,gap:GAP};if(MODE==='full'){d.date=ukDate;d.rows=[{age:'U9',pitch:'Pitch 1',home:['CR1'],away:['CR2'],ko:'09:30',opp:{id:'1',n:'Test RFC'}},{age:'U12',pitch:'Pitch 2',home:['CR3'],away:['CR4'],ko:'14:00',opp:{id:'2',n:'Other RFC'}}]}if(MODE==='off')delete d.gap;return r.fulfill({json:d})}
 const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:q.headers()}),env,cx);r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='https://t.test/pitch-and-changing-room-allocation';
const st=()=>p.evaluate(()=>{const v=id=>{const e=document.getElementById(id);return !!e&&getComputedStyle(e).display!=='none'};return v('gfr')&&v('gp')?'rot':v('gfu')&&v('gp')?'url':v('hold')?'hold':'none'});const foot=()=>p.evaluate(()=>getComputedStyle(document.getElementById('sbv')).display!=='none');
await p.goto(U);await p.waitForSelector('#gs',{state:'visible',timeout:5000});
c('strip is shown with the session message',/PITCH ALLOCATIONS/.test(await p.innerText('#gs'))&&/will appear here once they are published/.test(await p.innerText('#gs'))&&/this (morning|afternoon)'s session/.test(await p.innerText('#gs')));
c('starts on the hold screen with the real QR page',(await st())==='hold'&&await p.isVisible('#hold')&&!(await p.isVisible('#gp')));
c('hold screen sits below the strip',(await p.evaluate(()=>document.getElementById('hold').getBoundingClientRect().top))>=45);
await p.waitForFunction(()=>{const f=document.getElementById('gfr');return getComputedStyle(f).display!=='none'},null,{timeout:5000});
c('then the normal rotator frame',await p.isVisible('#gfr')&&!(await p.isVisible('#gfu'))&&await p.isVisible('#gp')&&!(await p.isVisible('#hold')));
c('rotator frame is the TV screen page',/\/tv$/.test(await p.getAttribute('#gfr','src')));
c('only one Powered by line while the rotator shows (it draws its own)',!(await foot()));await p.waitForFunction(()=>{const f=document.getElementById('gfu');return getComputedStyle(f).display!=='none'},null,{timeout:12000});c('Powered by line is back under a web address, clear of the frame',await foot());
c('moves on when the rotator reports a finished round, to the web address',await p.isVisible('#gfu')&&await p.getAttribute('#gfu','src')==='https://ext.test/a'&&!(await p.isVisible('#gfr')));
await p.waitForFunction(()=>getComputedStyle(document.getElementById('hold')).display!=='none'&&getComputedStyle(document.getElementById('gp')).display==='none',null,{timeout:5000});
c('and round again to the hold screen',await p.isVisible('#hold')&&!(await p.isVisible('#gp')));
c('strip has no right-hand step label',!(await p.$('#gr2'))&&(await p.innerText('#gs')).trim().split('\n').length<=2);
MODE='full';await p.goto(U+'?gap=1');await p.waitForSelector('#gs',{state:'visible',timeout:5000});c('?gap=1 preview shows the cycle even with allocations published',await p.isVisible('#gs'));MODE='empty';
// allocations published for this session: cycle and strip go
MODE='full';await p.goto(U);await p.waitForSelector('#bd table',{timeout:5000});
c('with allocations the strip and frames are gone and the list shows',!(await p.isVisible('#gs'))&&!(await p.isVisible('#gp'))&&await p.isVisible('#bd'));
// switch off: plain hold screen with no strip
MODE='off';await p.goto(U);await p.waitForSelector('#hold',{state:'visible',timeout:5000});
c('switched off: plain hold screen, no strip',!(await p.isVisible('#gs'))&&!(await p.isVisible('#gp')));
c('no page errors',errs.length===0);if(errs.length)console.log(errs.join('|'));
await b.close();console.log(`x_gap: ${ok} passed, ${bad} failed`);process.exit(bad?1:0)})();
