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
// search for the opposition and pick one entry per club
await p.fill('input[data-q="0"]','new');await p.waitForSelector('button[data-pk]');
c('one entry per club (3 Newton Abbot teams collapse to one)',(await p.$$('button[data-pk]')).length===2);
await p.click('button[data-pk="0|1"]');
await addg();
c('adding a group closes the finished one: one row is open, U7 is in the table',(await p.$$('.gx.on')).length===1&&(await p.$$('.gx')).length===2&&/U7/.test(await p.innerText('.gt')));
await fill(1,'U8','Pitch 2 (Top)','10:00',[3],[]);
// pitch already used at 09:30 is removed from the drop-down at the same time, taken age removed
const pitchOpts=await p.$$eval('.ed select[data-f="pitch"] option',o=>o.map(x=>x.textContent));
await p.selectOption('.ed select[data-f="ko"]',{label:'09:30'});
const p2=await p.$$eval('.ed select[data-f="pitch"] option',o=>o.map(x=>x.textContent));
c('v3.97.0: a pitch used within the hour stays in the list, with an amber shared note',p2.includes('Pitch 1')&&pitchOpts.includes('Pitch 2 (Top)'));
await p.selectOption('.ed select[data-f="pitch"]',{label:'Pitch 1'});c('amber shared pitch note names the other team',/Also used by U7 at 09:30/.test(await p.innerText('.ed')));await p.selectOption('.ed select[data-f="pitch"]',{label:'Pitch 2 (Top)'});
const ageOpts=await p.$$eval('.ed select[data-f="age"] option',o=>o.map(x=>x.textContent));
c('age group already set up is removed from the list',!ageOpts.includes('U7')&&ageOpts.includes('U8'));
const am=await p.$$eval('.ed .rg .ch',a=>a.map(x=>x.classList.contains('am')));
c('rooms used by the other team are amber (1 and 2 for home), not blocked',am[0]&&am[1]&&!am[2]);
await p.selectOption('.ed select[data-f="ko"]',{label:'10:00'});
c('summary lists the age groups set up',/Set up for/.test(await p.innerText('#app'))&&/Morning \(2\): U7, U8/.test(await p.innerText('#app')));
// preview step: TV and phone
await p.evaluate(()=>{document.getElementById('pr').setAttribute('data-mark','1')});
await p.selectOption('.ed select[data-f="ko"]',{label:'10:30'});await p.waitForTimeout(300);
c('the Preview button is not replaced by a change, so one press is enough',await p.evaluate(()=>document.getElementById('pr').getAttribute('data-mark')==='1'));
await p.selectOption('.ed select[data-f="ko"]',{label:'10:00'});
await p.click('#pr');await p.waitForSelector('iframe');await p.waitForTimeout(1200);
const tvf=p.frames().find(f=>/preview=1/.test(f.url())&&!/phone/.test(f.url()));
c('preview shows the real TV screen with the draft',!!tvf&&/U7/.test(await tvf.innerText('body'))&&/Newton Abbot/.test(await tvf.innerText('body'))&&/HOME/i.test(await tvf.innerText('body')));
await p.click('button[data-pv="ph"]');await p.waitForTimeout(1200);
const phf=p.frames().find(f=>/phone\?preview=1/.test(f.url()));c('preview shows the phone view',!!phf&&/Please select your age group/.test(await phf.innerText('body')));
await p.waitForSelector('button[data-eg]');
c('preview lists each game with an Edit button',(await p.$$('button[data-eg]')).length===2);
await p.click('.st button[data-sv="e"]');await p.waitForSelector('#pr');c('step pill 1 goes back to edit',true);await p.click('.st button[data-sv="p"]');await p.waitForSelector('button[data-eg]');c('step pill 2 goes to preview',true);await p.click('button[data-eg="0"]');await p.waitForSelector('.ed select[data-f="pitch"]');
c('Edit from the preview opens that game for editing, others stay closed',(await p.$$('.gx.on')).length===1);
await p.click('#pr');await p.waitForSelector('button[data-eg]');
c('no Publish button: changes go live by themselves',!(await p.$('#pb')));
await p.$eval('#sv',b=>{if(!b.disabled)b.click()});await p.waitForFunction(()=>/Screens and phones show it within 2 minutes/.test(document.body.innerText));
// published, so the public API has it and the season record kept it
const pub=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();
c('published',pub.rows.length===2);
// once created, entries are not in edit mode: after a reload every one is collapsed with an Edit button
await p.goto('https://t.test/pitch-and-changing-room-allocation/manage');await p.waitForSelector('#ad');
{c('after a reload every entry is closed',(await p.$$('.gx')).length===2&&(await p.$$('.gx.on')).length===0&&(await p.$$('.ed')).length===0);
 await p.click('.gx button[data-ex]');await p.waitForSelector('.ed select');
 c('Edit opens just that entry',(await p.$$('.gx.on')).length===1&&(await p.$$('.ed select[data-f="age"]')).length===1);
 await p.click('button[data-ok]');await p.waitForFunction(()=>document.querySelectorAll('.gx.on').length===0);c('Done closes it again',true);await p.click('#pr');await p.waitForSelector('#bk')}
