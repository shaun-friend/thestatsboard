// v3.88.1: pitch usage counts, feed log, PIN lockouts and message limits run on D1 (real SQLite here), with the settings store as the fallback.
import fs from 'node:fs';
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
// a copy with a few internals exposed for direct calls
const ex=src.replace(/\.mjs$/,'_f.mjs');fs.copyFileSync(src,ex);fs.appendFileSync(ex,'\nexport const __f = { feedLogAdd, setEnv(e){SITE_ENV=e}, setCtx(x){SITE_CTX=x} };\n');
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async(k,o)=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]},list:async o=>({keys:Object.keys(store).filter(k=>!o||!o.prefix||k.startsWith(o.prefix)).map(name=>({name,metadata:meta[name]})),list_complete:true})};
let clock=Date.UTC(2026,10,29,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(){}};
const mod=await import(ex+'?i=1');const w=mod.default,F=mod.__f;
const db=mkD1();
const O='https://thestatsboard.co.uk',U='/pitch-and-changing-room-allocation';
const envOn={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,DB:db,ENV_LABEL:'',PIN_DELAY_MS:'0'},envOff={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:'',PIN_DELAY_MS:'0'};
const mk=e=>(p,o)=>w.fetch(new Request(O+p,o),e,ctx);const on=mk(envOn),off=mk(envOff);
store['pitch:use']=JSON.stringify({'2026-11-22':{pub:6,ph:40,qr:12,tv:9}});
const UA={'User-Agent':'Mozilla/5.0 (iPhone)'};
let club='',fix='';
{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})});club=(r.headers.get('Set-Cookie')||'').split(';')[0]}
{const r=await on(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})});fix=(r.headers.get('Set-Cookie')||'').split(';')[0]}
const usage=async(q,ck)=>(await q('/api/pitch/usage',{headers:{Cookie:ck||fix}}).then(r=>r.json()));
const day=j=>j.days.find(d=>d.date==='2026-11-29')||{pub:0,ph:0,qr:0,tv:0};

// ===== 1. pitch usage =====
// existing counts in the settings store come across on first use
{const j=await usage(on);const d=j.days.find(x=>x.date==='2026-11-22');c('old counts imported',d&&d.pub===6&&d.ph===40&&d.qr===12&&d.tv===9)}
const kvBefore=store['pitch:use'];
for(let i=0;i<3;i++)await on(U+'/phone',{headers:UA});
await on(U+'/phone?s=qr',{headers:UA});await on(U,{headers:UA});await on(U,{headers:UA});
await on(U+'/phone',{headers:{'User-Agent':'Googlebot'}});await on(U+'/phone?preview=1',{headers:UA});
{const d=day(await usage(on));c('visits counted in D1',d.ph===4&&d.qr===1&&d.tv===2)}
c('settings store untouched by visits',store['pitch:use']===kvBefore);
c('rows are in D1',db.q("select count(*) n from pt_use where day='2026-11-29'")[0].n===3);
// publishing records the game count; same count again is not another write
const adm=(q,b,ck)=>q('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck||fix},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
let st=await on('/api/pitch/admin',{headers:{Cookie:fix}}).then(r=>r.json());const L=st.doc.lists,A=n=>L.ages.find(x=>x.n===n).id,P=n=>L.pitches.find(x=>x.n===n).id;
const row=(a,p,ko,h,aw)=>({id:'r'+Math.random().toString(36).slice(2,6),age:A(a),pitch:P(p),ko,home:h,away:aw,opp:{id:'',n:''}});
await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Top)','10:30',['c3'],[])]});
c('published count stored',day(await usage(on)).pub===2);
{const w0=db.writes;await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Top)','10:30',['c3'],[])]});c('unchanged save writes no usage row',db.q("select n from pt_use where day='2026-11-29' and k='pub'")[0].n===2)}
// deleting a day clears its published count only
await adm(on,{a:'delday',date:'2026-11-29'});
{const d=day(await usage(on));c('delete day clears pub, keeps visits',d.pub===0&&d.ph===4)}
// 90-day tidy-up on publish
db.raw.prepare("insert into pt_use (day,k,n) values ('2026-01-01','ph',5)").run();
await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
c('old days pruned',db.q("select count(*) n from pt_use where day='2026-01-01'")[0].n===0);
// D1 down: counts fall back to the settings store and nothing breaks
db.setFail(true);{const r=await on(U+'/phone',{headers:UA});c('page still loads with D1 down',r.status===200);}
db.setFail(false);
c('fallback wrote the settings store',/"ph"/.test(store['pitch:use']||'')&&store['pitch:use']!==kvBefore);
// no binding at all: old behaviour
store['pitch:use']=JSON.stringify({});
await off(U+'/phone',{headers:UA});await off(U+'/phone',{headers:UA});
c('no binding: settings store counts',JSON.parse(store['pitch:use'])['2026-11-29'].ph===2);
{const j=await usage(off);c('no binding: usage readable',day(j).ph===2)}

