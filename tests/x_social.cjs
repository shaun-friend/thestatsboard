// v3.99.16: social links on the parents' phone page and the Admin upload, in a real browser.
const {chromium}=require('playwright');const path=require('path');
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
(async()=>{
const store={},meta={};const kv={get:async(k,o)=>{const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):o&&o.type==='arrayBuffer'?(typeof v==='string'?new TextEncoder().encode(v):v).buffer.slice?.(0):v)},getWithMetadata:async(k,o)=>({value:store[k]==null?null:(o&&o.type==='arrayBuffer'?(typeof store[k]==='string'?new TextEncoder().encode(store[k]):store[k]).slice().buffer:store[k]),metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k];delete meta[k]},list:async()=>({keys:[]})};
globalThis.fetch=async()=>({ok:false,status:404,headers:new Headers(),text:async()=>''});
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};const cx={waitUntil(){}};
const w=(await import(path.resolve(process.argv[2]))).default;
const r0=await w.fetch(new Request('https://t.test/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1'})}),env,cx);const ck=r0.headers.get('Set-Cookie').split(';')[0];
const ukDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(new Date());
const base=await (await w.fetch(new Request('https://t.test/api/pitch'),env,cx)).json();
let MODE='empty',SOC={fb:'https://www.facebook.com/ivybridgerfc',ig:'https://www.instagram.com/ivybridgerfc/',yt:'',lv:{fb:0,ig:1700000000000,yt:0},ids:{fb:'5c1a0001',ig:'5c1a0002',yt:'5c1a0003'}};
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
await p.route('https://t.test/**',async r=>{const q=r.request(),u=new URL(q.url());
 if(u.pathname==='/api/pitch'){const d={...base};if(SOC)d.social=SOC;if(MODE==='full'){d.date=ukDate;d.rows=[{age:'U9',pitch:'Pitch 1',home:['CR1'],away:['CR2'],ko:'09:30',opp:{id:'1',n:'Test RFC'}},{age:'U12',pitch:'Pitch 2',home:['CR3'],away:['CR4'],ko:'14:00',opp:{id:'2',n:'Other RFC'}}]}return r.fulfill({json:d})}
 if(u.pathname.startsWith('/api/logo/'))return r.fulfill({body:png,contentType:'image/png'});
 if(u.pathname==='/api/crest')return r.fulfill({body:png,contentType:'image/png'});
 const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:{...q.headers(),cookie:ck},body:q.method()==='GET'?undefined:q.postDataBuffer()}),env,cx);r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='https://t.test/pitch-and-changing-room-allocation/phone';
await p.goto(U);await p.waitForSelector('.sc');
let t=await p.innerText('#app');
c('empty day: new wording with socials',/No games or changing rooms allocated yet\. Why not visit our socials while you wait\?/.test(t));
c('Follow us section lists only the links set, with handle',/FOLLOW US/.test(t)&&/Instagram/.test(t)&&/@ivybridgerfc/.test(t)&&/Facebook/.test(t)&&!/YouTube/.test(t));
c('logo shown where uploaded, arrow where not',(await p.$$('.sc a img')).length===1&&(await p.$$('.sc a i')).length===1);
c('links open in a new tab safely',(await p.$$eval('.sc a',a=>a.every(x=>x.target==='_blank'&&/noopener/.test(x.rel)&&x.href.startsWith('https://'))))===true);
c('section is below the other content',await p.evaluate(()=>{const s=document.querySelector('.sc').getBoundingClientRect().top,h=document.querySelector('h1').getBoundingClientRect().top;return s>h}));
SOC={...SOC,fb:'https://www.facebook.com/share/1AbCdEf/'};await p.goto(U);await p.waitForSelector('.sc');t=await p.innerText('.sc a');c('Facebook share address shows just the name',/Facebook/.test(await p.innerText('.sc'))&&!/share/i.test(await p.innerText('.sc')));
SOC={...SOC,fb:'',yt:''};await p.goto(U);await p.waitForSelector('.sc');t=await p.innerText('#app');
c('only Instagram: says Instagram',/Why not visit our Instagram while you wait\?/.test(t));
SOC=null;await p.goto(U);await p.waitForTimeout(800);t=await p.innerText('#app');
c('no links: plain wording and no section',/No games or changing rooms allocated yet\. Check back soon, or keep this page open\./.test(t)&&!(await p.$('.sc')));
SOC={fb:'https://www.facebook.com/ivybridgerfc',ig:'',yt:'https://www.youtube.com/@ivybridgerfc',lv:{},ids:{fb:'5c1a0001',ig:'5c1a0002',yt:'5c1a0003'}};MODE='full';
await p.goto(U);await p.waitForSelector('.chips');t=await p.innerText('#app');
c('with allocations the socials are still at the bottom',(await p.$$('.sc a')).length===2&&/FOLLOW US/.test(t)&&!/No games or changing rooms/.test(t));
// Admin upload
const a=await ctx.newPage();await a.route('https://t.test/**',async r=>{const q=r.request();const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:{...q.headers(),cookie:ck},body:q.method()==='GET'?undefined:q.postDataBuffer()}),env,cx);r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})});
const aerr=[];a.on('pageerror',e=>aerr.push(e.message));
await a.goto('https://t.test/admin#system/social');await a.waitForSelector('#og-social',{state:'visible'});
c('Admin shows the three rows',(await a.$$('#og-social .lcr')).length===3);
await a.setInputFiles('#slf',{name:'ig.png',mimeType:'image/png',buffer:Buffer.concat([png])});
await a.waitForTimeout(100);
// real upload path: click Upload then set files on the hidden input
await a.click('#og-social [data-k=ig] [data-sl=up]',{timeout:4000}).catch(()=>{});
await a.setInputFiles('#slf',{name:'ig.png',mimeType:'image/png',buffer:png});
await a.waitForFunction(()=>/Logo saved|too big|not a|Could not/.test(document.querySelector('#og-social [data-k=ig] .slm').textContent),null,{timeout:8000});
c('upload is saved and previewed',/Logo saved/.test(await a.innerText('#og-social [data-k=ig] .slm'))&&await a.isVisible('#og-social [data-k=ig] .slp')&&await a.isVisible('#og-social [data-k=ig] [data-sl=rm]'));
await a.click('#og-social [data-k=ig] [data-sl=rm]');await a.waitForFunction(()=>/Logo removed/.test(document.querySelector('#og-social [data-k=ig] .slm').textContent),null,{timeout:5000});
c('logo can be removed',!(await a.isVisible('#og-social [data-k=ig] .slp')));
c('no page errors',errs.length===0&&aerr.length===0);if(errs.length||aerr.length)console.log(errs.concat(aerr).join('|'));
await b.close();console.log(`x_social: ${ok} passed, ${bad} failed`);process.exit(bad?1:0)})();
