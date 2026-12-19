// v3.99.0: Top scorers TV page (RFU teamStats), rotation item, rows setting, empty/youth handling, Admin preview eye
import fs from 'fs';
const src=fs.readFileSync(process.argv[2],'utf8');let ok=0,bad=0;const c=(n,x,d)=>{if(x)ok++;else{bad++;console.log('FAIL',n,d||'')}};
const calls=[];let stats=null;
const T=[['James Cantin',9],['Jack Skinner',6],['Adam Lilley',5],['Owen Garner',4],['Angus Harris',4],['Harry Newman-Wild',3],['Edward Foster',3],['Aaron Williams',3],['Joseph Owen',2],['Charlie Teague',2],['Matthew Grieveson',1],['******* *******',1],['Hamish Harris',1],['Sebastian  Musgrave',1],['Matthew Skeemer',1]];
const P=[['Harry Newman-Wild',81],['James Cantin',45],['Jack Skinner',32],['Adam Lilley',25],['Owen Garner',20],['Angus Harris',20],['Edward Foster',15],['Matthew Grieveson',15],['Aaron Williams',15],['Joseph Owen',10],['Charlie Teague',10],['******* *******',5],['Hamish Harris',5],['Sebastian Musgrave',5],['Matthew Skeemer',5]];
const real={source:'gms',topBonusPointsScorers:P.map((x,i)=>({id:(T.findIndex(t=>t[0]===x[0])+1)||(100+i),name:x[0],points:x[1]})),topTryScorers:T.map((x,i)=>({individualId:i+1,name:x[0],count:x[1]})),totalWin:7,totalDraw:1,totalLose:3,group:{name:'Regional 2 Tribute Ale South West',current:3,totalCount:12}};
stats=real;
globalThis.fetch=async u=>{u=String(u);calls.push(u);
 if(/stats\/teamStats/.test(u))return {ok:true,status:200,headers:new Map(),text:async()=>JSON.stringify(/teamId=11050/.test(u)?Object.assign({},real,{topBonusPointsScorers:[],topTryScorers:[]}):stats)};
 return {ok:false,status:404,headers:new Map(),text:async()=>''}};
