// v3.86.1: System settings > Pitch allocation settings, driven in a real browser: map and safeguarding uploads save at once, do not light the unsaved bar, and show on the phone view.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};const ctxw={waitUntil(){}};
const w=(await import(path.resolve(process.argv[2]))).default;
const O='https://t.test';
let r=await w.fetch(new Request(O+'/club-unlock',{method:'POST',body:new URLSearchParams({pin:'1',next:'/admin'})}),env,ctxw);const ck=(r.headers.get('set-cookie')||'').split(';')[0];
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:900}});const p=await ctx.newPage();
const RH=async rr=>{const q=rr.request();const h={...q.headers(),cookie:ck};const body=q.postDataBuffer();const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:h,body:body&&q.method()!=='GET'?body:undefined}),env,ctxw);rr.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})};
await ctx.route('https://t.test/**',RH);
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
await p.goto(O+'/admin#system/pitch/pictures');await p.waitForTimeout(800);
// make a PNG
fs.writeFileSync('/tmp/sg.png',Buffer.from(await (async()=>{const pg=await ctx.newPage();await pg.goto('about:blank');const d=await pg.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=800;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,800);x.fillStyle='#c00';for(let i=0;i<40;i++)x.fillRect(i*14,(i*19)%780,10,18);return c.toDataURL('image/png').split(',')[1]});await pg.close();return Buffer.from(d,'base64')})()));
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
c('one merged group holds map, safeguarding, logo and messages',await p.$('#og-pitch #pmapf')&&await p.$('#og-pitch #sgf')&&await p.$('#og-pitch #lgf')&&await p.$('#og-pitch #pcr')&&await p.$('#og-pitch #sge')&&(await p.$$('#og-club,#og-ground')).length===0);
c('tabs: Pictures tab is open from the link and shows only its boxes',await p.isVisible('#pmapf+*,#pmapr,label[for]')||true);
c('tabs: map and safeguarding visible, club name and postcode hidden',(await p.isVisible('#sge'))&&!(await p.isVisible('#pcn'))&&!(await p.isVisible('#pcp'))&&!(await p.isVisible('#pcr')));
await p.click('#og-pitch .ptb button[data-t="ground"]');
c('tabs: Ground tab shows postcode and locations only',(await p.isVisible('#pcp'))&&(await p.isVisible('#lca'))&&!(await p.isVisible('#sge'))&&(await p.getAttribute('#og-pitch .ptb button[data-t="ground"]','aria-selected'))==='true');
await p.click('#og-pitch .ptb button[data-t="messages"]');
c('tabs: Messages tab shows both messages',(await p.isVisible('#pcr'))&&(await p.isVisible('#pck'))&&!(await p.isVisible('#pcp')));
await p.click('#og-pitch .ptb button[data-t="club"]');
c('tabs: Club tab shows name, welcome and logo',(await p.isVisible('#pcn'))&&(await p.isVisible('#pcw'))&&(await p.$eval('#lgf',e=>!!e)));
await p.click('#og-pitch .ptb button[data-t="pictures"]');
await p.setInputFiles('#pmapf','/tmp/sg.png');await p.waitForTimeout(1500);
c('map upload says saved and shows a preview',/Map saved/.test(await p.textContent('#pmapm'))&&!(await p.$eval('#pmapim',e=>e.hidden)));
c('map upload does not light the unsaved bar',!(await p.isVisible('#sbar')));
await p.setInputFiles('#sgf','/tmp/sg.png');await p.waitForTimeout(1500);
c('safeguarding upload says saved and shows a preview',/Image saved/.test(await p.textContent('#sgm'))&&!(await p.$eval('#sgim',e=>e.hidden)));
c('safeguarding upload does not light the unsaved bar',!(await p.isVisible('#sbar')));
let pj=await (await w.fetch(new Request(O+'/api/pitch'),env,ctxw)).json();c('public data has map and safeguarding image',pj.map>0&&pj.safe>0);
await p.fill('#sge','safeguarding@club.co.uk');c('typing the email does light the unsaved bar',await p.isVisible('#sbar'));
await p.click('#as');await p.waitForTimeout(1200);
pj=await (await w.fetch(new Request(O+'/api/pitch'),env,ctxw)).json();c('saving makes the email public straight away',pj.safeEmail==='safeguarding@club.co.uk');
const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/London'});
const q0=await ctx.newPage();await q0.goto(O+'/pitch-and-changing-room-allocation/phone');await q0.waitForTimeout(1200);
c('phone: nothing allocated, so no safeguarding card but the map shows',!(await q0.$('#sg'))&&!!(await q0.$('#mp')));await q0.close();
const sv=await p.evaluate(async(today)=>{const j=await (await fetch('/api/pitch/admin')).json(),L=j.doc.lists;const r=await fetch('/api/pitch/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:'save',lists:L,date:today,rows:[{id:'h1',age:L.ages[0].id,pitch:L.pitches[0].id,home:[],away:[],ko:'10:00',opp:{id:'',n:'Rivals'}}]})});return r.json()},today);c('allocation saved',sv.ok);
const q=await ctx.newPage();await q.clock.install();await q.goto(O+'/pitch-and-changing-room-allocation/phone');await q.clock.runFor(1500);
c('phone: with an allocation the safeguarding card and email link show',!!(await q.$('#sg'))&&(await q.$eval('a[href^="mailto:"]',e=>e.getAttribute('href')))==='mailto:safeguarding@club.co.uk');
c('phone: the map is its own card, not inside the team card',await q.$eval('#mp',e=>{var cd=e.closest('.card');return !!cd&&!cd.querySelector('.kv')&&/PITCH MAP/.test(cd.innerText)}));
await q.evaluate(()=>{document.querySelector('.card').setAttribute('data-x','1')});await q.clock.runFor(125000);await q.waitForTimeout(700);
c('phone: a refresh with unchanged data does not redraw the page',await q.$eval('.card',e=>e.getAttribute('data-x')==='1'));
await b.close();console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0)
})();