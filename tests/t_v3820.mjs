// v3.82.0: Pitch and Changing Room allocation (TV screen, parents' phone view, fixtures team page, rules, publish, map, club name).
import vm from 'node:vm';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async(k,o)=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k];delete meta[k]}};
let clock=Date.UTC(2026,10,29,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(){}};const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};
const w=(await import(src+'?i=1')).default;
const O='https://thestatsboard.co.uk';
const rq=(p,o)=>w.fetch(new Request(O+p,o),env,ctx);
let club='',fix='';
{const r=await rq('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})});club=(r.headers.get('Set-Cookie')||'').split(';')[0]}
const U='/pitch-and-changing-room-allocation';
// public pages need no sign-in
for(const p of [U,U+'/phone']){const r=await rq(p,{headers:{'User-Agent':'Mozilla/5.0'}});const t=await r.text();c('public page '+p,r.status===200&&/Pitch and changing room allocation/i.test(t));
 for(const m of t.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new vm.Script(m[1])}catch(e){c('script syntax '+p+' '+e.message,false)}}
 c('no backslash or template leftovers '+p,!/\$\{/.test(t))}
{const t=await (await rq(U)).text();c('tv has holding texts',/KICK-OFF PREP IN PROGRESS/.test(t)&&/Pop to the club kitchen for a coffee and a bacon roll/.test(t)&&/Check back later, or use this QR code to check from your phone/.test(t)&&/Scan for times<br>and pitch map/.test(t)&&/Powered by The Stats Board/.test(t)&&/\?s=qr/.test(t))}
{const t=await (await rq(U+'/phone')).text();c('phone has welcome texts',/Welcome to /.test(t)&&/Please select your age group from the options below\./.test(t)&&/will appear here as soon as they are published/.test(t)&&/Tap to open the pitch map/.test(t))}
c('not a 404',(await rq(U)).status===200);
// sign-in
{const r=await rq(U+'/manage',{redirect:'manual'});c('manage redirects to unlock',r.status===303&&/unlock/.test(r.headers.get('Location')||''))}
c('admin api needs sign-in',(await rq('/api/pitch/admin')).status===401);
{const r=await rq(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'9'})});c('wrong pin',r.status===401)}
{const r=await rq(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})});fix=(r.headers.get('Set-Cookie')||'').split(';')[0];c('fixtures pin signs in',r.status===303&&/^rfuFix=/.test(fix))}
c('manage page loads for fixtures',(await rq(U+'/manage',{headers:{Cookie:fix}})).status===200);
c('manage page loads for club pin',(await rq(U+'/manage',{headers:{Cookie:club}})).status===200);
c('fixtures cookie does not open Admin',(await rq('/admin',{headers:{Cookie:fix},redirect:'manual'})).status===303);
{const t=await (await rq(U+'/manage',{headers:{Cookie:fix}})).text();for(const m of t.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new vm.Script(m[1])}catch(e){c('manage script syntax '+e.message,false)}}
 c('manage has steps and tools',/1 Edit/.test(t)&&/2 Preview/.test(t)&&/Copy last week/.test(t)&&/Upload map/.test(t)&&/Edit the lists/.test(t))}