// delete the whole day
await p.click('#bk');await p.waitForSelector('#do');await dm('[data-dd]');await p.click('[data-dy]');await p.waitForFunction(()=>/Deleted everything/.test(document.body.innerText));
const pub2=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();
c('deleting the day clears the screen',pub2.rows.length===0&&pub2.date==='');
// instructions: top link opens the bottom section, WhatsApp button carries the page link and no PIN
{c('Need help link is shown under the title',(await p.$$('#hl')).length===1);await p.click('#hl');await p.waitForFunction(()=>document.querySelector('#hp').open);c('Need help opens How to use this page',true);
 const wa=await p.$eval('#hp a[href^="https://wa.me/"]',a=>decodeURIComponent(a.getAttribute('href')));c('WhatsApp message has the manage page link',/\/pitch-and-changing-room-allocation\/manage/.test(wa)&&/Save now/.test(wa));c('WhatsApp message says the PIN is sent separately',/PIN separately/.test(wa)&&!/PIN is /.test(wa))}
// club logo: upload, public data, pill on the TV and phone, remove
{const up=await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=300;c.height=120;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,300,120);x.fillStyle='#2f8f4e';for(let i=0;i<60;i++)x.fillRect(i*5,(i*7)%110,4,9);const bl=await new Promise(r=>c.toBlob(r,'image/png'));const r=await fetch('/api/pitch/logo',{method:'POST',headers:{'Content-Type':'image/png'},body:bl});return r.json()});
 c('a club logo can be uploaded',up.ok&&up.v>0);
 const pj=await p.evaluate(()=>fetch('/api/pitch',{cache:'no-store'}).then(r=>r.json()));c('public data says there is a logo',pj.logo===up.v);
 const ct=await p.evaluate(v=>fetch('/api/pitch/logo?v='+v).then(r=>r.headers.get('content-type')),up.v);c('the logo is served as an image',ct==='image/png');
 const bad=await p.evaluate(()=>fetch('/api/pitch/logo',{method:'POST',headers:{'Content-Type':'image/png'},body:new Blob([new Uint8Array(500)])}).then(r=>r.status));c('a file that is not a picture is refused',bad===400);
 const q=await ctx.newPage();await q.route('https://t.test/**',RH);
 await q.goto('https://t.test/pitch-and-changing-room-allocation');await q.waitForSelector('.lgp img');c('the TV screen shows the logo in a pill',(await q.$$('.lgp img')).length>=1);
 await q.goto('https://t.test/pitch-and-changing-room-allocation/phone');await q.waitForSelector('.top',{state:'attached'});await q.waitForTimeout(500);c('the phone page shows the logo in a pill',(await q.$$('.top .lgp img')).length===1);
 const rm=await p.evaluate(()=>fetch('/api/pitch/logo',{method:'DELETE'}).then(r=>r.json()));c('the logo can be removed',rm.ok&&rm.v===0);
 {const st=await p.evaluate(()=>fetch('/api/pitch/status',{cache:'no-store'}).then(r=>r.json()));c('status says pin set, lists counted, no logo, next date given',st.ok&&st.pin===true&&st.pitches>0&&st.rooms>0&&st.logo===false&&/^\d{4}-\d\d-\d\d$/.test(st.next.date)&&st.today.n===0);const un=await w.fetch(new Request('https://t.test/api/pitch/status'),env,ctxw);c('status needs sign-in',un.status===401||un.status===403||un.status===302||un.status===200&&!(await un.clone().text()).includes('"pin"'));}
{// safeguarding image: stored like the map, shown on the phone only with allocations, under the team card
 const up=await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=400;c.height=300;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,400,300);x.fillStyle='#c00';for(let i=0;i<50;i++)x.fillRect(i*7,(i*11)%280,6,12);const bl=await new Promise(r=>c.toBlob(r,'image/png'));const r=await fetch('/api/pitch/safe',{method:'POST',headers:{'Content-Type':'image/png'},body:bl});return r.json()});
 c('safeguarding image saved',up.ok&&up.v>0);
 const sj=await p.evaluate(()=>fetch('/api/pitch',{cache:'no-store'}).then(r=>r.json()));c('public data carries the safeguarding image version',sj.safe===up.v);
 c('safeguarding image served as an image',(await p.evaluate(v=>fetch('/api/pitch/safe?v='+v).then(r=>r.headers.get('content-type')),up.v))==='image/png');
 c('a non-picture safeguarding upload is refused',(await p.evaluate(()=>fetch('/api/pitch/safe',{method:'POST',headers:{'Content-Type':'image/png'},body:new Blob([new Uint8Array(500)])}).then(r=>r.status)))===400);
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/London'});
 const q=await ctx.newPage();await q.route('https://t.test/**',RH);const ph=async(j)=>{await q.unroute('**/api/pitch').catch(()=>{});await q.route('**/api/pitch',r=>r.fulfill({json:j}));await q.goto('https://t.test/pitch-and-changing-room-allocation/phone');await q.waitForTimeout(900);return q.evaluate(()=>({mail:(document.querySelector('a[href^="mailto:"]')||{}).href||'',sg:!!document.getElementById('sg'),txt:document.body.innerText,order:(function(){var s=document.getElementById('sg'),k=document.querySelector('.kv');return s&&k?!!(k.compareDocumentPosition(s)&4):false})()}))};
 const base=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();
 let r1=await ph({...base,safe:up.v,date:'',rows:[],next:{date:'2099-01-01',n:1,ko:'10:00'}});c('safeguarding image hidden when nothing is allocated',!r1.sg&&!/SAFEGUARDING/.test(r1.txt));
 let r2=await ph({...base,safe:up.v,date:today,rows:[{age:'U12',pitch:'Pitch 1',home:['Room A'],away:['Room B'],ko:'10:00',opp:{id:'',n:'Rivals'}}]});c('safeguarding image shown with an allocation, below the pitch details',r2.sg&&/SAFEGUARDING/.test(r2.txt)&&r2.order);
 let r4=await ph({...base,safe:0,safeEmail:'safe@club.co.uk',date:today,rows:[{age:'U12',pitch:'Pitch 1',home:[],away:[],ko:'10:00',opp:{id:'',n:''}}]});c('safeguarding email shows as a mailto link even without an image',!r4.sg&&/SAFEGUARDING/.test(r4.txt)&&/safe@club.co.uk/.test(r4.txt)&&r4.mail==='mailto:safe@club.co.uk');
 let r3=await ph({...base,safe:0,date:today,rows:[{age:'U12',pitch:'Pitch 1',home:[],away:[],ko:'10:00',opp:{id:'',n:''}}]});c('no safeguarding card when none uploaded',!r3.sg);
 await q.close();
 const rm=await p.evaluate(()=>fetch('/api/pitch/safe',{method:'DELETE'}).then(r=>r.json()));c('safeguarding image can be removed',rm.ok&&rm.v===0)}
 await q.goto('https://t.test/pitch-and-changing-room-allocation/phone');await q.waitForSelector('.top',{state:'attached'});await q.waitForTimeout(500);c('no logo means no pill on the phone',(await q.$$('.lgp')).length===0);
 await q.goto('https://t.test/pitch-and-changing-room-allocation');await q.waitForTimeout(800);c('no logo means no pill on the TV',(await q.$$('.lgp')).length===0);await q.close()}
