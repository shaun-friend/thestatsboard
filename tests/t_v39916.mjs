// v3.99.16: club social links (settings, logos, public data, phone page, backup) and Usage link colour
import {mkD1} from './d1shim.mjs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
const mkKV=()=>{const store={},meta={};const kv={store,meta,get:async(k,o)=>{const v=store[k];if(v==null)return null;if(o&&o.type==='json')return JSON.parse(v);if(o&&o.type==='arrayBuffer'){const u=typeof v==='string'?new TextEncoder().encode(v):v;return u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength)}return typeof v==='string'?v:new TextDecoder().decode(v)},put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k];delete meta[k]},list:async o=>({keys:Object.keys(store).filter(k=>!o||!o.prefix||k.startsWith(o.prefix)).map(name=>({name}))})};kv.getWithMetadata=async(k,o)=>{const v=kv.store[k];if(v==null)return {value:null,metadata:null};return {value:await kv.get(k,o),metadata:kv.meta[k]||null}};return kv};
let n=0;const load=async()=>(await import(src+'?i='+(++n))).default;
globalThis.fetch=async()=>({ok:false,status:404,headers:new Headers(),text:async()=>''});
const ctx={waitUntil(){}};
const kv=mkKV(),db=mkD1(),env={CLUB_PIN:'1234',SETTINGS:kv,DB:db,ENV_LABEL:'',USAGE:{writeDataPoint(){}}};
const w=await load();
const r0=await w.fetch(new Request('https://x.co.uk/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234'})}),env,ctx);const ck=(r0.headers.get('Set-Cookie')||'').split(';')[0];
const get=p=>w.fetch(new Request('https://x.co.uk'+p,{headers:{'User-Agent':'Mozilla/5.0',Cookie:ck}}),env,ctx);
const post=b=>w.fetch(new Request('https://x.co.uk/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify(b)}),env,ctx);
let r=await get('/api/pitch');let j=await r.json();c('no social block in public data while empty',!('social' in j));
r=await get('/admin');const ad=await r.text();
c('Admin has the Social links group with three rows',/data-g="social"[^>]*>Social links</.test(ad)&&/id="og-social"/.test(ad)&&(ad.match(/class="lca" data-sl="up"/g)||[]).length===3&&/accept="image\/png,image\/jpeg"/.test(ad));
c('Admin save sends the social links',/social:\{fb:/.test(ad));
const seg=ad.slice(ad.indexOf('var SOCK=')); c('Admin social script has no backticks, template holes or backslashes',seg.length>500&&!/[`\\]|\$\{/.test(seg.slice(0,seg.indexOf('var GSECS'))));
// save links
r=await post({club:'ivybridge',social:{fb:'facebook.com/ivybridgerfc',ig:'@ivybridgerfc',yt:'https://www.youtube.com/@ivybridgerfc'}});j=await r.json();c('save accepted',j.ok===true);
let st=JSON.parse(kv.store['club:ivybridge']).social;
c('links are tidied to https addresses',st.fb==='https://facebook.com/ivybridgerfc'&&st.ig==='https://www.instagram.com/ivybridgerfc/'&&st.yt==='https://www.youtube.com/@ivybridgerfc');
r=await post({club:'ivybridge',social:{fb:'https://evil.example.com/x',ig:'http://instagram.com/x',yt:'javascript:alert(1)'}});await r.json();st=JSON.parse(kv.store['club:ivybridge']).social;
c('wrong sites, http and script links are dropped',st.fb===''&&st.ig===''&&st.yt==='');
r=await post({club:'ivybridge',social:{fb:'',ig:'ivybridgerfc',yt:''}});await r.json();st=JSON.parse(kv.store['club:ivybridge']).social;c('bare Instagram handle works',st.ig==='https://www.instagram.com/ivybridgerfc/');
// logo upload
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
const big=Buffer.concat([png,Buffer.alloc(200)]);
r=await post({sociallogo:{k:'ig',d:big.toString('base64')}});j=await r.json();c('logo upload accepted with a version',j.ok===true&&j.v>1e12);
c('logo stored with the pictures',!!kv.store['splogo:5c1a0002']&&kv.meta['splogo:5c1a0002'].t==='png');
st=JSON.parse(kv.store['club:ivybridge']).social;c('version recorded in settings',st.lv.ig===j.v);
r=await post({club:'ivybridge',social:{fb:'',ig:'@ivybridgerfc',yt:''}});await r.json();st=JSON.parse(kv.store['club:ivybridge']).social;c('saving links keeps the logo version',st.lv.ig===j.v);
r=await post({club:'ivybridge',social:{fb:'',ig:'@ivybridgerfc',yt:'',lv:{ig:1}}});await r.json();st=JSON.parse(kv.store['club:ivybridge']).social;c('a save cannot change the logo version',st.lv.ig===j.v);
r=await get('/api/logo/5c1a0002?v='+j.v);c('logo is served',r.status===200&&r.headers.get('Content-Type')==='image/png');
r=await post({sociallogo:{k:'zz',d:big.toString('base64')}});j=await r.json();c('unknown platform refused',j.ok===false);
r=await post({sociallogo:{k:'fb',d:Buffer.from('not a picture at all, just text padding padding padding padding padding padding padding padding padding').toString('base64')}});j=await r.json();c('non-picture refused',j.ok===false);
r=await post({sociallogo:{k:'fb',d:Buffer.concat([png,Buffer.alloc(110000)]).toString('base64')}});j=await r.json();c('oversized logo refused',j.ok===false);
// public + phone
r=await get('/api/pitch');j=await r.json();c('public data carries links, versions and ids',j.social&&j.social.ig==='https://www.instagram.com/ivybridgerfc/'&&j.social.lv.ig>0&&j.social.ids.ig==='5c1a0002'&&j.social.fb==='');
r=await get('/pitch-and-changing-room-allocation/phone');const ph=await r.text();
c('phone page has the new wording and the Follow us section code',/No games or changing rooms allocated yet\. /.test(ph)&&/FOLLOW US/.test(ph)&&/function soc\(\)/.test(ph)&&!/will appear here as soon as they are published/.test(ph));
const ps=ph.slice(ph.lastIndexOf('<script>(function(){'));c('phone script has no backticks, template holes',!/[`]|\$\{/.test(ps.replace(/\\/g,'')));
// backup includes the logo
r=await get('/api/backup?counts=0&audit=0');const bk=JSON.parse(await r.text());c('backup carries the social logo',bk.files&&bk.files['splogo:5c1a0002']&&bk.files['splogo:5c1a0002'].b);
// remove
r=await post({sociallogo:{k:'ig',d:''}});j=await r.json();c('logo removal works',j.ok===true&&j.v===0&&!kv.store['splogo:5c1a0002']&&JSON.parse(kv.store['club:ivybridge']).social.lv.ig===0);
// usage link colour
r=await get('/usage');const us=await r.text();c('Usage page keeps its links green once visited',/\.cd a:visited\{color:#7fd89a\}/.test(us));
console.log(`t_v39916: ${ok} passed, ${bad} failed`);process.exit(bad?1:0);