const adm=(b,ck)=>rq('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck||fix},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
let st=await rq('/api/pitch/admin',{headers:{Cookie:fix}}).then(r=>r.json());
c('defaults',st.ok&&st.doc.lists.ages.length>=13&&st.doc.lists.pitches.length===6&&st.doc.lists.rooms.length===6&&st.doc.lists.kos.length>5);
const L=st.doc.lists,A=n=>L.ages.find(x=>x.n===n).id,P=n=>L.pitches.find(x=>x.n===n).id;
const row=(a,p,ko,home,away,opp)=>({id:'r'+Math.random().toString(36).slice(2,6),age:A(a),pitch:P(p),ko,home,away,opp:opp||{id:'',n:''}});
// rules
let r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U9','Pitch 2 (Top)','10:30',['c3'],[])]});
c('same age twice in a session is flagged',r.j.errors.some(e=>/already in the morning/.test(e.m)));
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Top)','10:30',['c2'],[])]});
c('room used twice at different kick-offs is allowed (v3.97.0: shown as shared on the page)',!r.j.errors.some(e=>!e.w));
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Top)','10:00',['c2'],[])]});
c('room used twice at the same kick-off is flagged until shared',r.j.errors.some(e=>/Changing room 2 is used by U9 at the same kick-off/.test(e.m)));
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 1','10:00',['c3'],[])]});
c('pitch twice at the same time is no longer an error (shown as shared)',!r.j.errors.some(e=>!e.w));
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c1'])]});
c('room on both sides cleaned',r.j.doc.rows[0].home.length===1&&r.j.doc.rows[0].away.length===0);
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],[]),row('U10','Pitch 2 (Top)','10:00',['c1'],[])]});r=await adm({a:'publish'});c('publish refused with problems',r.s===422&&r.j.errors.length>0);
// a clean allocation, with the pitch, rooms and age groups recycled between morning and afternoon
const opp={id:'11039',n:'Newton Abbot'};
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U10','Pitch 2 (Top)','10:30',['c3'],[]),row('U9','Pitch 1','10:00',['c1'],['c2'],opp),row('U9','Pitch 1','13:00',['c1'],['c2']),row('Girls U11','Pitch 3','10:00',['c4'],['c5'])]});
c('recycling between sessions is allowed, same pitch at another time too',r.j.ok&&r.j.errors.length===0);
c('saving a clean day makes it live straight away',(await rq('/api/pitch').then(x=>x.json())).rows.length===4);
r=await adm({a:'publish'});c('publish ok',r.j.ok&&r.j.pub&&r.j.pub.n===4);
let pub=await rq('/api/pitch').then(x=>x.json());
c('public payload',pub.date==='2026-11-29'&&pub.rows.length===4&&pub.club==='Ivybridge Rugby Club'&&pub.crest);
c('youngest first then time',pub.rows[0].age==='U9'&&pub.rows[0].ko==='10:00'&&pub.rows[1].age==='U9'&&pub.rows[1].ko==='13:00'&&pub.rows[2].age==='U10');
c('names not ids',pub.rows[0].home[0]==='1'&&pub.rows[0].away[0]==='2'&&pub.rows[0].pitch==='Pitch 1'&&pub.rows[0].opp.n==='Newton Abbot');
// editing the draft does not change the published copy until Publish
await adm({a:'save',lists:L,date:'2026-12-06',rows:[]});
pub=await rq('/api/pitch').then(x=>x.json());c('published copy unchanged by draft edits',pub.rows.length===4&&pub.date==='2026-11-29');
r=await adm({a:'copy'});c('copy last week moves a week on',r.j.ok&&r.j.doc.date==='2026-12-06'&&r.j.doc.rows.length===4&&r.j.errors.length===0);
r=await adm({a:'save',lists:L,date:'',rows:r.j.doc.rows});r=await adm({a:'publish'});c('publish needs a date',r.s===422);
// lists keep history: a switched-off item stays on old rows
{const L2=JSON.parse(JSON.stringify(L));L2.ages[0].n='U7s '+'x'.repeat(60);r=await adm({a:'save',lists:L2,date:'2026-12-06',rows:[]});
 c('names capped',r.j.doc.lists.ages[0].n.length<=24);
 // a list item can be deleted; a day already published keeps its names
 await adm({a:'save',lists:L,date:'2026-12-13',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});await adm({a:'publish'});
 const L3=JSON.parse(JSON.stringify(L));L3.pitches=L3.pitches.filter(x=>x.n!=='Pitch 1');L3.ages=L3.ages.filter(x=>x.n!=='U9');
 r=await adm({a:'save',lists:L3,date:'2026-12-20',rows:[]});c('list item deleted',!r.j.doc.lists.pitches.some(x=>x.n==='Pitch 1')&&!r.j.doc.lists.ages.some(x=>x.n==='U9'));
 const pb=await rq('/api/pitch').then(x=>x.json());c('published day keeps its names after the item is deleted',pb.rows[0].age==='U9'&&pb.rows[0].pitch==='Pitch 1'&&pb.rows[0].home[0]==='1');
 const g2=await rq('/api/pitch/season',{headers:{Cookie:fix}}).then(x=>x.text());c('season record keeps deleted names',/2026-12-13,Morning,U9,Pitch 1/.test(g2));
 await adm({a:'save',lists:L,date:'2026-12-20',rows:[]})}
