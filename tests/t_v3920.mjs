// v3.92.0: sponsors, season links, called-off games, the scores marker, paired screens and pairing codes live in D1 (real SQLite here); existing data is copied across; the settings store is the fallback.
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={},kvWrites=0;const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:null}),put:async(k,v)=>{kvWrites++;store[k]=v},delete:async k=>{kvWrites++;delete store[k]},list:async()=>({keys:[],list_complete:true})};
globalThis.fetch=async()=>({ok:false,status:404,json:async()=>({}),text:async()=>''});
const ctx={waitUntil(){}};const w=(await import(src+'?i=1')).default;const db=mkD1();
const env={CLUB_PIN:'1234',SETTINGS:kv,DB:db,ENV_LABEL:'',USAGE:{writeDataPoint(){}}},envOff={CLUB_PIN:'1234',SETTINGS:kv,ENV_LABEL:'',USAGE:{writeDataPoint(){}}};
const mk=e=>(p,o)=>w.fetch(new Request('https://thestatsboard.co.uk'+p,o),e,ctx);const on=mk(env),off=mk(envOff);
// before D1: sponsors, a called-off mark, the screens list and the scores marker are in the settings store
store['sponsors']=JSON.stringify({v:1,items:[{id:'aaaaaaaa',name:'Dart Motors'},{id:'bbbbbbbb',name:'Brook Dental'}],savedAt:'2026-10-01T00:00:00.000Z'});
store['screens']=JSON.stringify({'0123456789ab':{n:'Bar',l:'Rotating screen',at:1,k:0}});
store['scores-refresh']=JSON.stringify({t:1700000000000});
let ck='';{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234',next:'/'})});ck=(r.headers.get('set-cookie')||'').split(';')[0]}
const sp=(b)=>on('/api/sponsors',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
// sponsors: the list copies across on first read, then edits make no settings-store writes
let r=await on('/api/sponsors',{headers:{Cookie:ck}}).then(r=>r.json());
c('old sponsors still listed',r.ok&&r.items.length===2&&r.items.some(x=>x.name==='Dart Motors'));
c('sponsors copied into D1',db.q("select count(*) n from docs where k='sponsors'")[0].n===1);
const kw=kvWrites;
r=await sp({act:'add',name:'Kestrel Electrical'});c('add works',r.j.ok&&r.j.items.length===3);
r=await sp({act:'rename',id:'aaaaaaaa',name:'Dart Motors Ltd'});c('rename works',r.j.ok);
r=await sp({act:'remove',id:'bbbbbbbb'});c('remove works',r.j.ok&&r.j.items.length===2);
c('no settings-store writes for sponsors',kvWrites===kw);
{const row=JSON.parse(db.q("select v from docs where k='sponsors'")[0].v);c('D1 holds the new list',row.items.length===2&&row.items.some(x=>x.name==='Kestrel Electrical'))}
{const l=await on('/api/sponsors',{headers:{Cookie:ck}}).then(r=>r.json());c('list reads back from D1',l.items.length===2)}
// scores marker: read from the old key once, then refreshed into D1
r=await on('/api/scores-refresh',{method:'POST',headers:{Cookie:ck}}).then(r=>r.json());c('scores refresh saves',r.ok&&r.t>Date.now()-5000);
c('scores marker in D1 not the settings store',db.q("select count(*) n from docs where k='scores-refresh'")[0].n===1&&JSON.parse(store['scores-refresh']).t===1700000000000);
// pairing: code, send, collect (single use), registry in D1
const post=(b)=>on('/api/pair-send',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify(b)});
const code='482719';
{const kw2=kvWrites;const rr=await post({code,kind:'rotator',name:'Bar 2'});const j=await rr.json();c('pair send ok',rr.status===200&&j.ok);
 c('pairing code stored in D1 with an expiry',db.q('select exp from pairs where code=?',code).length===1&&db.q('select exp from pairs where code=?',code)[0].exp>Date.now()&&db.q('select exp from pairs where code=?',code)[0].exp<=Date.now()+301000);
 c('paired screens list in D1 and includes the old screen',(()=>{const v=JSON.parse(db.q("select v from docs where k='screens'")[0].v);return Object.keys(v).length===2&&!!v['0123456789ab']})());
 c('nothing written to the settings store by pairing',kvWrites===kw2);
 const rc=await on('/api/pair?c='+code+'&check=1').then(r=>r.json());c('check says waiting and keeps the code',rc.waiting===true&&db.q('select count(*) n from pairs')[0].n===1);
 const r1=await on('/api/pair?c='+code).then(r=>r.json());c('screen collects the link',r1.ok&&/\/tv\?screen=/.test(r1.t));
 const r2=await on('/api/pair?c='+code).then(r=>r.json());c('code works only once',r2.ok===false&&db.q('select count(*) n from pairs')[0].n===0);
 const r3=await on('/api/pair?c=999999').then(r=>r.json());c('unknown code is not ok',r3.ok===false)}
// kicked screens are seen
{const reg=JSON.parse(db.q("select v from docs where k='screens'")[0].v),id=Object.keys(reg).find(k=>k!=='0123456789ab');
 const kk=await on('/api/screens',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify({action:'kick',id})});c('kick works',kk.status===200);
 const reg2=JSON.parse(db.q("select v from docs where k='screens'")[0].v);c('kick saved in D1',reg2[id]&&reg2[id].k>0)}
// expired code is ignored
db.raw.prepare("insert into pairs (code,v,exp) values ('111111','{\"t\":\"/x\",\"l\":\"Rotating screen\"}',1)").run();
{const e=await on('/api/pair?c=111111').then(r=>r.json());c('expired code ignored',e.ok===false)}
// D1 down: pairing and sponsors still work via the settings store
db.setFail(true);
{const rr=await post({code:'222333',kind:'rotator',name:'Bar 3'});c('pairing works with D1 down',rr.status===200&&!!store['pair:222333']);
 const sr=await sp({act:'add',name:'Fallback Co'});c('sponsor save works with D1 down',sr.j.ok&&/Fallback Co/.test(store['sponsors']||''))}
db.setFail(false);
// no binding at all: the old behaviour
{const rr=await off('/api/pair-send',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify({code:'444555',kind:'rotator',name:'Bar 4'})});c('no binding: pairing writes the settings store',rr.status===200&&!!store['pair:444555']);
 const l=await off('/api/sponsors',{headers:{Cookie:ck}}).then(r=>r.json());c('no binding: sponsors from the settings store',l.ok&&l.items.length>=1)}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