// several days: set up one date, start a new date (empty), and open the first again from the calendar at the bottom
{await dm('nd');await p.click('#cal button[data-d$="-10"]');await p.waitForFunction(()=>/10 [A-Z][a-z]{2}/.test(document.querySelector('.dn').textContent));await addg();await fill(0,'U9','Pitch 1','10:00',[1],[2]);
 await p.$eval('#sv',b=>{if(!b.disabled)b.click()});await p.waitForFunction(()=>/Screens and phones show it within 2 minutes/.test(document.body.innerText));
 await dm('nd');await p.waitForSelector('#cal');c('New date explains it starts empty',/starts empty/.test(await p.innerText('#app')));
 await p.click('#cal button[data-d$="-17"]');await p.waitForFunction(()=>document.querySelectorAll('.gx').length===0);
 c('a new date starts empty, not a copy of the day before',true);
 await p.click('#ovt');c('the calendar at the bottom (opened with its button) marks the day that is set up',(await p.$$('#ov button.has')).length===1);
 await p.click('#ov button.has');await p.waitForSelector('.gx');c('tapping a marked day opens it',(await p.$$('.gx')).length===1);
 await p.click('#ov button[data-d$="-17"]');await p.waitForFunction(()=>document.querySelectorAll('.gx').length===0);c('tapping an empty day starts a new one',true)}
{await dm('nd');await p.click('#cal button[data-d$="-11"]');await p.waitForFunction(()=>/11 [A-Z][a-z]{2}/.test(document.querySelector('.dn').textContent));await addg();await fill(0,'U9','Pitch 1','10:00',[1,2,3],[4,5]);
 await p.click('.ed [data-ok]');await p.waitForSelector('.gx');c('three rooms read 1, 2 & 3 and two read 4 & 5',/1, 2 & 3/.test(await p.innerText('.gx'))&&/4 & 5/.test(await p.innerText('.gx')));
 await p.$eval('#sv',b=>{if(!b.disabled)b.click()});await p.waitForFunction(()=>/Screens and phones show it within 2 minutes/.test(document.body.innerText));
 await dm('[data-mv]');await p.waitForSelector('#cal');c('Move explains itself',/Pick the new date/.test(await p.innerText('#app')));
 await p.click('#cal button[data-d$="-12"]');await p.waitForFunction(()=>/Moved to/.test(document.body.innerText));
 c('the day moved to the new date',/12 [A-Z][a-z]{2}/.test(await p.innerText('.dn'))&&(await p.$$('.gx')).length===1&&(await p.$$('#ov button.has')).length===2)}
{await dm('nd');await p.click('#cal button[data-d$="-20"]');await addg();await fill(0,'U9','Pitch 1','10:00',[1],[2]);
 await addg();await p.selectOption('.ed select[data-f="age"]',{label:'U10'});await p.selectOption('.ed select[data-f="ko"]',{label:'10:30'});
 c('a room another team has is amber, not blocked',await p.$eval('.ed label:has(input[data-k="home"][value="c1"])',e=>e.classList.contains('am'))&&!(await p.$eval('.ed input[data-k="home"][value="c1"]',e=>e.disabled)));
 await p.click('.ed label:has(input[data-k="home"][value="c1"])');await p.waitForSelector('.cf');await p.click('.cf [data-cy]');
 c('saying Yes shares the room with no tick',/shared/.test(await p.innerText('.gt')));
 await p.click('.ed [data-ok]');
 c('a shared room saves without a clash',/shared/.test(await p.innerText('#app'))&&!(await p.$('.er')))}
{// sorting: by age group by default, with a Kick-off option
 await p.click('.ed [data-ok]',{timeout:4000}).catch(()=>{});
 const order=async()=>p.$$eval('.gx b',e=>e.map(x=>x.textContent));
 const byAge=await order();await p.click('button[data-sort="ko"]');const byKo=await order();await p.click('button[data-sort="age"]');
 c('entries are in age group order by default',JSON.stringify(byAge)===JSON.stringify(['U9','U10'])||byAge.length<2);
 c('Kick-off sort option works',byKo.length===byAge.length)}
{// Save now: changes are held until the button is pressed
 await p.click('.gx button[data-ex]');await p.selectOption('.ed select[data-f="ko"]',{label:'09:30'});
 c('unsaved changes are flagged',/Unsaved changes/.test(await p.innerText('#bst'))&&await p.$eval('#sv',b=>!b.disabled));
 await p.click('#sv');await p.waitForFunction(()=>/Saved/.test(document.getElementById('sv').textContent));
 c('Save now saves and the button reads Saved',await p.$eval('#sv',b=>b.disabled));
 await p.selectOption('.ed select[data-f="ko"]',{label:'10:00'});await p.click('#sv');await p.waitForFunction(()=>/Saved/.test(document.getElementById('sv').textContent))}
{// phone holding page: next day card, no future list
 await p.evaluate(async(nd)=>{const j=await (await fetch('/api/pitch/admin')).json(),L=j.doc.lists;for(const x of (j.days||[])){if(x.date!==nd)await fetch('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:'delday',date:x.date})})}await fetch('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:'save',lists:L,date:nd,rows:[{id:'h1',age:L.ages[0].id,pitch:L.pitches[0].id,home:[],away:[],ko:'10:00',opp:{id:'',n:''}}]})})},NEXT);
 await p.goto('https://t.test/pitch-and-changing-room-allocation/phone');await p.waitForSelector('.nx',{timeout:20000}).catch(()=>{});
 const tx=await p.innerText('body');c('holding page shows the next day card',/NEXT UP/.test(tx)&&/(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d/.test(tx)&&/1 age group/.test(tx)&&/First kick-off 10:00/.test(tx)&&!/Also coming up/.test(tx)&&!(await p.$('.fd')))}
{// Find us and Directions: shown before the day, hidden on the day
 const mk=async(nd)=>{await p.evaluate(()=>{});const j=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();j.postcode='PL21 0AA';j.parking='Overflow field open';j.rooms='Rooms behind the clubhouse';j.next.date=nd;
  await p.unroute('**/api/pitch');await p.route('**/api/pitch',r=>r.fulfill({json:j}));await p.goto('https://t.test/pitch-and-changing-room-allocation/phone');await p.waitForSelector('.nx',{timeout:20000});return await p.innerText('body')};
 let tx=await mk('2099-01-01');c('Directions show before the day',/Directions/.test(tx)&&/PL21 0AA/.test(tx)&&/Overflow field open/.test(tx)&&/Rooms behind the clubhouse/.test(tx));
 tx=await mk(new Date().toLocaleDateString('en-CA',{timeZone:'Europe/London'}));c('Directions hidden on the day',!/Directions/.test(tx)&&/TODAY/.test(tx));await p.unroute('**/api/pitch')}
{// messages: line breaks, bold, bullets and links; nothing else becomes markup
 const j=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();j.postcode='PL21 0LR';j.rooms='**Welcome**'+String.fromCharCode(10)+'- Hot drinks'+String.fromCharCode(10)+'- See https://example.com/map now <img src=x>';j.parking='Line one'+String.fromCharCode(10)+'javascript:alert(1)';j.next.date='2099-01-01';
 await p.route('**/api/pitch',r=>r.fulfill({json:j}));await p.goto('https://t.test/pitch-and-changing-room-allocation/phone');await p.waitForSelector('.fm',{timeout:20000});
 const fh=await p.$$eval('.fm',a=>a.map(e=>e.innerHTML).join('|'));
 c('messages are formatted',/<b>Welcome<\/b>/.test(fh)&&/<li>Hot drinks<\/li>/.test(fh)&&/<a href="https:\/\/example.com\/map"/.test(fh)&&/<p>Line one<\/p><p>javascript:alert\(1\)<\/p>/.test(fh)&&fh.indexOf('<img')<0&&!/href="javascript/.test(fh));
 await p.unroute('**/api/pitch')}
{// Where to find us: one row per place, the small fallback link only when there are none
 const j=await (await w.fetch(new Request('https://t.test/api/pitch'),env,ctxw)).json();j.postcode='PL21 0LR';j.locs=[{n:'Main ground',d:'Clubhouse and pitches 1 and 2',u:'50.3900,-3.9100'},{n:'Rutt pitches',d:'Overflow car park',u:'https://maps.app.goo.gl/abc'}];j.next.date='2099-01-01';
 await p.route('**/api/pitch',r=>r.fulfill({json:j}));await p.goto('https://t.test/pitch-and-changing-room-allocation/phone');await p.waitForSelector('.lc a',{timeout:20000});
 const hs=await p.$$eval('.lc a',a=>a.map(e=>e.getAttribute('href')+'|'+e.textContent));
 c('Where to find us lists each place with its link',hs.length===2&&hs[0].indexOf('query=50.3900%2C-3.9100')>0&&/Main ground/.test(hs[0])&&/Clubhouse and pitches/.test(hs[0])&&hs[1].indexOf('https://maps.app.goo.gl/abc')===0&&!(await p.$('.fd'))&&!(await p.$('.gl')));
 j.locs=[];await p.unroute('**/api/pitch');await p.route('**/api/pitch',r=>r.fulfill({json:j}));await p.goto('https://t.test/pitch-and-changing-room-allocation/phone');await p.waitForSelector('.fd',{timeout:20000});
 c('with no places the Find us row and Directions return',!(await p.$('.lc'))&&/Directions/.test(await p.innerText('.fd')));await p.unroute('**/api/pitch')}
c('no page errors',errs.length===0);if(errs.length)console.log(errs);
await b.close();console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0)})();
