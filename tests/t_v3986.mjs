// v3.98.6: DEV probe "Scorers search" card finds endpoints about scorers, tries, points and leaders; nothing else changes.
const w=(await import(process.argv[2])).default;
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:(fail++,console.log('FAIL',n,x||''))};
const urls=[];
const spec={openapi:'3.0.0',info:{title:'RFU API',version:'1.9'},paths:{
 '/stats/topScorers':{get:{summary:'Top try scorers and points scorers for a team',tags:['stats'],parameters:[{name:'teamId',in:'query',required:true},{name:'season',in:'query'}],responses:{'200':{content:{'application/json':{schema:{type:'array',items:{$ref:'#/components/schemas/ScorerRow'}}}}}}}},
 '/fixtures-and-results/seasons':{get:{summary:'Seasons',responses:{}}},
 '/clubs/{id}':{get:{summary:'Club',responses:{}}}},
 components:{schemas:{ScorerRow:{properties:{playerName:{},tries:{},points:{},rank:{}}},Club:{properties:{name:{}}}}}};
let specStatus=200;
globalThis.fetch=async u=>{u=String(u);urls.push(u);
 if(/api\.england-rfu\.com\/openapi\.json/.test(u))return {ok:specStatus===200,status:specStatus,headers:new Map(),text:async()=>JSON.stringify(spec)};
 return {ok:true,status:200,headers:new Map(),text:async()=>'[]'}};
const ctx={waitUntil(){}};const env={CLUB_PIN:'1',ENV_LABEL:'DEV',DEV_PIN:'1234'};const D='https://dev.thestatsboard.co.uk';let ck=null;
const get=async p=>{if(!ck){const r=await w.fetch(new Request(D+'/unlock',{method:'POST',body:new URLSearchParams({pin:'1234',next:'/'})}),env,ctx);ck=(r.headers.get('set-cookie')||'').split(';')[0]}return w.fetch(new Request(D+p,{headers:{cookie:ck}}),env,ctx)};
let r=await get('/api/probe?ep=specscorers');const j=(await r.json()).json||{};
ok('runs with no inputs',r.status===200&&!j.skipped);
ok('finds the scorers endpoint',j.matchingEndpoints===1&&j.endpoints&&j.endpoints[0].path==='/stats/topScorers');
ok('lists its inputs and fields',j.endpoints[0].params.join(',').includes('teamId required')&&j.endpoints[0].returns.includes('tries')&&j.endpoints[0].returns.includes('points'));
ok('leaves out unrelated endpoints',!JSON.stringify(j.endpoints).includes('/clubs/'));
ok('lists the scorer schema',j.schemas&&j.schemas.some(x=>x.name==='ScorerRow'));
ok('two outside calls at most',urls.length<=2,urls.length);
specStatus=403;r=await get('/api/probe?ep=specscorers');const m=(await r.json()).json||{};
ok('description refused: says so',/403/.test(m.specError||''));
console.log(pass+' ok, '+fail+' failed');process.exit(fail?1:0);
