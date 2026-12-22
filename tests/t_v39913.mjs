// v3.99.13: Backup and restore (/backup, /api/backup)
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
const mkKV=()=>{const store={},meta={};return {store,meta,
 get:async(k,o)=>{const v=store[k];if(v==null)return null;if(o&&o.type==='json')return JSON.parse(v);if(o&&o.type==='arrayBuffer'){const u=typeof v==='string'?new TextEncoder().encode(v):v;return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength)}return typeof v==='string'?v:v},
 getWithMetadata:async(k,o)=>{const v=await (async()=>mkKV.prototype)();return null},
 put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k];delete meta[k]},
 list:async o=>({keys:Object.keys(store).filter(k=>!o||!o.prefix||k.startsWith(o.prefix)).map(name=>({name}))})}};
const wrap=kv=>{kv.getWithMetadata=async(k,o)=>{const v=kv.store[k];if(v==null)return {value:null,metadata:null};return {value:await kv.get(k,o),metadata:kv.meta[k]||null}};return kv};
let n=0;const load=async()=>(await import(src+'?i='+(++n))).default;
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const ctx={waitUntil(){}};
const unlock=async(w,env)=>{const r0=await w.fetch(new Request('https://x.co.uk/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234'})}),env,ctx);return (r0.headers.get('Set-Cookie')||'').split(';')[0]};
const mk=async(withDb)=>{const kv=wrap(mkKV()),db=withDb?mkD1():null;const env={CLUB_PIN:'1234',SETTINGS:kv,ENV_LABEL:'',USAGE:{writeDataPoint(){}}};if(db)env.DB=db;const w=await load();const ck=await unlock(w,env);
 const get=(p,o)=>w.fetch(new Request('https://x.co.uk'+p,{headers:{'User-Agent':'Mozilla/5.0',Cookie:ck}}),env,ctx);
 const post=(b,h)=>w.fetch(new Request('https://x.co.uk/api/backup',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck,...(h||{})},body:JSON.stringify(b)}),env,ctx);
 return {kv,db,env,w,ck,get,post}};
