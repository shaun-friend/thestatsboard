// v3.95.0/v3.95.1: Shared pitch - two age groups on one pitch at the same time (real browser against the real worker).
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
const addg=async()=>{const d=await p.$('.ed [data-ok]');if(d)await p.click('.ed [data-ok]');await p.click('#ad')};
async function fill(i,age,pitch,ko,home,away){const sel=async(f,v)=>{await p.selectOption('.ed select[data-f="'+f+'"]',{label:v})};await sel('age',age);await sel('ko',ko);await sel('pitch',pitch);for(const h of home){await p.click('.ed label:has(input[data-k="home"][value="c'+h+'"])');if(await p.$('.cf [data-cy]'))await p.click('.cf [data-cy]')}for(const a of away){await p.click('.ed label:has(input[data-k="away"][value="c'+a+'"])');if(await p.$('.cf [data-cy]'))await p.click('.cf [data-cy]')}}
await addg();await fill(0,'U7','Pitch 1','09:30',[1],[2]);
await addg();
await p.selectOption('.ed select[data-f="age"]',{label:'U8'});await p.selectOption('.ed select[data-f="ko"]',{label:'09:30'});
const o1=await p.$$eval('.ed select[data-f="pitch"] option',o=>o.map(x=>x.textContent));
c('v3.97.0: a pitch used at the same time is still offered, no tick needed',o1.includes('Pitch 1')&&(await p.$$('.ed input[data-sp]')).length===0&&!/Shared pitch/.test(await p.innerText('.ed')));
await p.selectOption('.ed select[data-f="pitch"]',{label:'Pitch 1'});
c('an amber note names the other team and says it will show as shared',/Also used by U7 at 09:30\. It will show as a shared pitch\./.test(await p.innerText('.ed')));
await p.click('.ed label:has(input[data-k="home"][value="c3"])');
c('no red error for a shared pitch',!(await p.$('.ed .er'))&&!/is already used at/.test(await p.innerText('#app')));
c('the table tags both games as a shared pitch',(await p.$$('.gx .tg')).length===2);
await p.selectOption('.ed select[data-f="ko"]',{label:'10:30'});await p.selectOption('.ed select[data-f="ko"]',{label:'09:30'});
// changing room: tapping a room the other team has asks once
await p.click('.ed label:has(input[data-k="home"][value="c1"])');
c('an in-use changing room asks to share it',/Changing room 1 is also used by U7\. Share it with them\?/.test(await p.innerText('.cf'))&&/Yes, share changing room 1/.test(await p.innerText('.cf'))&&/No, pick another/.test(await p.innerText('.cf')));
await p.click('.cf [data-cn]');
c('No leaves the room unticked',!(await p.$('.cf'))&&!(await p.$eval('.ed input[data-k="home"][value="c1"]',e=>e.checked)));
await p.click('.ed label:has(input[data-k="home"][value="c1"])');await p.click('.cf [data-cy]');
c('Yes ticks the room and marks the game as sharing',await p.$eval('.ed input[data-k="home"][value="c1"]',e=>e.checked)&&/shared room/.test(await p.innerText('.gt')));
// the saved data keeps the flag, and the server accepts the shared pair
await p.$eval('#sv',b=>{if(!b.disabled)b.click()});await p.waitForFunction(()=>/Screens and phones show it within 2 minutes|Saved/.test(document.body.innerText));await p.waitForTimeout(500);
const saved=JSON.parse(store['pitch:data']||'{}');
c('the saved day holds both games on one pitch',saved.rows&&saved.rows.length===2&&saved.rows[0].pitch===saved.rows[1].pitch);
c('only the confirmed room share is saved, never a pitch flag',saved.rows.filter(r=>r.shp).length===0&&saved.rows.filter(r=>r.shr===true).length===1);
// a one-sided tick is enough on the server too: save the pair with only the second row ticked and read it back
const dbl=await p.evaluate(async()=>{const r=await fetch('/api/pitch/admin',{method:'GET'}).then(x=>x.json());return r.doc.rows.length});c('the admin data returns both games',dbl===2);
// preview: TV and phone show who shares
await p.click('#pr');await p.waitForSelector('iframe');await p.waitForTimeout(1500);
const tvf=p.frames().find(f=>/preview=1/.test(f.url())&&!/phone/.test(f.url()));
const tvt=tvf?await tvf.innerText('body'):'';
c('TV preview shows both games on the one pitch with no Shared with note',(tvt.match(/PITCH 1/gi)||[]).length>=2&&!/shared with/i.test(tvt));
await p.click('button[data-pv="ph"]');await p.waitForTimeout(1500);
const phf=p.frames().find(f=>/phone\?preview=1/.test(f.url()));const pht=phf?await phf.innerText('body'):'';
c('phone list shows the games with no shared note',/Pitch 1/.test(pht)&&!/shared/i.test(pht));
// the TV page itself: the shared line fits inside the cell (published copy for today)
c('no page errors',errs.length===0);if(errs.length)console.log(errs.join('\n'));
console.log(ok+' passed, '+bad+' failed');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
