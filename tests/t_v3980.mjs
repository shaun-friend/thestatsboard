// v3.98.0: Admin, Pitch allocation, clear old usage counts.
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
{const r=await rq(U+'/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})});fix=(r.headers.get('Set-Cookie')||'').split(';')[0]}
const post=(b,ck)=>rq('/api/pitch/usage',{method:'POST',headers:{'Content-Type':'application/json',...(ck===null?{}:{Cookie:ck||fix})},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json().catch(()=>({}))}));
const get=()=>rq('/api/pitch/usage',{headers:{Cookie:fix}}).then(r=>r.json());
store['pitch:use']=JSON.stringify({'2026-11-20':{ph:4,tv:2,pub:3},'2026-11-25':{ph:1},'2026-11-29':{ph:7,qr:1}});
c('needs sign-in',(await post({a:'clear',before:'2026-11-29'},null)).s===401);
c('needs a date',(await post({a:'clear'})).s===400&&(await post({a:'clear',before:'nonsense'})).s===400);
c('a future date is refused',(await post({a:'clear',before:'2026-12-31'})).s===400);
c('nothing was removed so far',(await get()).days.length===3);
{const r=await post({a:'clear',before:'2026-11-29'});c('clears the days before the date',r.s===200&&r.j.ok&&r.j.cleared===2)}
{const u=await get();c('only that day and later remain',u.days.length===1&&u.days[0].date==='2026-11-29'&&u.days[0].ph===7&&u.days[0].qr===1)}
{const r=await post({a:'clear',before:'2026-11-29'});c('clearing again is harmless',r.s===200&&r.j.cleared===0)}
{const t=await (await rq('/admin',{headers:{Cookie:club}})).text();c('Admin has the Clear old counts box',/Clear old counts/.test(t)&&/id="pcd"/.test(t)&&/season record are not touched/.test(t))}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
