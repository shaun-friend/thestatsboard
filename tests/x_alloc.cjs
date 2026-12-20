// v3.97.0: fixtures team page layout and flow (empty day, Date options, Cancel and red Remove, phone rows, room share confirm).
const {chromium}=require('playwright');const path=require('path');
const crest=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
(async()=>{
let store={},meta={};const kv={get:async(k,o)=>{const v=store[k];return v==null?null:(o&&o.type==='json'?JSON.parse(v):v)},getWithMetadata:async k=>({value:store[k]==null?null:store[k],metadata:meta[k]||null}),put:async(k,v,o)=>{store[k]=v;if(o&&o.metadata)meta[k]=o.metadata},delete:async k=>{delete store[k]}};
globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
const env={CLUB_PIN:'1',FIXTURES_PIN:'2',SETTINGS:kv,ENV_LABEL:''};const ctxw={waitUntil(){}};
const w=(await import(path.resolve(process.argv[2]))).default;
const NEXT=(()=>{const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'});let d=new Date();for(let i=0;i<8;i++){d=new Date(d.getTime()+864e5);if(new Date(f.format(d)+'T12:00:00Z').getUTCDay()===0)return f.format(d)}})();
const r0=await w.fetch(new Request('https://t.test/pitch-and-changing-room-allocation/unlock',{method:'POST',body:new URLSearchParams({pin:'2'})}),env,ctxw);const ck=r0.headers.get('Set-Cookie').split(';')[0];
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});const p=await ctx.newPage();
const RH=async r=>{const q=r.request(),u=new URL(q.url());
 if(u.pathname==='/api/crest')return r.fulfill({body:crest,contentType:'image/png'});
 if(u.pathname==='/api/builder/search')return r.fulfill({json:{teams:[{id:'1',name:'Newton Abbot'},{id:'2',name:'Newton Abbot II'},{id:'3',name:'Newton Abbot U16'},{id:'4',name:'Kingsbridge 1XV'}]}});
 const h={...q.headers(),cookie:ck};const body=q.postDataBuffer();
 const res=await w.fetch(new Request(q.url(),{method:q.method(),headers:h,body:body&&q.method()!=='GET'?body:undefined}),env,ctxw);
 r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})};await p.route('https://t.test/**',RH);
const errs=[];p.on('pageerror',e=>errs.push(e.message));


