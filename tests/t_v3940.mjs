// v3.94.0: the Audit log also records sponsor, player, screen, called-off game and site changes (and none of them record a name of a PIN).
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
let store={};const kv={get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:null}),put:async(k,v)=>{store[k]=v},delete:async k=>{delete store[k]},list:async()=>({keys:[],list_complete:true})};
let clock=Date.UTC(2026,10,30,9,0,0);const RD=Date;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(clock)}static now(){return clock}};
globalThis.fetch=async()=>({ok:false,status:404,json:async()=>({}),text:async()=>''});
const ctx={waitUntil(){}};const w=(await import(src+'?i=1')).default;const db=mkD1();
const env={CLUB_PIN:'1234',SETTINGS:kv,DB:db,ENV_LABEL:'',USAGE:{writeDataPoint(){}}};
const on=(p,o)=>w.fetch(new Request('https://thestatsboard.co.uk'+p,o),env,ctx);
let ck='';{const r=await on('/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234',next:'/'})});ck=(r.headers.get('set-cookie')||'').split(';')[0]}
const post=(path,b)=>on(path,{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify(b)}).then(async r=>({s:r.status,j:await r.json()}));
const log=async q=>on('/api/pitch/audit'+(q||''),{headers:{Cookie:ck}}).then(r=>r.json());
const last=async()=>(await log()).items[0];
// sponsors
let r=await post('/api/sponsors',{act:'add',name:'Dart Motors'});c('add sponsor',r.j.ok);let l=await last();c('add sponsor logged',l.kind==='Sponsors'&&l.text==='Added sponsor Dart Motors'&&l.who==='Admin');
const id=r.j.items[0].id;
r=await post('/api/sponsors',{act:'bulk',text:'Brook Dental\nDart Motors\nKestrel Electrical'});l=await last();c('bulk logged with skips',l.text==='Added 2 sponsors from a pasted list (1 skipped)');
r=await post('/api/sponsors',{act:'rename',id,name:'Dart Motors Ltd'});l=await last();c('rename logged',l.text==='Renamed sponsor Dart Motors to Dart Motors Ltd');
r=await post('/api/sponsors',{act:'desc',id,desc:'Garage'});l=await last();c('description change logged',l.text==='Changed the description of sponsor Dart Motors Ltd');
r=await post('/api/sponsors',{act:'club',id,on:true});l=await last();c('club section logged',/Added Dart Motors Ltd to the Club sponsors section/.test(l.text));
// player links
const pl=b=>post('/api/sponsor-players',{team:'11039',season:'2026-2027',...b});
r=await pl({act:'addplayer',name:'Sam Example',s:id});c('add player',r.j.ok,JSON.stringify(r.j));l=await last();c('add player logged',l.kind==='Players'&&/^Added player Sam Example to .+ \[2026-2027\]$/.test(l.text),l.text);
const no=r.j.no;
r=await pl({act:'set',no,s:id,nm:'Sam Example'});l=await last();c('sponsor set logged with names',r.j.ok&&/^Set the sponsor for Sam Example \(.+\) to Dart Motors Ltd/.test(l.text),l.text);
r=await pl({act:'removeplayer',no});l=await last();c('remove player logged',r.j.ok&&/^Removed Sam Example from the list/.test(l.text),l.text);
r=await pl({act:'reset'});l=await last();c('reset logged',/^Reset the current-player ticks/.test(l.text),l.text);
r=await post('/api/sponsors',{act:'remove',id});l=await last();c('remove sponsor logged',l.text==='Removed sponsor Dart Motors Ltd',l.text);
// screens
const code='482719';
r=await post('/api/pair-send',{code,kind:'rotator',name:'Bar 2'});l=await last();c('pairing logged',r.j.ok&&l.kind==='Screens'&&/^Paired screen Bar 2 [0-9a-f]{4} \(Rotating screen\)$/.test(l.text),l.text);
const reg=JSON.parse(db.q("select v from docs where k='screens'")[0].v),sid=Object.keys(reg)[0];
r=await post('/api/screens',{action:'kick',id:sid});l=await last();c('kick logged',r.j.ok&&/^Kicked out screen Bar 2 [0-9a-f]{4}$/.test(l.text),l.text);
r=await post('/api/screens',{action:'remove',id:sid});l=await last();c('remove screen logged',r.j.ok&&/^Removed screen Bar 2 [0-9a-f]{4}$/.test(l.text),l.text);
// games called off
r=await post('/api/games-off',{act:'add',team:'11039',d:'2026-12-06',k:'c'});l=await last();c('called off logged',r.j.ok&&l.kind==='Games'&&/^Marked .+, 2026-12-06 as called off$/.test(l.text),l.text);
const mid=r.j.marks[0].id;
r=await post('/api/games-off',{act:'remove',id:mid});l=await last();c('clearing a mark logged',r.j.ok&&/^Cleared the mark on .+, 2026-12-06$/.test(l.text),l.text);
// site actions
clock+=61000;r=await on('/api/scores-refresh',{method:'POST',headers:{Cookie:ck}}).then(r=>r.json());l=await last();c('refresh scores logged',r.ok&&l.kind==='Site'&&l.text==='Refreshed scores',JSON.stringify(r)+' '+l.text);
r=await post('/api/admin',{maintenance:{on:true},pin:'1234'});c('maintenance on',r.j.ok,JSON.stringify(r.j));
{const t=db.q('select text from audit order by id desc limit 3').map(x=>x.text);c('maintenance switch logged before the settings line',t[0]==='Settings saved'&&t[1]==='Switched maintenance mode on',t.slice(0,3).join(' | '))}
r=await post('/api/admin',{maintenance:{on:false}});{const t=db.q('select text from audit order by id desc limit 3').map(x=>x.text);c('switching off logged',t[1]==='Switched maintenance mode off',t.slice(0,3).join(' | '))}
r=await post('/api/admin',{maintenance:{on:false}});{const t=db.q('select text from audit order by id desc limit 2').map(x=>x.text);c('no switch line when nothing switched',t[0]==='Settings saved'&&t[1]==='Settings saved',t.join(' | '))}
// filters know the new types
{const j=await log('?kind=Sponsors');c('filter: sponsors only',j.items.length>=6&&j.items.every(x=>x.kind==='Sponsors'))}
{const j=await log('?kind=Players');c('filter: players only',j.items.length===4&&j.items.every(x=>x.kind==='Players'))}
{const j=await log('?kind=Screens');c('filter: screens only',j.items.length===3)}
{const j=await log('?kind=Games');c('filter: games only',j.items.length===2)}
{const j=await log('?kind=Site');c('filter: site actions only',j.items.length>=3)}
// nothing sensitive: no PIN, no code, no address
{const all=JSON.stringify(db.q('select * from audit'));c('no PIN or pairing code in the log',!/1234/.test(all)&&!/482719/.test(all)&&!/@/.test(all))}
{const t=await (await on('/admin',{headers:{Cookie:ck}})).text();c('admin filter offers the new types',['Sponsors','Players','Screens','Games','Site'].every(k=>t.includes('<option value="'+k+'">')))}
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
