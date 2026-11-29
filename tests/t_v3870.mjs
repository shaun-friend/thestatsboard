// v3.87.0: Recent changes log (optional D1), safeguarding email on one line, TV subtitle without session wording.
import vm from 'node:vm';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async(k,o)=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=typeof v==='string'?v:v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]},list:async()=>({keys:[]})};
// tiny fake D1: one audit table
let rows=[],id=0,created=0,fail=false;
const db={prepare(sql){let args=[];const st={bind(...a){args=a;return st},async run(){if(fail)throw new Error('down');if(/^CREATE TABLE/.test(sql)){created++;return{}}if(/^INSERT/.test(sql)){rows.push({id:++id,at:args[0],who:args[1],kind:args[2],text:args[3]})}if(/^DELETE/.test(sql)){const m=Math.max(0,...rows.map(r=>r.id))-500;rows=rows.filter(r=>r.id>m)}return{}},async all(){if(fail)throw new Error('down');return{results:rows.slice().sort((a,b)=>b.id-a.id).slice(0,50).map(r=>({at:r.at,who:r.who,kind:r.kind,text:r.text}))}}};return st}};
let clock=Date.UTC(2026,10,29,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(p){}};
const w=(await import(src+'?i=1')).default;
const O='https://thestatsboard.co.uk',U='/pitch-and-changing-room-allocation';
const mk=e=>(p,o)=>w.fetch(new Request(O+p,o),e,ctx);
const envOn={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,DB:db,ENV_LABEL:''},envOff={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};
const on=mk(envOn),off=mk(envOff);
let club='',fix='';
{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})});club=(r.headers.get('Set-Cookie')||'').split(';')[0]}
{const r=await on(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})});fix=(r.headers.get('Set-Cookie')||'').split(';')[0]}
const adm=(q,b,ck)=>q('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck||fix},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
let st=await on('/api/pitch/admin',{headers:{Cookie:fix}}).then(r=>r.json());const L=st.doc.lists,A=n=>L.ages.find(x=>x.n===n).id,P=n=>L.pitches.find(x=>x.n===n).id;
const row=(a,p,ko,h,aw)=>({id:'r'+Math.random().toString(36).slice(2,6),age:A(a),pitch:P(p),ko,home:h,away:aw,opp:{id:'',n:''}});
// endpoint needs sign-in; empty to begin with
c('audit needs sign-in',(await on('/api/pitch/audit')).status===401);
{const j=await on('/api/pitch/audit',{headers:{Cookie:fix}}).then(r=>r.json());c('empty at first',j.ok&&j.on&&j.items.length===0)}
// publish a day, then update, then clear
let r=await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});c('save ok',r.j.ok);
r=await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[row('U9','Pitch 1','10:00',['c1'],['c2']),row('U10','Pitch 2 (Top)','10:30',['c3'],[])]});
r=await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[]});
{const j=await on('/api/pitch/audit',{headers:{Cookie:fix}}).then(r=>r.json());const t=j.items.map(x=>x.text);
 c('three entries newest first',j.items.length===3&&/Cleared/.test(t[0])&&/Updated 2 games for 2026-11-29/.test(t[1])&&/Published 1 game for 2026-11-29/.test(t[2]));
 c('who is the fixtures pin',j.items.every(x=>x.who==='Fixtures PIN'));c('table created once',created===1)}
// saving with no change writes nothing
{const n=rows.length;await adm(on,{a:'save',lists:L,date:'2026-11-29',rows:[]});c('no change, no entry',rows.length===n)}
// picture + club pin identity
{const png=new Uint8Array(200);png.set([0x89,0x50,0x4e,0x47]);const r=await on('/api/pitch/logo',{method:'POST',headers:{Cookie:club},body:png});c('logo upload ok',r.status===200);
 const j=await on('/api/pitch/audit',{headers:{Cookie:club}}).then(r=>r.json());c('logo logged by club pin',j.items[0].text==='Replaced the club logo'&&j.items[0].who==='Club PIN')}
// no PIN or address stored
{const all=JSON.stringify(rows);c('nothing sensitive in log',!/"1"|"2"|@/.test(all.replace(/"who"/g,'')))}
// capped at 500
{for(let i=0;i<520;i++){rows.push({id:++id,at:'x',who:'x',kind:'x',text:'x'})}const png=new Uint8Array(200);png.set([0x89,0x50,0x4e,0x47]);await on('/api/pitch/safe',{method:'POST',headers:{Cookie:club},body:png});c('log capped at 500',rows.length<=501)}
// DB failure never blocks a save
fail=true;{const png=new Uint8Array(200);png.set([0x89,0x50,0x4e,0x47]);const r=await on('/api/pitch/map',{method:'POST',headers:{Cookie:fix},body:png});c('save still works with DB down',r.status===200);
 const j=await on('/api/pitch/audit',{headers:{Cookie:fix}}).then(r=>r.json());c('read error reported',j.ok&&j.on&&j.error===true)}
fail=false;
// no binding: everything works, panel says off
{const j=await off('/api/pitch/audit',{headers:{Cookie:fix}}).then(r=>r.json());c('off without binding',j.ok&&j.on===false&&j.items.length===0)}
{const r=await adm(off,{a:'save',lists:L,date:'2026-12-06',rows:[row('U9','Pitch 1','10:00',['c1'],['c2'])]});c('save works without binding',r.j.ok)}
// settings save logs
{const n=rows.length;const r=await on('/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:club},body:JSON.stringify({})});c('settings save ok',r.status===200);await new Promise(z=>setTimeout(z,20));c('settings save logged',rows[rows.length-1].who==='Admin'&&rows[rows.length-1].text==='Settings saved')}
// admin page has the panel; client scripts parse; no template leftovers
{const t=await (await on('/admin',{headers:{Cookie:club}})).text();c('admin has Audit log section',/<a href="#audit" data-s="audit">Audit log<\/a>/.test(t)&&/id="s-audit"/.test(t)&&/id="aud"/.test(t)&&!/<details id="audd">/.test(t));c('audit not on pitch page',!/Recent changes/.test(t));for(const m of t.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new vm.Script(m[1])}catch(e){c('admin script syntax '+e.message,false)}}}
// phone: email on its own line, one line
{const d=JSON.parse(store['pitch:data']||'{}');}
{const t=await (await on(U+'/phone')).text();c('phone email on own line',/Concerned about something\?<\/div><div style="margin-top:4px"><a href="mailto:/.test(t)&&/white-space:nowrap/.test(t)&&!/word-break:break-all/.test(t.split('Concerned about something')[1]||''));
 c('phone has no session wording in header',!/MORNING SESSION UNTIL/i.test(t))}
// TV: subtitle plain
{const t=await (await on(U)).text();c('tv subtitle plain',/\$\("h2"\)\.textContent="PITCH AND CHANGING ROOM ALLOCATIONS";/.test(t)&&!/MORNING SESSION UNTIL 12:00/.test(t)&&!/AFTERNOON SESSION FROM 12:00/.test(t))}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