const addg=async()=>{const d=await p.$('.ed [data-ok]');if(d)await p.click('.ed [data-ok]');await p.click('#ad')};
await p.goto('https://t.test/pitch-and-changing-room-allocation/manage');await p.waitForSelector('#ad');
c('empty day: start card with both choices',/Nothing set up for/.test(await p.innerText('#app'))&&!!(await p.$('#cp'))&&!!(await p.$('#ad')));
c('Copy last week is off when nothing is published',await p.$eval('#cp',e=>e.disabled));
await p.click('#do');
const mi=await p.$$eval('.dm button',a=>a.map(x=>x.firstChild.textContent.trim()));
c('Date options holds Change date and Copy last week on an empty day, with + New date beside it',mi.join('|')==='Change date|Copy last week'&&/\+ New date/.test(await p.innerText('#nd')));
await p.click('#do');
await p.click('#ad');
c('a new game offers Cancel, not Remove game',/Cancel/.test(await p.innerText('.ea'))&&!/Remove game/.test(await p.innerText('.ea')));
await p.selectOption('.ed select[data-f="age"]',{label:'U7'});await p.selectOption('.ed select[data-f="ko"]',{label:'10:30'});await p.selectOption('.ed select[data-f="pitch"]',{label:'Pitch 1'});
await p.click('.ed label:has(input[data-k="home"][value="c1"])');await p.click('.ed [data-ok]');
c('Done closes the game and shows it as a table row',(await p.$$('.gx')).length===1&&(await p.$$('.ed')).length===0);
await p.click('.gx button[data-ex]');
c('Edit shows a solid red Remove game button the same size as Done',await p.evaluate(()=>{const a=document.querySelector('.ed .bt.rd'),b=document.querySelector('.ed [data-ok]');if(!a||!b)return false;const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return /Remove game/.test(a.textContent)&&Math.abs(x.width-y.width)<2&&Math.abs(x.height-y.height)<2&&getComputedStyle(a).backgroundColor==='rgb(200, 69, 76)'}));
await p.click('.ed [data-ok]');
c('the day now has Move and Delete in Date options',await (async()=>{await p.click('#do');const t=await p.innerText('.dm');await p.click('#do');return /Move to another date/.test(t)&&/Delete this day/.test(t)})());
// two games, same room, different times: amber, asks, No leaves it alone
await p.click('#ad');await p.selectOption('.ed select[data-f="age"]',{label:'U9'});await p.selectOption('.ed select[data-f="ko"]',{label:'10:00'});
await p.click('.ed label:has(input[data-k="home"][value="c1"])');
c('ask names the room and the team',/Changing room 1 is also used by U7\. Share it with them\?/.test(await p.innerText('.cf')));
await p.click('.cf [data-cn]');
c('No keeps the room unticked',!(await p.$eval('.ed input[data-k="home"][value="c1"]',e=>e.checked)));
await p.click('.ed label:has(input[data-k="home"][value="c1"])');await p.click('.cf [data-cy]');
c('Yes shares it and the amber note says so',/Changing room 1 is also used by U7\. It will show as shared\./.test(await p.innerText('.ed')));
await p.click('.ed [data-ok]');
// removing the sharing game clears the shared flag by itself
await p.click('.gx[data-g="1"] button[data-del]').catch(async()=>{await p.click('button[data-del]')});
c('removing a game removes it from the table',(await p.$$('.gx')).length===1);
// opposition quick pick: a club already playing today is offered on the next game
await p.click('.gx button[data-ex]');await p.fill('.ed input[data-q]','new');await p.waitForSelector('.ed button[data-pk]');await p.click('.ed button[data-pk]');await p.click('.ed [data-ok]');
await p.click('#ad');await p.waitForSelector('.ed');
c('a club already playing today is offered as a quick pick',(await p.$$('.ocp button')).length===1&&(await p.innerText('.ocp')).trim().length>2);
const qn=(await p.innerText('.ocp')).replace(/^[A-Z]{1,3}\s+/,'').trim();await p.click('.ocp button');
c('tapping it sets the opposition',(await p.innerText('.ed .fxc')).includes(qn)&&/Ivybridge v/.test(await p.innerText('.ed .fxc')));
await p.click('.ed [data-cx]');
// Change date lists upcoming days that are set up
await p.click('#sv');await p.waitForFunction(()=>/Saved/.test(document.getElementById('sv').textContent));
await p.click('#do');await p.click('.dm #dt');
c('Change date lists the upcoming days that are set up, with game counts',(await p.$$('.dl button')).length>=1&&/1 game/.test(await p.innerText('.dl'))&&(await p.$$('#cal')).length===0);
await p.click('#do',{timeout:1500}).catch(()=>{});
c('the all-allocations calendar starts folded away',(await p.$$('#ov')).length===0&&(await p.$$('#ovt')).length===1);
c('the editor keeps clear of the fixed bottom bar when scrolled to',await p.evaluate(()=>{const e=document.querySelector('.ed');return !e||parseFloat(getComputedStyle(e).scrollMarginBottom)>=100}));
// phone layout: one-line rows that open in place
await p.setViewportSize({width:390,height:900});await p.waitForTimeout(300);
c('phone shows tidy rows, not the table',(await p.$$('.gt')).length===0&&(await p.$$('.gn .hd2')).length===1);
await p.click('.gn .hd2');c('a phone row opens in place',(await p.$$('.gn .op2 .ed')).length===1);
c('no sideways scroll on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
c('no page errors',errs.length===0);if(errs.length)console.log(errs.join('\n'));
await b.close();console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0)})();
