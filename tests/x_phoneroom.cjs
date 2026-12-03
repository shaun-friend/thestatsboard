// v3.95.2: phone view team card, the changing room numbers sit level when one team name wraps further than the other.
// Usage: NODE_PATH=$(npm root -g) node x_phoneroom.cjs <worker.mjs>
const {chromium}=require('playwright');const path=require('path');
const crest=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
(async()=>{
 const w=(await import(path.resolve(process.argv[2]))).default;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(new Date());
 const env={CLUB_PIN:'1',FIXTURES_PIN:'2',ENV_LABEL:''};const ctxw={waitUntil(){}};
 globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
 const page=await (await w.fetch(new Request('https://t.test/pitch-and-changing-room-allocation/phone'),env,ctxw)).text();
 const mk=(n)=>({id:'5',n});
 const D={v:'x',club:'Ivybridge Rugby Club',welcome:'',crest:'11039',date:today,at:1,locs:[],rows:[
  {age:'U12',pitch:'Rutt Pitch 2',home:['4'],away:['5'],ko:'10:30',opp:mk('Torquay Athletic')},
  {age:'U14',pitch:'AGP',home:['1'],away:['2'],ko:'11:00',opp:mk('Newton Abbot Rugby Football Club Youth Section')}]};
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
 await p.route('https://t.test/**',async r=>{const u=new URL(r.request().url());
  if(u.pathname==='/api/pitch')return r.fulfill({json:D});
  if(u.pathname==='/api/crest')return r.fulfill({body:crest,contentType:'image/png'});
  if(u.pathname==='/pitch-and-changing-room-allocation/phone')return r.fulfill({body:page,contentType:'text/html'});
  return r.fulfill({status:404,body:''})});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://t.test/pitch-and-changing-room-allocation/phone');await p.waitForSelector('.chips button');
 for(const age of ['U12','U14']){
  await p.click('.chips button:has-text("'+age+'")');await p.waitForSelector('.kv');await p.waitForTimeout(200);
  const m=await p.evaluate(()=>[...document.querySelectorAll('.kv > div')].map(d=>{const b=d.querySelector('b').getBoundingClientRect(),s=d.querySelector('small').getBoundingClientRect(),r=d.getBoundingClientRect();return{bTop:Math.round(b.top),bBottom:Math.round(b.bottom),boxBottom:Math.round(r.bottom),sTop:Math.round(s.top),boxTop:Math.round(r.top)}}));
  c(age+': four boxes',m.length===4);
  c(age+': pitch and kick-off values level',m[0].bTop===m[1].bTop);
  c(age+': changing room numbers level',m[2].bTop===m[3].bTop);
  c(age+': each number sits at the bottom of its box',m.every(x=>x.boxBottom-x.bBottom<=12));
  c(age+': each label stays at the top of its box',m.every(x=>x.sTop-x.boxTop<=12));
 }
 c('no page errors',errs.length===0);if(errs.length)console.log(errs.join('\n'));
 console.log(ok+' passed, '+bad+' failed');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