// ===== 2. feed log =====
F.setEnv(envOn);F.setCtx(null);
await F.feedLogAdd('held','Colts','Game missing');await F.feedLogAdd('held','Colts','Game missing');
c('same entry within 10 minutes not repeated',db.q('select count(*) n from feedlog')[0].n===1);
clock+=11*60e3;await F.feedLogAdd('held','Colts','Game missing');c('same entry after 10 minutes logged again',db.q('select count(*) n from feedlog')[0].n===2);
for(let i=0;i<100;i++){await F.feedLogAdd('partial','T'+i,'d'+i)}
c('feed log capped at 80',db.q('select count(*) n from feedlog')[0].n===80);
c('feed log kept off the settings store',store.feedlog===undefined);
{const t=await (await on('/feedlog',{headers:{Cookie:club}})).text();c('feed log page shows D1 entries',/T99/.test(t)&&/T50/.test(t)&&!/T10\b/.test(t.replace(/T100/g,'')))}
F.setEnv(envOn);F.setCtx(null);db.setFail(true);await F.feedLogAdd('held','Fallback','kv path');db.setFail(false);
c('D1 down: feed log falls back to the settings store',Array.isArray(JSON.parse(store.feedlog||'[]'))&&/Fallback/.test(store.feedlog||''));
F.setEnv(envOff);F.setCtx(null);delete store.feedlog;await F.feedLogAdd('held','Plain','no binding');
c('no binding: feed log in settings store',/Plain/.test(store.feedlog||''));

// ===== 3. PIN lockouts =====
const badPin=(q,ip)=>q('/club-unlock',{method:'POST',headers:{'CF-Connecting-IP':ip},body:new URLSearchParams({pin:'9'})});
for(let i=0;i<4;i++)await badPin(on,'9.9.9.9');
c('attempts counted in D1',db.q('select n from locks')[0]&&db.q('select n from locks')[0].n===4);
c('no lock keys in settings store',!Object.keys(store).some(k=>k.startsWith('lock:')));
{const r=await badPin(on,'9.9.9.9');await badPin(on,'9.9.9.9');const r2=await badPin(on,'9.9.9.9');const t=await r2.text();c('locked after the limit',r2.status!==303&&/wait/i.test(t)||r2.status===429)}
{const row=db.q('select u,s from locks')[0];c('lock row has a pause set',row&&row.u>clock&&row.s===1)}
// a right PIN from another address is unaffected, and clears its own counter
{const r=await on('/club-unlock',{method:'POST',headers:{'CF-Connecting-IP':'8.8.8.8'},body:new URLSearchParams({pin:'1'})});c('other address can sign in',r.status===303)}
{await badPin(on,'7.7.7.7');const n1=db.q('select count(*) n from locks')[0].n;await on('/club-unlock',{method:'POST',headers:{'CF-Connecting-IP':'7.7.7.7'},body:new URLSearchParams({pin:'1'})});c('right PIN clears the counter',db.q('select count(*) n from locks')[0].n===n1-1)}
// expired lock rows are ignored
clock+=2*86400e3;
{const r=await on('/club-unlock',{method:'POST',headers:{'CF-Connecting-IP':'9.9.9.9'},body:new URLSearchParams({pin:'1'})});c('expired lock row ignored',r.status===303)}
// lockout still works without a binding
for(let i=0;i<5;i++)await badPin(off,'6.6.6.6');
c('no binding: lock keys in settings store',Object.keys(store).some(k=>k.startsWith('lock:')));

// ===== 4. message limits =====
const good=(o)=>({reason:'data',text:'Colts shows last weeks game as next',email:'',website:'',t0:Date.now()-6000,from:'/?team=11039&view=fixtures',...(o||{})});
const send=(q,ip,b)=>q('/api/contact',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(b||good())});
let sent=0;for(let i=0;i<5;i++){const r=await send(on,'5.5.5.5');if(r.status===200)sent++}
c('five messages accepted',sent===5);
c('counters in D1, not the settings store',db.q('select count(*) n from rate')[0].n===2&&!Object.keys(store).some(k=>k.startsWith('mrl:')));
{const r=await send(on,'5.5.5.5');c('sixth from the same address refused',r.status===429)}
{let ok2=0;for(let i=0;i<5;i++){const r=await send(on,'4.4.4.'+i);if(r.status===200)ok2++}c('overall limit holds',ok2===5)}
{const r=await send(on,'3.3.3.3');c('overall hourly limit refuses',r.status===429)}
clock+=3*3600e3;{const r=await send(on,'3.3.3.3');c('limit resets after the hour',r.status===200)}
// a counter that cannot be saved never loses a stored message
{const before=Object.keys(store).filter(k=>k.startsWith('msg:')).length;db.raw.exec('drop table rate');const r=await send(on,'2.2.2.2');c('message stored even if counter fails',r.status===200&&Object.keys(store).filter(k=>k.startsWith('msg:')).length===before+1)}
// no binding: old counters
{const r=await send(off,'1.1.1.1');c('no binding: message accepted',r.status===200);c('no binding: counter in settings store',Object.keys(store).some(k=>k.startsWith('mrl:')))}
fs.unlinkSync(ex);
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
