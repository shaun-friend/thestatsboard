// v3.90.0: visitor messages live in D1 (real SQLite here), existing ones are copied across, settings store is the fallback.
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={},meta={},kvWrites=0;const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async(k,o)=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{kvWrites++;store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{kvWrites++;delete store[k]},list:async o=>({keys:Object.keys(store).filter(k=>!o||!o.prefix||k.startsWith(o.prefix)).map(name=>({name,metadata:meta[name]})),list_complete:true})};
let clock=Date.UTC(2026,10,30,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(){}};const w=(await import(src+'?i=1')).default;const db=mkD1();
const env={CLUB_PIN:'1',SETTINGS:kv,DB:db,ENV_LABEL:''},envOff={CLUB_PIN:'1',SETTINGS:kv,ENV_LABEL:''};
const mk=e=>(p,o)=>w.fetch(new Request('https://thestatsboard.co.uk'+p,o),e,ctx);const on=mk(env),off=mk(envOff);
let club='';const login=async()=>{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})});club=(r.headers.get('Set-Cookie')||'').split(';')[0]};await login();
const inbox=(q,p,o)=>q(p||'/api/inbox',{...(o||{}),headers:{'Content-Type':'application/json',Cookie:club,...((o&&o.headers)||{})}});
const act=(q,id,a)=>inbox(q,'/api/inbox',{method:'POST',body:JSON.stringify({id,act:a})}).then(r=>r.json());
const good=(o)=>({reason:'data',text:'Colts shows last weeks game as next',email:'',website:'',t0:Date.now()-6000,from:'/?team=11039&view=fixtures',...(o||{})});
let ipn=0;const send=(q,b,ip)=>q('/api/contact',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':ip||('10.0.0.'+(++ipn))},body:JSON.stringify(b||good())});
// 35 messages already in the settings store (some kept), as on a live site before D1
const old=(i,k)=>{const now=clock-i*60000,id='msg:'+String(9999999999999-now).padStart(13,'0')+'-a'+String(i).padStart(3,'0');const m={id,at:new Date(now).toISOString(),r:i%2?'idea':'data',text:'old message '+i,email:'',dv:'Phone',dc:'Phone',from:'/',s:i<3?'new':'read',k:k?1:0,exp:Math.floor(now/1000)+90*86400};store[id]=JSON.stringify(m);meta[id]={r:m.r,at:m.at,s:m.s,k:m.k,sn:m.text,d:'Phone'};return id};
const oldIds=[];for(let i=0;i<35;i++)oldIds.push(old(i+1,i===34));
// new messages go to D1 only
const kv0=kvWrites;
{const r=await send(on);c('message accepted',r.status===200);c('stored in D1',db.q('select count(*) n from msgs')[0].n>=1&&db.q("select sn from msgs order by at desc limit 1")[0].sn.startsWith('Colts'));
 c('nothing written to the settings store for the message',kvWrites===kv0)}
// first inbox visit copies up to 30 old ones, the next finishes the job
let j=await inbox(on).then(r=>r.json());c('inbox lists',j.ok&&j.items.length>=31);
c('import continues in steps',db.q('select count(*) n from msgs')[0].n<36&&db.q("select count(*) n from meta where k='msgs_imported'")[0].n===0);
j=await inbox(on).then(r=>r.json());c('all 36 present after the second visit',j.items.length===36&&db.q("select count(*) n from meta where k='msgs_imported'")[0].n===1);
c('newest first',j.items[0].sn.startsWith('Colts')&&j.items.every((x,i,a)=>i===0||a[i-1].at>=x.at));
c('new count right',j.news===3);
c('kept message stays kept',j.items.filter(x=>x.k).length===1);
{const kw=kvWrites;await inbox(on);await inbox(on);c('listing makes no settings-store writes',kvWrites===kw)}
// open marks read; actions work
const first=j.items[0].id;
{const m=await inbox(on,'/api/inbox?msg='+encodeURIComponent(first)).then(r=>r.json());c('open returns the full message',m.ok&&/Colts shows/.test(m.m.text));
 j=await inbox(on).then(r=>r.json());c('opening marks it read',j.items.find(x=>x.id===first).s==='read'&&j.news===2)}
{const r=await act(on,first,'done');c('mark done',r.ok&&r.m.s==='done');j=await inbox(on).then(r=>r.json());c('done shows in list',j.items.find(x=>x.id===first).s==='done')}
{const r=await act(on,first,'undone');c('undo done',r.ok&&r.m.s==='read');}
{const r=await act(on,first,'keep');c('keep',r.ok&&r.m.k===1&&db.q('select k,exp from msgs where id=?',first)[0].k===1&&db.q('select exp from msgs where id=?',first)[0].exp===0);}
{const r=await act(on,first,'unkeep');c('unkeep restarts the 90 days',r.ok&&r.m.k===0&&db.q('select exp from msgs where id=?',first)[0].exp>Math.floor(clock/1000)+80*86400)}
{const r=await act(on,oldIds[5],'delete');c('delete removes it from D1 and the settings store',r.ok&&db.q('select count(*) n from msgs where id=?',oldIds[5])[0].n===0&&store[oldIds[5]]===undefined);
 j=await inbox(on).then(r=>r.json());c('deleted message not listed or re-imported',!j.items.some(x=>x.id===oldIds[5])&&j.items.length===35)}
{const r=await inbox(on,'/api/inbox?msg=msg:0000000000000-zzzz').then(r=>r.status);c('missing message is a 404',r===404)}
c('inbox needs the club PIN',(await on('/api/inbox',{redirect:'manual'})).status!==200);
// expiry: a message past its 90 days is not listed, a kept one is
clock+=100*86400e3;await login();
{j=await inbox(on).then(r=>r.json());c('expired messages not listed',j.items.length===1&&j.items[0].k===1)}
// hourly limits still apply
clock=Date.UTC(2026,10,30,12,0,0);await login();
{let n=0;for(let i=0;i<7;i++){const r=await send(on,good(),'7.7.7.7');if(r.status===200)n++}c('per-address limit still applies',n===5)}
// D1 down: message goes to the settings store instead
db.setFail(true);{const r=await send(on,good(),'6.6.6.6');c('message still accepted with D1 down',r.status===200&&Object.keys(store).some(k=>/new message|Colts/.test(store[k])&&k.startsWith('msg:')&&k.includes('9999')&&store[k].includes('Colts')))}db.setFail(false);
// no binding: the old behaviour
{const r=await send(off,good(),'5.5.5.5');c('no binding: accepted',r.status===200);const l=await inbox(off).then(r=>r.json());c('no binding: listed from the settings store',l.ok&&l.items.some(x=>x.sn.startsWith('Colts')))}
{const bad2=await send(off,{...good(),website:'x'});c('honeypot still ignored',bad2.status===200)}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