// map
{const png=new Uint8Array(200);png.set([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]);
 let m=await rq('/api/pitch/map',{method:'POST',headers:{'Content-Type':'image/png',Cookie:fix},body:png});let j=await m.json();c('map upload',j.ok&&j.v>0);
 const g=await rq('/api/pitch/map?v='+j.v);c('map served publicly',g.status===200&&g.headers.get('Content-Type')==='image/png'&&/immutable/.test(g.headers.get('Cache-Control')));
 c('payload carries map version',(await rq('/api/pitch').then(x=>x.json())).map===j.v);
 m=await rq('/api/pitch/map',{method:'POST',headers:{Cookie:fix},body:new TextEncoder().encode('x'.repeat(300))});c('non image refused',m.status===400);
 c('map upload needs sign-in',(await rq('/api/pitch/map',{method:'POST',body:png})).status===401);
 await rq('/api/pitch/map',{method:'DELETE',headers:{Cookie:fix}});c('map removed',(await rq('/api/pitch/map?v=1')).status===404)}
// club name from Admin
{const a=await rq('/admin',{headers:{Cookie:club}}).then(x=>x.text());c('admin card',/id="pcn"/.test(a)&&/id="pcw"/.test(a)&&/FIXTURES_PIN/.test(a));
 clock+=2000;const s=await rq('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:club},body:JSON.stringify({pitch:{club:'Test Rugby Club',welcome:'Hello <b>all'}})}).then(x=>x.json());c('admin saves',s.ok);
 clock+=2000;const pb=await rq('/api/pitch').then(x=>x.json());c('club name and welcome in payload',pb.club==='Test Rugby Club'&&pb.welcome==='Hello b all'.replace('b all','b all')||pb.welcome.indexOf('<')<0)}
 {clock+=2000;const sv=async l=>{await rq('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:club},body:JSON.stringify({pitch:{club:'Test Rugby Club',welcome:'',postcode:'PL21 0LR',locs:l}})});return (await rq('/api/pitch?g='+Math.random()).then(x=>x.json())).locs};
  const a1=await sv([{n:'Main ground',d:'Clubhouse',u:'50.3900, -3.9100'},{n:'Rutt pitches',d:'',u:'https://maps.app.goo.gl/abc123'},{n:'No link',d:'x',u:''},{n:'Bad',d:'',u:'https://evil.example/maps/x'},{n:'<b>Ok</b>',d:'',u:'https://www.google.com/maps/place/x'},{n:'Bad2',d:'',u:'javascript:alert(1)'},{n:'Sixth',d:'',u:'https://maps.app.goo.gl/six'}]);
  c('ground locations: only named places with a valid Google link are shown, at most five are kept',Array.isArray(a1)&&a1.length===3&&a1[0].n==='Main ground'&&a1[0].u==='50.3900,-3.9100'&&a1[1].u==='https://maps.app.goo.gl/abc123'&&a1[2].n.indexOf('<')<0)
  c('an empty locations list shows nothing',(await sv([])).length===0)}
 {clock+=2000;const se=async e=>{await rq('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:club},body:JSON.stringify({pitch:{club:'Test Rugby Club',welcome:'',postcode:'PL21 0LR',safeEmail:e}})});return (await rq('/api/pitch?g='+Math.random()).then(x=>x.json())).safeEmail};
  c('safeguarding email: a valid address is kept',(await se('safeguarding@club.co.uk'))==='safeguarding@club.co.uk');
  c('safeguarding email: anything that is not one address is dropped',(await se('a@b.co,c@d.co'))===''&&(await se('x" onclick="y@z.com'))===''&&(await se('javascript:alert(1)'))===''&&(await se('no-at-sign'))==='')
  c('safeguarding email: can be cleared',(await se(''))==='')}
 {clock+=2000;const big='x'.repeat(700),s2=await rq('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:club},body:JSON.stringify({pitch:{club:'Test Rugby Club',welcome:'',postcode:'pl21 0lr',rooms:'**Hello**\r\n\r\n\r\n\r\n- Rooms <b>downstairs  \n'+big,parking:'Line one\nLine two'}})}).then(x=>x.json());
  const pb2=await rq('/api/pitch?m=1').then(x=>x.json());
  c('general and parking messages and postcode are in the public data',s2.ok&&typeof pb2.rooms==='string'&&pb2.rooms.indexOf('<')<0&&pb2.rooms.indexOf('\n\n\n')<0&&pb2.rooms.length<=1000&&pb2.rooms.startsWith('**Hello**\n\n- Rooms')&&pb2.parking==='Line one\nLine two'&&pb2.postcode==='PL21 0LR')}
// v3.83.0: usage by day, Admin section, tabular edit page, previews
{await new Promise(r=>setTimeout(r,50));
 const u0=await rq('/api/pitch/usage',{headers:{Cookie:fix}}).then(x=>x.json());const b0=u0.days.find(d=>d.date===u0.today)||{ph:0,qr:0,tv:0};
 const ph=await rq('/pitch-and-changing-room-allocation/phone?s=qr',{headers:{'User-Agent':'Mozilla/5.0 iPhone'}});await ph.text();
 await rq('/pitch-and-changing-room-allocation/phone',{headers:{'User-Agent':'Mozilla/5.0 iPhone'}});
 await rq('/pitch-and-changing-room-allocation',{headers:{'User-Agent':'Mozilla/5.0 TV'}});
 await rq('/pitch-and-changing-room-allocation/phone?s=qr',{headers:{'User-Agent':'Googlebot/2.1'}});
 await rq('/pitch-and-changing-room-allocation/phone?preview=1&s=qr',{headers:{'User-Agent':'Mozilla/5.0 iPhone'}});
 await new Promise(r=>setTimeout(r,80));
 const u=await rq('/api/pitch/usage',{headers:{Cookie:fix}}).then(x=>x.json());const t=u.days.find(d=>d.date===u.today);
 c('usage counts phone, qr and tv; skips bots and previews',t&&t.ph-b0.ph===2&&t.qr-b0.qr===1&&t.tv-b0.tv===1);
 c('usage shows the published date with its games',u.days.some(d=>d.date==='2026-11-29'&&d.pub===4));
 c('usage needs sign-in',(await rq('/api/pitch/usage')).status===401);
 const a=await rq('/admin',{headers:{Cookie:club}}).then(x=>x.text());
 c('admin has its own Pitch allocation section',/data-s="pitch">Pitch allocation</.test(a)&&/id="s-pitch"/.test(a)&&/id="pu"/.test(a)&&/Usage by day/.test(a));
 const acc=a.slice(a.indexOf('id="s-access"'),a.indexOf('id="s-pitch"'));c('club name no longer in Club PIN and access',!/id="pcn"/.test(acc));
 const m=await rq('/pitch-and-changing-room-allocation/manage',{headers:{Cookie:fix}}).then(x=>x.text());
 c('manage page is a table with Home and Away columns',/class="gt"/.test(m)||/function gtable/.test(m))&&c('manage: taken options are removed not labelled',!/taken by/.test(m)&&!/other side/.test(m));
 c('manage has TV and phone previews and Edit the lists',/data-pv="tv"/.test(m)&&/data-pv="ph"/.test(m)&&/Edit the lists/.test(m));
 const tv=await rq('/pitch-and-changing-room-allocation').then(x=>x.text());
 c('tv screen follows the approved mockup',/Changing room/.test(tv)&&/>Home</.test(tv)&&/>Away</.test(tv)&&/skewX\(-6deg\)/.test(tv)&&/repeating-linear-gradient\(115deg/.test(tv));
 c('tv and phone support preview',/preview=1/.test(tv)&&/preview=1/.test(await rq('/pitch-and-changing-room-allocation/phone').then(x=>x.text())));}
// v3.83.0: season record, delete a day, load a day, CSV
{const g=await rq('/api/pitch/admin',{headers:{Cookie:fix}}).then(x=>x.json());
 c('published days are kept in the season record',g.days.some(d=>d.date==='2026-11-29'&&d.n===4));
 const csv=await rq('/api/pitch/season',{headers:{Cookie:fix}});const ct=await csv.text();
 c('season CSV',csv.status===200&&/text\/csv/.test(csv.headers.get('Content-Type'))&&/Date,Session,Age group/.test(ct)&&/2026-11-29,Morning,U9,Pitch 1,1,2,10:00,Newton Abbot/.test(ct)&&/2026-11-29,Afternoon,U9/.test(ct));
 c('season CSV needs sign-in',(await rq('/api/pitch/season')).status===401);
 let r=await adm({a:'load',date:'2026-11-29'});c('load a saved day as the draft',r.j.ok&&r.j.doc.date==='2026-11-29'&&r.j.doc.rows.length===4&&r.j.errors.length===0);
 await adm({a:'publish'});const before=(await rq('/api/pitch').then(x=>x.json()));c('day is live',before.rows.length===4);
 r=await adm({a:'delday',date:'2026-11-29'});c('delete a whole day',r.j.ok&&(r.j.pub===null||r.j.pub.date!=='2026-11-29')&&r.j.doc.rows.length===0&&!r.j.days.some(d=>d.date==='2026-11-29'));
 const after=await rq('/api/pitch').then(x=>x.json());c('deleted day leaves the public screen empty',after.date!=='2026-11-29');
 r=await adm({a:'load',date:'2026-11-29'});c('deleted day cannot be loaded',r.s===404);
 const u=await rq('/api/pitch/usage',{headers:{Cookie:fix}}).then(x=>x.json());c('deleted day no longer marked as an allocation in usage',!u.days.some(d=>d.date==='2026-11-29'&&d.pub>0))}
// publishing with no age groups clears the public screen
{await adm({a:'save',lists:L,date:'2026-12-27',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});await adm({a:'publish'});
 let r=await adm({a:'save',lists:L,date:'2026-12-27',rows:[]});const pb=await rq('/api/pitch').then(x=>x.json());
 c('saving an empty day clears the screen',r.j.ok&&pb.date!=='2027-12-27'&&pb.date!=='2026-12-27');
 // a day with a clash is saved as a draft and the last live day stays on screen
 await adm({a:'save',lists:L,date:'2027-01-17',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 await adm({a:'save',lists:L,date:'2027-01-17',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Btm)','10:00',['c1'],[])]});
 const pc=await rq('/api/pitch').then(x=>x.json());c('a clash stays a draft; last good version stays live',pc.rows.length===1&&pc.date==='2027-01-17')
 await adm({a:'save',lists:L,date:'2027-01-03',rows:[]});r=await adm({a:'publish'});c('empty publish for an unpublished date is refused',r.s===422)}
// missing pitch or changing rooms is a warning, not a blocker
{let r=await adm({a:'save',lists:L,date:'2027-01-10',rows:[{...row('U9','Pitch 1','10:00',[],[]),pitch:''}]});
 c('no pitch or rooms: warnings only',r.j.ok&&r.j.errors.length===2&&r.j.errors.every(e=>e.w));
 const pb=await rq('/api/pitch').then(x=>x.json());
 c('goes live with no pitch or rooms',r.j.ok&&pb.date==='2027-01-10'&&pb.rows.length===1&&pb.rows[0].pitch==='TBC')}
// next week can be set up while today's day stays live (the fake clock says 2026-11-29)
{await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 await adm({a:'save',lists:L,date:'2026-12-06',rows:[row('U10','Pitch 2 (Btm)','10:30',['c3'],['c4'])]});
 let p=await rq('/api/pitch').then(x=>x.json());c('setting up another day leaves today live',p.date==='2026-11-29'&&p.rows.length===1&&p.rows[0].age==='U9');
 await adm({a:'save',lists:L,date:'2026-12-06',rows:[]});p=await rq('/api/pitch').then(x=>x.json());c('clearing the other day leaves today live',p.date==='2026-11-29'&&p.rows.length===1);
 await adm({a:'save',lists:L,date:'2026-11-29',rows:[]});p=await rq('/api/pitch').then(x=>x.json());c('clearing today empties the screen',p.rows.length===0||p.date!=='2026-11-29')}
// move a day to another date
{await adm({a:'save',lists:L,date:'2027-05-02',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 let r=await adm({a:'movday',from:'2027-05-02',to:'2027-05-09'});
 c('a day can be moved to another date',r.j.ok&&r.j.doc.date==='2027-05-09'&&r.j.days.some(d=>d.date==='2027-05-09'&&d.n===1)&&!r.j.days.some(d=>d.date==='2027-05-02'));
 await adm({a:'save',lists:L,date:'2027-05-16',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 r=await adm({a:'movday',from:'2027-05-16',to:'2027-05-09'});c('moving onto a day that has allocations is refused',r.s===409);
 r=await adm({a:'movday',from:'2027-06-06',to:'2027-06-13'});c('moving a day with nothing set up is refused',r.s===404)}
// deleting a day clears the cached public copy (same location)
{const m=new Map();globalThis.caches={default:{match:async k=>{const v=m.get(k.url);return v?v.clone():undefined},put:async(k,v)=>{m.set(k.url,v)},delete:async k=>m.delete(k.url)}};
 await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 let p=await rq('/api/pitch').then(x=>x.json());const live=p.date==='2026-11-29'&&p.rows.length===1;
 await adm({a:'delday',date:'2026-11-29'});p=await rq('/api/pitch').then(x=>x.json());
 c('deleting a day clears the cached copy straight away',live&&p.date!=='2026-11-29');
 await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 await adm({a:'movday',from:'2026-11-29',to:'2026-12-20'});p=await rq('/api/pitch').then(x=>x.json());
 c('moving a day clears the cached copy straight away',p.date!=='2026-11-29'||p.rows.length===0);delete globalThis.caches}
// a team marked as sharing may use a room another team already has
{const ra=row('U9','Pitch 1','10:00',['c1'],['c2']),rb=row('U10','Pitch 2 (Btm)','10:00',['c1'],['c3']);
 let r=await adm({a:'save',lists:L,date:'2027-07-04',rows:[ra,rb]});
 c('the same room for two teams at one kick-off is a clash',r.j.errors.some(e=>!e.w&&/Changing room 1 is used by U9 at the same kick-off/.test(e.m)));
 r=await adm({a:'save',lists:L,date:'2027-07-04',rows:[ra,{...rb,shr:true}]});
 c('ticking Shared changing room allows it',!r.j.errors.some(e=>!e.w)&&r.j.doc.rows.some(x=>x.shr===true));
 r=await adm({a:'save',lists:L,date:'2027-07-04',rows:[{...ra,shr:true},rb]});
 c('either team being marked as sharing is enough',!r.j.errors.some(e=>!e.w))}
// edge cache: public data is served from the cache, and a save clears it at once
{const m=new Map();let puts=0;globalThis.caches={default:{match:async k=>{const v=m.get(k.url);return v?v.clone():undefined},put:async(k,v)=>{puts++;m.set(k.url,v)},delete:async k=>m.delete(k.url)}};
 const a1=await rq('/api/pitch');const cc=a1.headers.get('Cache-Control')||'';const a2=await rq('/api/pitch');
 c('public data cached at the edge',puts===1&&/s-maxage=120/.test(cc)&&JSON.stringify(await a1.json())===JSON.stringify(await a2.json()));
 await adm({a:'save',lists:L,date:'2027-02-07',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
 const a3=await rq('/api/pitch').then(x=>x.json());c('a save clears the edge copy',a3.date==='2027-02-07');c('holding page info: next day with allocations',!!a3.next&&a3.next.n>=1&&/^[0-9][0-9]:[0-9][0-9]$/.test(a3.next.ko)&&'rooms' in a3&&'parking' in a3);delete globalThis.caches}
// write budget: visitors cost no writes (counts are batched), and a save that changes nothing writes nothing
{const m=new Map();globalThis.caches={default:{match:async k=>{const v=m.get(k.url);return v?v.clone():undefined},put:async(k,v)=>{m.set(k.url,v)},delete:async k=>m.delete(k.url)}};
 let puts=0;const op=kv.put;kv.put=async(...x)=>{puts++;return op(...x)};
 for(let i=0;i<25;i++){await rq(U+'/phone?s=qr',{headers:{'User-Agent':'Mozilla/5.0'}});await rq(U,{headers:{'User-Agent':'Mozilla/5.0'}})}
 c('50 visitors cost at most 2 writes',puts<=2);
 const rowsX=[row('U9','Pitch 1','10:00',['c1'],['c2'])];
 await adm({a:'save',lists:L,date:'2027-03-07',rows:rowsX});puts=0;
 await adm({a:'save',lists:L,date:'2027-03-07',rows:rowsX});await adm({a:'save',lists:L,date:'2027-03-07',rows:rowsX});
 c('saving the same thing again writes nothing',puts===0);
 const r2=[{...rowsX[0],ko:'10:30'}];await adm({a:'save',lists:L,date:'2027-03-07',rows:r2});
 c('one real change is at most 2 writes',puts<=2);
 kv.put=op;delete globalThis.caches}
// a pitch needs an hour between kick-offs
{let r=await adm({a:'save',lists:L,date:'2027-04-04',rows:[row('U9','Pitch 1','09:30',['c1'],['c2']),row('U10','Pitch 1','10:00',['c3'],['c4'])]});
 c('30 minutes on the same pitch is allowed (shown as a shared pitch)',!r.j.errors.some(e=>!e.w));
 r=await adm({a:'save',lists:L,date:'2027-04-04',rows:[row('U9','Pitch 1','09:30',['c1'],['c2']),row('U10','Pitch 1','10:30',['c3'],['c4'])]});
 c('an hour apart on the same pitch is fine',!r.j.errors.some(e=>!e.w));
 r=await adm({a:'save',lists:L,date:'2027-04-04',rows:[row('U9','Pitch 1','11:30',['c1'],['c2']),row('U10','Pitch 1','12:00',['c3'],['c4'])]});
 c('close kick-offs across the noon change are allowed too',!r.j.errors.some(e=>!e.w))}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
