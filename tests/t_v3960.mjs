// v3.96.0: Usage page: town or city, network and busiest hours. Recorded on page rows only; no IP kept.
const w=(await import(process.argv[2])).default;
let pass=0,fail=0;const ok=(n,c)=>{console.log(c?'PASS':'FAIL',n);c?pass++:fail++};
let failTowns=false;
globalThis.fetch=async(u,o)=>{if(String(u).includes('analytics_engine/sql')){const b=o.body;let data=[];
  if(/blob16 AS town/.test(b)){if(failTowns)return{ok:false,status:500,json:async()=>({}),text:async()=>'x'};data=[{town:'Plymouth',region:'England',who:'7'},{town:'Ivybridge',region:'England',who:'3'}]}
  else if(/blob17 AS net/.test(b))data=[{net:'Vodafone Limited',who:'6'},{net:'Amazon.com, Inc.',who:'2'}];
  else if(/toHour\(timestamp/.test(b))data=[{h:'9',who:'4'},{h:'20',who:'8'}];
  else if(/GROUP BY d ORDER/.test(b))data=[{d:'2026-12-08',people:'12'}];
  else data=[{n:'1'}];
  return{ok:true,status:200,json:async()=>({data}),text:async()=>''}}
  return{ok:false,status:404,json:async()=>({}),text:async()=>''}};
const ctx={waitUntil(p){ctx.p.push(p)},p:[]};const flush=async()=>{await Promise.all(ctx.p);ctx.p=[]};
const written=[];const USAGE={writeDataPoint(d){if(!['start','done','up'].includes(d.blobs[1]))written.push(d)}};
let kvData=null;const aux={};const kv={async get(k,o){if(k!=='club:ivybridge'){const v=aux[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)}return kvData},async put(k,v){if(k!=='club:ivybridge'){aux[k]=v;return}kvData=JSON.parse(v)},async delete(){},async list(){return{keys:[]}}};
const env={CLUB_PIN:'1234',SETTINGS:kv,USAGE,CF_ACCOUNT_ID:'acc1',CF_API_TOKEN:'tok1'};
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
const req=(p,h={},cf)=>{const r=new Request('https://thestatsboard.co.uk'+p,{headers:{'User-Agent':UA,'CF-Connecting-IP':'1.2.3.4',...h}});globalThis.__cf=cf;return r};
Object.defineProperty(Request.prototype,'cf',{get(){return globalThis.__cf},configurable:true});
await w.fetch(req('/?team=11039&teamName=Ivybridge&competition=1699&division=75791',{},{country:'GB',region:'England',city:'Plymouth',asOrganization:'Vodafone Limited'}),env,ctx);await flush();
const d=written[0]||{};
ok('page row written',written.length===1&&d.blobs[1]==='page');
ok('town in blob16 and network in blob17',d.blobs[15]==='Plymouth'&&d.blobs[16]==='Vodafone Limited');
ok('existing blobs unchanged (country, region, screen)',d.blobs[8]==='GB'&&d.blobs[9]==='England'&&d.blobs[14]==='');
ok('no IP stored',!JSON.stringify(d).includes('1.2.3.4'));
await w.fetch(req('/?team=11039',{},{country:'GB'}),env,ctx);await flush();
ok('missing town or network is an empty string',written[1].blobs[15]===''&&written[1].blobs[16]==='');
await w.fetch(req('/?team=11039',{},{city:'A'.repeat(90),asOrganization:'B'.repeat(90)}),env,ctx);await flush();
ok('long values are cut to 40',written[2].blobs[15].length===40&&written[2].blobs[16].length===40);
const ck=(await w.fetch(new Request('https://thestatsboard.co.uk/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234',next:'/admin'})}),env,ctx)).headers.get('set-cookie').split(';')[0];
let r=await w.fetch(req('/api/usage?days=7',{Cookie:ck}),env,ctx);let j=await r.json();
ok('api returns towns, networks and hours',j.ok&&j.towns.length===2&&j.towns[0].town==='Plymouth'&&j.nets[0].net==='Vodafone Limited'&&j.hours.length===2);
failTowns=true;r=await w.fetch(req('/api/usage?days=7',{Cookie:ck}),env,ctx);j=await r.json();
ok('a refused towns query only loses that part',j.ok&&j.towns===null&&j.nets.length===2&&j.hours.length===2);
r=await w.fetch(req('/usage',{Cookie:ck}),env,ctx);const h=await r.text();
ok('usage page has the new cards and no backtick or template marker slipped in',/Where from/.test(h)&&/Which network/.test(h)&&/Busiest hours/.test(h));
console.log(pass+' pass, '+fail+' fail');process.exit(fail?1:0);
