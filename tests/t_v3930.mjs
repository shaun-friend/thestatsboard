// v3.93.0: changes saved to the settings store while D1 was unavailable are copied back into D1 when it recovers; the audit filters do not light the Save bar.
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]},list:async()=>({keys:[],list_complete:true})};
let clock=Date.UTC(2026,10,30,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(){}};const w=(await import(src+'?i=1')).default;const db=mkD1();
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,DB:db,ENV_LABEL:''};
const on=(p,o)=>w.fetch(new Request('https://thestatsboard.co.uk'+p,o),env,ctx);const U='/pitch-and-changing-room-allocation';
let club='',fix='';
{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})});club=(r.headers.get('Set-Cookie')||'').split(';')[0]}
{const r=await on(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})});fix=(r.headers.get('Set-Cookie')||'').split(';')[0]}
const adm=b=>on('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:fix},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
let st=await on('/api/pitch/admin',{headers:{Cookie:fix}}).then(r=>r.json());const L=st.doc.lists,A=n=>L.ages.find(x=>x.n===n).id,P=n=>L.pitches.find(x=>x.n===n).id;
const row=(a,p,ko,h,aw)=>({id:'r'+Math.random().toString(36).slice(2,6),age:A(a),pitch:P(p),ko,home:h,away:aw,opp:{id:'',n:''}});
// a normal day first, in D1
await adm({a:'save',lists:L,date:'2026-11-22',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});
c('normal save is in D1',db.q('select count(*) n from pt_hist')[0].n===1);
c('no pending note when D1 is healthy',store['d1-pending']===undefined);
// D1 goes down: a sponsor, a published day and a visitor message are saved to the settings store
db.setFail(true);
const sp=b=>on('/api/sponsors',{method:'POST',headers:{'Content-Type':'application/json',Cookie:club},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
let r=await sp({act:'add',name:'Outage Motors'});c('sponsor saved during outage',r.j.ok);
r=await adm({a:'save',lists:L,date:'2026-11-29',rows:[row('U10','Pitch 2 (Top)','10:30',['c3'],[])]});c('day published during outage',r.j.ok);
{const rr=await on('/api/contact',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':'3.3.3.3'},body:JSON.stringify({reason:'data',text:'Written during the outage',email:'',website:'',t0:Date.now()-6000,from:'/'})});c('message accepted during outage',rr.status===200)}
{const pend=JSON.parse(store['d1-pending']||'{}');c('a note records what went to the settings store',pend.docs&&pend.docs.includes('sponsors')&&pend.hist===true&&pend.msgs&&pend.msgs.length===1)}
c('D1 knows nothing of those yet',db.q("select count(*) n from docs where k='sponsors'")[0].n===0&&db.q("select count(*) n from pt_hist where day='2026-11-29'")[0].n===0);
// D1 comes back: the next request copies everything across
db.setFail(false);clock+=40000;
await on('/api/pitch/admin',{headers:{Cookie:fix}});await new Promise(z=>setTimeout(z,30));
c('sponsor copied back',db.q("select v from docs where k='sponsors'").length===1&&/Outage Motors/.test(db.q("select v from docs where k='sponsors'")[0].v));
c('published day copied back',db.q("select count(*) n from pt_hist where day='2026-11-29'")[0].n===1&&db.q("select count(*) n from pt_hist where day='2026-11-22'")[0].n===1);
c('message copied back and removed from the settings store',db.q("select count(*) n from msgs where sn like 'Written during the outage%'")[0].n===1&&!Object.keys(store).some(k=>k.startsWith('msg:')));
c('the note is cleared',store['d1-pending']===undefined);
{const j=await on('/api/pitch/admin',{headers:{Cookie:fix}}).then(r=>r.json());c('admin now sees both days',j.days&&j.days.length===2)}
{const l=await on('/api/sponsors',{headers:{Cookie:club}}).then(r=>r.json());c('sponsor list includes the outage change',l.items.some(x=>x.name==='Outage Motors'))}
// a failed copy-back keeps the note and tries again
db.setFail(true);await sp({act:'add',name:'Second Outage Co'});clock+=40000;await on('/api/pitch/admin',{headers:{Cookie:fix}});await new Promise(z=>setTimeout(z,20));
c('note kept while D1 is still down',!!store['d1-pending']);
db.setFail(false);clock+=40000;await on('/api/pitch/admin',{headers:{Cookie:fix}});await new Promise(z=>setTimeout(z,30));
c('copied back on the next recovery',!store['d1-pending']&&/Second Outage Co/.test(db.q("select v from docs where k='sponsors'")[0].v));
// a newer D1 day is not overwritten by an older settings-store copy
store['pitch:hist']=JSON.stringify({'2026-11-22':{at:'2020-01-01T00:00:00.000Z',rows:[],rep:[]}});store['d1-pending']=JSON.stringify({hist:true});clock+=400000;
await on('/api/pitch/admin',{headers:{Cookie:fix}});await new Promise(z=>setTimeout(z,30));
c('older copy does not replace newer D1 data',db.q("select rows from pt_hist where day='2026-11-22'")[0].rows!=='[]');
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
