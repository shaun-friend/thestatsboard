// v3.99.15: pitch TV screen cycle while a session is empty (settings, public data, address test, TV page script)
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
const mkKV=()=>{const store={};return {store,get:async(k,o)=>{const v=store[k];if(v==null)return null;return o&&o.type==='json'?JSON.parse(v):v},getWithMetadata:async k=>({value:store[k]??null,metadata:null}),put:async(k,v)=>{store[k]=v},delete:async k=>{delete store[k]},list:async o=>({keys:Object.keys(store).filter(k=>!o||!o.prefix||k.startsWith(o.prefix)).map(name=>({name}))})}};
let n=0;const load=async()=>(await import(src+'?i='+(++n))).default;
let FETCHES=[],HDR={};
globalThis.fetch=async(u,o)=>{FETCHES.push(String(u));const h=HDR[String(u)];if(h)return {ok:h.status?h.status<400:true,status:h.status||200,headers:new Headers(h.h||{}),body:null,text:async()=>''};return {ok:false,status:404,headers:new Headers(),text:async()=>''}};
const ctx={waitUntil(){}};
const kv=mkKV(),env={CLUB_PIN:'1234',SETTINGS:kv,ENV_LABEL:'',USAGE:{writeDataPoint(){}}};
const w=await load();
const r0=await w.fetch(new Request('https://x.co.uk/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1234'})}),env,ctx);const ck=(r0.headers.get('Set-Cookie')||'').split(';')[0];
const get=p=>w.fetch(new Request('https://x.co.uk'+p,{headers:{'User-Agent':'Mozilla/5.0',Cookie:ck}}),env,ctx);
const post=b=>w.fetch(new Request('https://x.co.uk/api/admin',{method:'POST',headers:{'Content-Type':'application/json',Cookie:ck},body:JSON.stringify(b)}),env,ctx);
// default: off, nothing in the public data
let r=await get('/api/pitch');let j=await r.json();c('public data has no gap block while off',r.status===200&&!('gap' in j));
// Admin box
r=await get('/admin');const ad=await r.text();
c('Admin has the Empty session tab and box',/data-t="empty"[^>]*>Empty session</.test(ad)&&/id="gon"/.test(ad)&&/id="gul"/.test(ad)&&/Normal TV rotator/.test(ad)&&/id="gsum"/.test(ad)&&/ORDER ON THE TV/.test(ad));
c('Admin save sends the gap block',/gap:getGap\(\)/.test(ad));
// save with messy input
r=await post({club:'ivybridge',pitch:{club:'Ivybridge Rugby Club',gap:{on:true,hold:true,holdS:45,rot:false,urls:[{u:'https://example.com/a',s:30},{u:'http://insecure.example.com',s:20},{u:'https://127.0.0.1/x',s:20},{u:'https://localhost/x',s:20},{u:'https://user:pw@example.com/',s:20},{u:'javascript:alert(1)',s:20},{u:'https://ok.example.org/b c',s:20},{u:'https://two.example.org/',s:7},{u:'https://e3.example.org/'},{u:'https://e4.example.org/'},{u:'https://e5.example.org/'},{u:'https://e6.example.org/'}]}}});
j=await r.json();c('Admin save accepted',j.ok===true);
const st=JSON.parse(kv.store['club:ivybridge']).pitch.gap;
c('settings keep only safe https addresses (max 5)',st.on===true&&st.holdS===45&&st.rot===false&&st.urls.length===5&&st.urls[0].u==='https://example.com/a'&&st.urls[0].s===30);
c('only https with a real name is kept',!st.urls.some(x=>/insecure|127|localhost|user|javascript|b%20c/.test(x.u)));
c('seconds outside the list fall back to 20',st.urls[1].u==='https://two.example.org/'&&st.urls[1].s===20);
r=await post({club:'ivybridge',pitch:{gap:{on:true,hold:false,holdS:999,rot:true,urls:'x'}}});await r.json();
const g2=JSON.parse(kv.store['club:ivybridge']).pitch.gap;c('odd values are cleaned',g2.on===true&&g2.hold===false&&g2.holdS===20&&g2.rot===true&&Array.isArray(g2.urls)&&g2.urls.length===0);
r=await post({club:'ivybridge',pitch:{gap:{on:true,hold:true,holdS:20,rot:true,urls:[{u:'https://example.com/a',s:15}]}}});await r.json();
r=await get('/api/pitch');j=await r.json();c('public data carries the gap block when on',j.gap&&j.gap.on===true&&j.gap.urls.length===1&&j.gap.urls[0].s===15&&j.gap.rot===true);
// address test (Admin only)
r=await w.fetch(new Request('https://x.co.uk/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gaptest:'https://example.com/a'})}),env,ctx);
c('address test is behind the club PIN',r.status!==200||!(await r.clone().text()).includes('allows itself'));
const t=async u=>{r=await post({gaptest:u});return r.json()};
HDR['https://good.example.com/']={h:{}};let x=await t('https://good.example.com/');c('a site with no framing rule passes',x.ok===true);
HDR['https://deny.example.com/']={h:{'X-Frame-Options':'DENY'}};x=await t('https://deny.example.com/');c('X-Frame-Options DENY is reported',x.ok===false&&/blank box/.test(x.msg));
HDR['https://same.example.com/']={h:{'X-Frame-Options':'SAMEORIGIN'}};x=await t('https://same.example.com/');c('SAMEORIGIN is reported',x.ok===false);
HDR['https://csp.example.com/']={h:{'Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'"}};x=await t('https://csp.example.com/');c('frame-ancestors none is reported',x.ok===false);
HDR['https://cspok.example.com/']={h:{'Content-Security-Policy':"frame-ancestors *"}};x=await t('https://cspok.example.com/');c('frame-ancestors * passes',x.ok===true);
HDR['https://err.example.com/']={status:500};x=await t('https://err.example.com/');c('an error answer is reported',x.ok===false&&/error/.test(x.msg));
FETCHES=[];x=await t('http://plain.example.com/');c('http address refused without any outside call',x.ok===false&&!FETCHES.length);
x=await t('https://192.168.0.1/');c('IP address refused without any outside call',x.ok===false&&!FETCHES.length);
x=await t('https://localhost/');c('localhost refused',x.ok===false&&!FETCHES.length);
c('Admin Empty session box: hold explainer, rotator link, preview button',/Welcome screen with the QR code that parents scan/.test(ad)&&/id="grl"/.test(ad)&&/window\.open\("\/admin#tv"/.test(ad)&&/id="gpv"/.test(ad)&&ad.indexOf('id="gpv"')<ad.indexOf('id="ghd"')&&/gap=1/.test(ad));
const tabs=[...ad.matchAll(/data-t="(club|pictures|ground|messages|empty)"[^>]*>([^<]*)</g)].map(m=>m[2]);c('Pitch settings tabs are A to Z',tabs.join('|')==='Club|Empty session|Ground|Messages|Pictures');
const grp=[...ad.matchAll(/data-g="(pitch|signin|mc|bf|cnt|social|th)"[^>]*>([^<]*)</g)].map(m=>m[2]);c('System settings groups are A to Z',grp.length===7&&grp.join('|')===[...grp].sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:1).join('|'));
// TV page script
r=await get('/pitch-and-changing-room-allocation');const tv=await r.text();
c('TV page has the strip, frames and cycle code',/id="gs"/.test(tv)&&/id="gfr"/.test(tv)&&/id="gfu"/.test(tv)&&/function gapStart\(/.test(tv)&&/rfu-tv-loop/.test(tv));
c('web address frame is sandboxed with no top navigation',/id="gfu"[^>]*sandbox="[^"]*"/.test(tv)&&!/id="gfu"[^>]*allow-top-navigation/.test(tv));
const sc=tv.slice(tv.lastIndexOf('<script>(function(){'));c('TV page script has no backticks, template holes or backslashes',sc.length>2000&&!/[`\\]|\$\{/.test(sc));
// rotator tells its parent when it has gone round
r=await get('/tv');const tvr=await r.text();c('rotator page signals the end of a round',/rfu-tv-loop/.test(tvr)&&/function lp\(\)/.test(tvr));
console.log(`t_v39915: ${ok} passed, ${bad} failed`);process.exit(bad?1:0);