// ---- source site with data
const A=await mk(true);
let r=await A.w.fetch(new Request('https://x.co.uk/backup'),A.env,ctx);c('page is behind the club PIN',r.status!==200,r.status);
r=await A.w.fetch(new Request('https://x.co.uk/api/backup?info=1'),A.env,ctx);c('API is behind the club PIN',r.status!==200,r.status);
r=await A.get('/backup');let pg=await r.text();
c('page opens and has the controls',r.status===200&&/Backup and restore/.test(pg)&&/id="dl"/.test(pg)&&/id="fl"/.test(pg)&&/Load a backup file/.test(pg));
c('page script has no backticks, template holes or backslashes',(()=>{const s=pg.slice(pg.indexOf('<script>(function(){var FILE'));return !/[`\\]|\$\{/.test(s)})());
r=await A.get('/admin');const ad=await r.text();c('Admin menu links to Backup and restore',/<a href="\/backup">Backup and restore<\/a>/.test(ad));
r=await A.get('/docs');const dd=await r.text();c('Docs has a Backup and restore section',/Backup and restore/.test(dd));
// seed: settings (with a maintenance flag we must not carry across), sponsors, pitch doc, screens, off, season links, hist, counts, audit, pictures
const SPID='ab12cd34';
A.kv.store['club:ivybridge']=JSON.stringify({savedAt:'2026-12-01T10:00:00.000Z',notices:{home:{on:true,text:'Welcome from A',style:'info',until:''},tv:{on:false,text:'',style:'info',applies:'all',teams:[],until:''}},maintenance:{on:true}});
A.kv.store['club:ivybridge:secret']='SECRETSECRETSECRETSECRETSECRETSECRET12';
const put=(k,v)=>A.db.raw.prepare('INSERT OR REPLACE INTO docs (k,v) VALUES (?,?)').run(k,JSON.stringify(v));
await A.get('/backup'); // make sure the tables exist
put('sponsors',{items:[{id:SPID,name:'Acme Plumbing',logo:{v:3,t:'png',w:100,h:50},club:1},{id:'11223344',name:'Beta Motors'}]});
put('pitch:data',{club:'Ivybridge Rugby Club',days:{'2026-12-27':{rows:[]}}});
put('screens',[{id:'s1',name:'Bar TV'}]);
put('games-off',[{id:'g1',t:'11039',d:'2027-01-02',k:'c'}]);
put('sponsor-links:2026-2027',{t:{'11039':{'7':{s:SPID}}}});
A.db.raw.prepare('INSERT INTO pt_hist (day,at,rows,rep) VALUES (?,?,?,?)').run('2026-12-20','2026-12-20T18:00:00.000Z',JSON.stringify([{age:'U9'}]),JSON.stringify([]));
A.db.raw.prepare('INSERT INTO pt_use (day,k,n) VALUES (?,?,?)').run('2026-12-20','phone',7);
A.db.raw.prepare("INSERT INTO audit (at,who,kind,text) VALUES ('2026-12-19T09:00:00.000Z','Admin','Settings','Settings saved')").run();
const PIC=new Uint8Array([137,80,78,71,13,10,26,10,0,1,2,3,250,251,252,253,254,255]);
A.kv.store['pitch:map']=PIC;A.kv.meta['pitch:map']={t:'png'};A.kv.store['splogo:'+SPID]=PIC;A.kv.meta['splogo:'+SPID]={t:'png',w:100,h:50,v:3};
// ---- download
r=await A.get('/api/backup?info=1');let j=await r.json();c('info before any download has no date and offers the audit log',j.ok&&j.last===''&&j.audit===true);
r=await A.get('/api/backup');const txt=await r.text();let f=JSON.parse(txt);
c('download is an attachment named with the date',r.status===200&&/attachment; filename="stats-board-backup-\d{4}-\d{2}-\d{2}\.json"/.test(r.headers.get('Content-Disposition')||''));
c('file says what it is',f.format==='stats-board-backup'&&f.version===1&&f.from==='x.co.uk'&&!!f.exported);
c('file holds the club settings',f.settings&&f.settings.notices.home.text==='Welcome from A');
c('file holds sponsors, pitch, screens, games off and season links',f.docs.sponsors.items.length===2&&f.docs['pitch:data'].club==='Ivybridge Rugby Club'&&f.docs.screens.length===1&&f.docs['games-off'].length===1&&!!f.docs['sponsor-links:2026-2027']);
c('file holds the pitch history',f.hist['2026-12-20']&&f.hist['2026-12-20'].rows[0].age==='U9');
c('file holds the pictures with their details',Object.keys(f.files).sort().join()==='pitch:map,splogo:'+SPID&&f.files['pitch:map'].m.t==='png'&&Buffer.from(f.files['pitch:map'].b,'base64').equals(Buffer.from(PIC)));
c('no secrets in the file',!/SECRETSECRET|1234|club:ivybridge:secret/.test(txt));
c('counts and audit log are left out by default',f.counts===undefined&&f.audit===undefined);
r=await A.get('/api/backup?counts=1&audit=1');const f2=await r.json();
c('counts and audit log come with the tick boxes',f2.counts['2026-12-20'].phone===7&&f2.audit.length>=1&&f2.audit.some(x=>x.text==='Settings saved'));
r=await A.get('/api/backup?info=1');j=await r.json();c('info now shows when the last backup was taken',/^\d{4}-\d{2}-\d{2}T/.test(j.last));
c('downloads are recorded in the audit log',A.db.q("SELECT text FROM audit WHERE text LIKE 'Downloaded a backup%'").length===2);
// ---- load onto a fresh site
const B=await mk(true);
await B.get('/backup');
B.kv.store['club:ivybridge']=JSON.stringify({maintenance:{on:false},notices:{home:{on:false,text:'Old B',style:'info',until:''}}});
B.db.raw.prepare('INSERT OR REPLACE INTO docs (k,v) VALUES (?,?)').run('pitch:data',JSON.stringify({club:'Old B club'}));
B.db.raw.prepare('INSERT OR REPLACE INTO docs (k,v) VALUES (?,?)').run('only-on-b',JSON.stringify({keep:1}));
r=await B.post({act:'preview',file:{format:'nope',version:1}});c('a file that is not a backup is refused',r.status===400);
r=await B.post({act:'preview',file:{format:'stats-board-backup',version:2}});c('an unknown version is refused',r.status===400);
r=await B.post({act:'preview',file:f2},{Origin:'https://evil.example'});c('a request from another site is refused',r.status===403);
const before=JSON.stringify(B.db.q('SELECT k,v FROM docs ORDER BY k'))+B.kv.store['club:ivybridge'];
r=await B.post({act:'preview',file:f2});j=await r.json();
c('preview lists what the file holds beside what is here',j.ok&&j.from==='x.co.uk'&&j.counts===true&&j.audit===true&&j.lines.some(l=>l.l==='Sponsors'&&l.f==='2 sponsors'&&l.n==='0 sponsors')&&j.lines.some(l=>/Pictures/.test(l.l)&&l.f==='2 pictures'));
c('preview changes nothing',before===JSON.stringify(B.db.q('SELECT k,v FROM docs ORDER BY k'))+B.kv.store['club:ivybridge']&&!B.kv.store['pitch:map']);
r=await B.post({act:'restore',file:f2});j=await r.json();
c('loading reports what was done',j.ok&&j.done.settings===1&&j.done.docs===5&&j.done.hist===1&&j.done.files===2&&j.done.failed===0,JSON.stringify(j));
const s2=JSON.parse(B.kv.store['club:ivybridge']);
c('settings come across but maintenance mode stays as it was here',s2.notices.home.text==='Welcome from A'&&s2.maintenance.on===false);
c('stored documents come across and replace matching ones',JSON.parse(B.db.q("SELECT v FROM docs WHERE k='pitch:data'")[0].v).club==='Ivybridge Rugby Club'&&JSON.parse(B.db.q("SELECT v FROM docs WHERE k='sponsors'")[0].v).items.length===2);
c('items only on this site are left alone',JSON.parse(B.db.q("SELECT v FROM docs WHERE k='only-on-b'")[0].v).keep===1);
c('pitch history comes across',B.db.q("SELECT day FROM pt_hist").map(x=>x.day).join()==='2026-12-20');
c('pictures come across byte for byte with their details',Buffer.from(B.kv.store['pitch:map']).equals(Buffer.from(PIC))&&B.kv.meta['pitch:map'].t==='png'&&B.kv.meta['splogo:'+SPID].v===3);
c('counts and audit are not loaded unless ticked',B.db.q('SELECT * FROM pt_use').length===0&&B.db.q("SELECT * FROM audit WHERE text='Settings saved'").length===0);
c('loading is recorded in the audit log',B.db.q("SELECT text FROM audit WHERE text LIKE 'Loaded a backup file%'").length===1);
// ticked
r=await B.post({act:'restore',file:f2,counts:true,audit:true});j=await r.json();
c('counts and audit come across when ticked',j.ok&&B.db.q("SELECT n FROM pt_use WHERE day='2026-12-20' AND k='phone'")[0].n===7&&B.db.q("SELECT * FROM audit WHERE text='Settings saved'").length===1);
r=await B.post({act:'restore',file:f2,counts:true,audit:true});
c('loading the same file again does not repeat audit entries',B.db.q("SELECT * FROM audit WHERE text='Settings saved'").length===1);
// bad content is skipped, not stored
const bad1=JSON.parse(JSON.stringify(f));bad1.docs['../evil key']={x:1};bad1.docs.ok2={x:2};bad1.files['evil:file']={b:'AAAA',m:{}};bad1.files['pitch:logo']={b:'@@@@',m:{}};bad1.hist['not-a-day']={at:'x',rows:[]};
r=await B.post({act:'restore',file:bad1});j=await r.json();
c('bad keys, bad pictures and bad days are skipped and counted',j.ok&&j.done.failed>=4&&!B.db.q("SELECT k FROM docs WHERE k LIKE '%evil%'").length&&!B.kv.store['evil:file']&&B.db.q("SELECT k FROM docs WHERE k='ok2'").length===1);
// an older history day is not overwritten by an older file
B.db.raw.prepare("UPDATE pt_hist SET at='2027-01-01T00:00:00.000Z', rows=? WHERE day='2026-12-20'").run(JSON.stringify([{age:'NEWER'}]));
await B.post({act:'restore',file:f});
c('newer pitch history here is kept over an older day in the file',JSON.parse(B.db.q("SELECT rows FROM pt_hist WHERE day='2026-12-20'")[0].rows)[0].age==='NEWER');
// ---- no database: KV only
const C=await mk(false);
C.kv.store['club:ivybridge']=JSON.stringify({notices:{home:{on:true,text:'KV only',style:'info',until:''}}});
C.kv.store['sponsors']=JSON.stringify({items:[{id:'aaaaaaaa',name:'Solo'}]});
C.kv.store['pitch:hist']=JSON.stringify({'2026-12-13':{at:'2026-12-13T10:00:00.000Z',rows:[{age:'U7'}],rep:[]}});
C.kv.store['pitch:use']=JSON.stringify({'2026-12-13':{phone:2}});
r=await C.get('/api/backup?info=1');j=await r.json();c('without a database the audit log tick box is not offered',j.ok&&j.audit===false);
r=await C.get('/api/backup?counts=1&audit=1');const fc=await r.json();
c('without a database everything still comes from the settings store',r.status===200&&fc.docs.sponsors.items[0].name==='Solo'&&fc.hist['2026-12-13'].rows[0].age==='U7'&&fc.counts['2026-12-13'].phone===2&&fc.audit===undefined);
const D=await mk(false);
r=await D.post({act:'restore',file:fc,counts:true});j=await r.json();
c('a backup loads onto a site without a database',j.ok&&JSON.parse(D.kv.store['sponsors']).items[0].name==='Solo'&&JSON.parse(D.kv.store['pitch:hist'])['2026-12-13'].rows[0].age==='U7'&&JSON.parse(D.kv.store['pitch:use'])['2026-12-13'].phone===2,JSON.stringify(j));
// ---- no settings store
const E={CLUB_PIN:'1234',ENV_LABEL:''};const w0=await load();const ck0=await unlock(w0,E);
r=await w0.fetch(new Request('https://x.co.uk/api/backup?info=1',{headers:{Cookie:ck0}}),E,ctx);c('without a settings store the API says so',r.status===503||r.status===401||r.status===403);
console.log(ok+' pass, '+bad+' fail');process.exit(bad?1:0);