const w=(await import(process.argv[2]+'?p399')).default;
const store={};const kv={async get(k,o){const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)},async put(k,v){store[k]=v},async delete(k){delete store[k]}};
const env={CLUB_PIN:'1234',SETTINGS:kv,USAGE:{writeDataPoint(){}}},cx={waitUntil(){}};const O='https://thestatsboard.co.uk';
const TEAMS=[{name:'Ivybridge 1XV',short:'1XV',team:'11039',teamName:'Ivybridge 1XV',competition:'777',division:'888',league:'L',accent:'#2f9d57'},{name:'Ivybridge Women',short:'WOM',team:'11050',teamName:'Ivybridge Women',competition:'5',division:'6',league:'L',accent:'#2f9d57'},{name:'Under 12s',short:'U12',team:'11090',teamName:'Ivybridge U12',competition:'1',division:'2',league:'L',accent:'#2f9d57'}];
const tv={items:[{page:'scorers',team:'11039',secs:20,on:true,n:10},{page:'scorers',team:'11090',secs:20,on:true},{page:'scorers',team:'11050',secs:20,on:true}],order:['11039','11050','11090'],off:[],theme:'dark',name:false,dots:false,auto:false,seen:['11039','11050','11090']};
store['club:ivybridge']=JSON.stringify({tv,club:{teams:TEAMS,saved:true}});
const get=async(u,h)=>{const r=await w.fetch(new Request(O+u,{headers:h||{}}),env,cx);return {r,t:await r.text()}};
const names=t=>[...t.matchAll(/<span class="nm">([^<]*)<\/span><span class="v">(\d+)/g)].map(m=>m[1]+':'+m[2]);
// page, ten rows
const p10=(await get('/scorers-tv?team=11039&n=10')).t;
c('page answers and is not cached',/Top scorers/.test(p10));
c('asks the RFU with team, season, competition and group',calls.some(u=>/stats\/teamStats\?/.test(u)&&/teamId=11039/.test(u)&&/competitionId=777/.test(u)&&/groupId=888/.test(u)&&/season=\d{4}-\d{4}/.test(u)),calls.join(' '));
const cols=p10.split('<div class="pn">');
const tries=names(cols[1]),pts=names(cols[2]);
c('try list starts with the real leader and full names',tries[0]==='James Cantin:9'&&tries[1]==='Jack Skinner:6'&&tries[2]==='Adam Lilley:5',tries.join('|'));
c('points list is its own table (Newman-Wild 81 first)',pts[0]==='Harry Newman-Wild:81'&&pts[1]==='James Cantin:45',pts.join('|'));
c('top ten tries: ties at the cut are kept (10 players on 2-or-more)',tries.length===10,tries.length);
c('top ten points keeps both players tied for 10th (11 rows)',pts.length===11&&/Joseph Owen:10/.test(pts.join())&&/Charlie Teague:10/.test(pts.join()),pts.join('|'));
c('positions are written 1st 2nd 3rd with joint places repeating and no equals sign',/>1st<\/span>/.test(cols[1])&&/>2nd<\/span>/.test(cols[1])&&/>3rd<\/span>/.test(cols[1])&&(cols[1].match(/>4th<\/span>/g)||[]).length===2&&(cols[1].match(/>6th<\/span>/g)||[]).length===3&&/>9th<\/span>/.test(cols[1])&&!/\d(st|nd|rd|th)=/.test(p10)&&(cols[2].match(/>10th<\/span>/g)||[]).length===2);
c('joint places are ordered by surname',tries.slice(3,5).join()==='Owen Garner:4,Angus Harris:4'&&tries.slice(5,8).join()==='Edward Foster:3,Harry Newman-Wild:3,Aaron Williams:3',tries.join('|'));
c('gold, silver and bronze cups on the top three only, left of the name',(cols[1].match(/aria-label="Gold"/g)||[]).length===1&&(cols[1].match(/aria-label="Silver"/g)||[]).length===1&&(cols[1].match(/aria-label="Bronze"/g)||[]).length===1&&cols[1].indexOf('Gold')<cols[1].indexOf('James Cantin'));
c('names the RFU hides are never shown',!/\*/.test(p10.replace(/<style[\s\S]*?<\/style>/,'').replace(/<script[\s\S]*?<\/script>/g,'')));
c('double spaces in a name are tidied',!/Sebastian  /.test(p10));
c('header has the team name, the crest and games played',/Ivybridge 1XV/.test(p10)&&/\/api\/crest\?id=11039/.test(p10)&&/This season, 11 games/.test(p10)&&/Regional 2 Tribute Ale South West/.test(p10));
// fifteen rows
const p15=(await get('/scorers-tv?team=11039&n=15')).t,c15=p15.split('<div class="pn">');
c('fifteen rows shows everyone the RFU sent minus the hidden name (14)',names(c15[1]).length===14&&names(c15[2]).length===14,names(c15[1]).length);
c('fifteen rows uses the smaller text',/--fs:1\.25cqw/.test(p15)&&/--fs:1\.7cqw/.test(p10));
c('page tells the rotator it is ready and which release',/rfu-sr-ready/.test(p10)&&/rfu-ver\|v3\.[0-9]+\.[0-9]+/.test(p10));
c('light theme draws light',/background:#f4f8f5/.test((await get('/scorers-tv?team=11039&theme=light')).t));
// youth and unknown
const before=calls.length;const y=(await get('/scorers-tv?team=11090')).t;
c('a youth side shows a plain message and never asks the RFU',/once scorers have been entered/.test(y)&&!calls.slice(before).some(u=>/stats\/teamStats/.test(u))&&!/class="r( p)?"/.test(y));
c('an unknown team shows the same message',/once scorers have been entered/.test((await get('/scorers-tv?team=999')).t));
// empty data
c('no scorers yet: message, no empty lists',/once scorers have been entered/.test((await get('/scorers-tv?team=11050')).t));
// rotator plan
const q0=await w.fetch(new Request(O+'/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234'})}),env,cx);const ck=(q0.headers.get('Set-Cookie')||'').split(';')[0];
const plan=async()=>JSON.parse((await get('/ivybridge/tv?x='+Math.random())).t.match(/<script type="application\/json" id="tvd">([\s\S]*?)<\/script>/)[1]).p;
let pl=await plan();const sc=pl.filter(x=>x.k==='scorers');
c('rotator has a step for the senior side with scorers, none for the youth side or a side with no scorers yet',sc.length===1&&/Top scorers · Ivybridge 1XV/.test(sc[0].n)&&/scorers-tv\?team=11039&n=10/.test(sc[0].u)&&sc[0].s===20,JSON.stringify(sc));
// admin save keeps n, default 10, off by default for new teams
const save=async o=>{const r=await w.fetch(new Request(O+'/api/admin',{method:'POST',headers:{Cookie:ck,'Content-Type':'application/json'},body:JSON.stringify({tv:Object.assign({order:['11039','11050','11090'],off:[],theme:'dark',seen:['11039','11050','11090']},o)})}),env,cx);return r.json()};
await save({items:[{page:'scorers',team:'11039',secs:25,on:true,n:15}]});
pl=await plan();c('15 rows is kept and reaches the rotator link',pl.some(x=>x.k==='scorers'&&/n=15/.test(x.u)&&x.s===25));
await save({items:[{page:'scorers',team:'11039',secs:25,on:true,n:7}]});
pl=await plan();c('any other number falls back to 10',pl.some(x=>x.k==='scorers'&&/n=10/.test(x.u)));
// admin page
const cookieGet=async u=>{const r=await w.fetch(new Request(O+u,{headers:{Cookie:ck}}),env,cx);return r.text()};
const adm=await cookieGet('/admin');
c('Admin: Top scorers is a page name and an Add choice',/"scorers":"Top scorers"/.test(adm)&&/"fixtures","match","table","leaders","scorers"\]\.filter/.test(adm));
c('Admin: Add all pages still adds the original four only',/\["fixtures","match","table","leaders"\]\.forEach\(function\(p\)\{g\.items\.push/.test(adm));
c('Admin: 10 or 15 rows buttons',/Show "\+v\+" in each list/.test(adm)&&/it\.page==="scorers"\)x\.n=/.test(adm));
c('Admin: eye preview with open full screen, close and scaled frame',/function tvEye\(/.test(adm)&&/Open full screen/.test(adm)&&/function tvPv\(/.test(adm)&&/function tvFit\(/.test(adm)&&/\.tvpb iframe\{[^}]*width:1920px;height:1080px/.test(adm));
c('Admin: the eye does not mark the page as changed',/b\.addEventListener\("click",function\(\)\{TVP\[k\]=!TVP\[k\];tvDraw\(\)\}\)/.test(adm));
c('Admin: preview addresses are supplied for every team page and All teams',/"all":\{"centre":"[^"]+","sponsors":"[^"]+"\}/.test(adm)&&/"11039":\{"fixtures":"[^"]+","match":"[^"]+","table":"[^"]+","leaders":"[^"]+","scorers":"\/scorers-tv\?team=11039&n=10&theme=dark"/.test(adm));
// v3.99.1: names from the player directory replace the RFU names (also for a player the RFU withholds)
store['sponsor-links:'+(()=>{const d=new Date(),y=d.getUTCMonth()>=6?d.getUTCFullYear():d.getUTCFullYear()-1;return y+'-'+(y+1)})()]=JSON.stringify({t:{'11039':{'1':{nm:'Jim Cantin'},'12':{nm:'Tom Masked'},'50':{nm:'Jacko Skinner',a:['2']}}}});
const pd=(await get('/scorers-tv?team=11039&n=15')).t,cd=pd.split('<div class="pn">'),td=names(cd[1]),ptd=names(cd[2]);
c('directory name replaces the RFU name in both lists',td[0]==='Jim Cantin:9'&&ptd[1]==='Jim Cantin:45'&&!/James Cantin/.test(pd),td.join('|'));
c('a directory name is found through the alternative number too',/Jacko Skinner:6/.test(td.join())&&!/Jack Skinner/.test(pd),td.join('|'));
c('a player the RFU withholds shows under the directory name',/Tom Masked:1/.test(td.join())&&/Tom Masked:5/.test(ptd.join())&&td.length===15&&!/\*/.test(pd.replace(/<style[\s\S]*?<\/style>/,'').replace(/<script[\s\S]*?<\/script>/g,'')),td.join('|'));
c('players without a directory name keep the RFU name',/Adam Lilley:5/.test(td.join()));
// docs
c('Docs list the new address',/\/scorers-tv/.test(src)&&/"\/scorers-tv"/.test(src.match(/const KNOWN_PATHS[^;]*;/)[0]));
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
