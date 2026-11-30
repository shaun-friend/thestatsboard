// v3.91.0: the pitch draft and the season history live in D1 (real SQLite here); existing data is copied across; the settings store is the fallback.
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={},meta={},kvWrites=0;const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async(k,o)=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{kvWrites++;store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{kvWrites++;delete store[k]},list:async()=>({keys:[],list_complete:true})};
let clock=Date.UTC(2026,10,30,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(){}};const w=(await import(src+'?i=1')).default;const db=mkD1();
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,DB:db,ENV_LABEL:''},envOff={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};
const U='/pitch-and-changing-room-allocation';
const mk=e=>(p,o)=>w.fetch(new Request('https://thestatsboard.co.uk'+p,o),e,ctx);const on=mk(env),off=mk(envOff);
// a live site before D1: draft and two published days in the settings store
const lists={ages:[{id:'a1',n:'U9'},{id:'a2',n:'U10'}],pitches:[{id:'p1',n:'Pitch 1'},{id:'p2',n:'Pitch 2 (Top)'}],rooms:[{id:'c1',n:'Changing room 1'},{id:'c2',n:'Changing room 2'},{id:'c3',n:'Changing room 3'}],kos:['10:00','10:30','12:30']};
const rep=(a,p)=>[{age:a,pitch:p,home:['Changing room 1'],away:['Changing room 2'],ko:'10:00',opp:'',oppId:''}];
const rowsOf=(a,p)=>[{id:'r1',age:a,pitch:p,ko:'10:00',home:['c1'],away:['c2'],opp:{id:'',n:''}}];
store['pitch:hist']=JSON.stringify({'2026-11-15':{at:'2026-11-15T08:00:00.000Z',rows:rowsOf('a1','p1'),rep:rep('U9','Pitch 1')},'2026-11-22':{at:'2026-11-22T08:00:00.000Z',rows:rowsOf('a2','p2'),rep:rep('U10','Pitch 2 (Top)')}});
let club='',fix='';
{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})});club=(r.headers.get('Set-Cookie')||'').split(';')[0]}
{const r=await on(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})});fix=(r.headers.get('Set-Cookie')||'').split(';')[0]}
const adm=(q,b)=>q('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:fix},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
// the first read copies the history across
let st=await on('/api/pitch/admin',{headers:{Cookie:fix}}).then(r=>r.json());
c('draft readable',st.ok&&st.doc.lists.ages.length>=2);
c('history copied into D1',db.q('select count(*) n from pt_hist')[0].n===2);
c('season list shows both old days',st.days&&st.days.length===2);
{const csv=await (await on('/api/pitch/season',{headers:{Cookie:fix}})).text();c('season CSV has the old days',/2026-11-15/.test(csv)&&/2026-11-22/.test(csv))}
const L=st.doc.lists,A=n=>L.ages.find(x=>x.n===n).id,P=n=>L.pitches.find(x=>x.n===n).id;
const row=(a,p,ko,h,aw)=>({id:'r'+Math.random().toString(36).slice(2,6),age:A(a),pitch:P(p),ko,home:h,away:aw,opp:{id:'',n:''}});
// nothing goes to the settings store from here on
const kw=kvWrites;
// triggers to count row writes on the history table
db.raw.exec("create table hlog (op text, day text); create trigger hi after insert on pt_hist begin insert into hlog values ('i',new.day); end; create trigger hu after update on pt_hist begin insert into hlog values ('u',new.day); end; create trigger hd after delete on pt_hist begin insert into hlog values ('d',old.day); end;");
let r=await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
c('publish ok',r.j.ok&&r.j.pub&&r.j.pub.n===1);
c('exactly one history row written',db.q('select * from hlog').length===1&&db.q('select * from hlog')[0].day==='2026-11-29');
c('draft is in D1',db.q("select count(*) n from docs where k='pitch:data'")[0].n===1);
// editing the draft without publishing only touches the draft; an unchanged save writes nothing
{const w0=db.writes;await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});}
db.raw.exec('delete from hlog');
r=await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Top)','10:30',['c3'],[])]});
c('update touches only that day',db.q('select * from hlog').length===1&&db.q('select * from hlog')[0].op==='u');
{const before=db.writes;r=await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:r.j.doc.rows});c('unchanged save writes no history',db.q('select * from hlog').length===1)}
// public view reads today's day
clock=Date.UTC(2026,10,29,9,0,0);
{const j=await on('/api/pitch').then(r=>r.json());c('public view shows the published day',j.date==='2026-11-29'&&j.rows.length===2)}
// delete a day removes its row only
db.raw.exec('delete from hlog');
r=await adm(on,{a:'delday',date:'2026-11-22'});c('delete day',r.j.ok&&db.q("select count(*) n from pt_hist where day='2026-11-22'")[0].n===0&&db.q('select count(*) n from pt_hist')[0].n===2&&db.q('select * from hlog').length===1);
// copy last week, load, move day
r=await adm(on,{a:'copy'});c('copy last week',r.j.ok&&r.j.doc.date==='2026-12-06');
r=await adm(on,{a:'movday',from:'2026-11-29',to:'2026-11-30'});c('move day changes the rows',r.j.ok&&db.q("select count(*) n from pt_hist where day='2026-11-30'")[0].n===1&&db.q("select count(*) n from pt_hist where day='2026-11-29'")[0].n===0);
c('no settings-store writes during all of that',kvWrites===kw);
// 150-day cap
for(let i=0;i<149;i++){const d=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);db.raw.prepare("insert or ignore into pt_hist (day,at,rows,rep) values (?,?,?,?)").run(d,'x','[]','[]')}
r=await adm(on,{a:'save',lists:L,date:'2026-12-20',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
{const n=db.q('select count(*) n from pt_hist')[0].n;c('history capped at 150 days',n===150&&db.q("select count(*) n from pt_hist where day='2026-12-20'")[0].n===1)}
// D1 down: still works, via the settings store
db.setFail(true);
{const r2=await on(U+'/phone',{headers:{'User-Agent':'Mozilla/5.0'}});c('phone page loads with D1 down',r2.status===200)}
{const r3=await adm(on,{a:'save',lists:L,date:'2026-12-21',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});c('publish still works with D1 down',r3.j.ok&&/2026-12-21/.test(store['pitch:hist']||''))}
db.setFail(false);
// no binding: the old behaviour
{const r4=await adm(off,{a:'save',lists:L,date:'2026-12-27',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});c('no binding: publish works',r4.j.ok&&/2026-12-27/.test(store['pitch:hist']||''))}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
