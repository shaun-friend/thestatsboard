// v3.94.1: TV pitch allocation page, the crests and team names sit centred in the Fixture column.
// Usage: NODE_PATH=$(npm root -g) node x_fxcentre.cjs <worker.mjs>
const {chromium}=require('playwright');const path=require('path');
const crest=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
(async()=>{
 const w=(await import(path.resolve(process.argv[2]))).default;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'}).format(new Date());
 const env={CLUB_PIN:'1',FIXTURES_PIN:'2',ENV_LABEL:''};const ctxw={waitUntil(){}};
 globalThis.fetch=async()=>({ok:false,status:404,text:async()=>''});
 const page=await (await w.fetch(new Request('https://t.test/pitch-and-changing-room-allocation'),env,ctxw)).text();
 const opp={id:'5',n:'Torquay Athletic'};
 const D={v:'x',club:'Ivybridge Rugby Club',welcome:'',crest:'11039',date:today,at:1,locs:[],rows:[
  {age:'U8',pitch:'Pitch 2 (Bottom)',home:['6'],away:[],ko:'10:30',opp},
  {age:'U10',pitch:'Rutt Pitch 1',home:['6'],away:[],ko:'10:30',opp},
  {age:'U12',pitch:'Rutt Pitch 2',home:['4'],away:['5'],ko:'10:30',opp},
  {age:'U16',pitch:'AGP',home:['1','2'],away:['3'],ko:'11:00',opp:{id:'6',n:'A Very Long Opposition Name RFC'}}]};
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.route('https://t.test/**',async r=>{const u=new URL(r.request().url());
  if(u.pathname==='/api/pitch')return r.fulfill({json:D});
  if(u.pathname==='/api/crest')return r.fulfill({body:crest,contentType:'image/png'});
  if(u.pathname===('/pitch-and-changing-room-allocation'))return r.fulfill({body:page,contentType:'text/html'});
  return r.fulfill({status:404,body:''})});
 await p.goto('https://t.test/pitch-and-changing-room-allocation');await p.waitForSelector('.fx');await p.waitForTimeout(1200);
 const m=await p.evaluate(()=>[...document.querySelectorAll('tbody tr')].map(tr=>{const td=tr.children[1],fx=td.querySelector('.fx'),cr=fx.querySelectorAll('.cr'),t=td.getBoundingClientRect();
  const kids=[...fx.querySelectorAll('.cr,.fit')].map(e=>e.getBoundingClientRect());
  let l=Infinity,r=-Infinity;kids.forEach(k=>{if(k.width>0){l=Math.min(l,k.left);r=Math.max(r,k.right)}});
  const v=fx.querySelector('u').getBoundingClientRect();
  return {cell:[Math.round(t.left),Math.round(t.right)],group:[Math.round(l),Math.round(r)],leftGap:Math.round(l-t.left),rightGap:Math.round(t.right-r),vOffset:Math.round((v.left+v.width/2)-(t.left+t.width/2))}}));
 let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
 c('four rows drawn',m.length===4);
 m.forEach((r,i)=>{c('row '+i+' left and right gaps match (within 2px)',Math.abs(r.leftGap-r.rightGap)<=2);c('row '+i+' group inside the cell',r.leftGap>=0&&r.rightGap>=0)});
 const clip=await p.evaluate(()=>[...document.querySelectorAll('.fx .fit')].filter(f=>f.scrollWidth>f.clientWidth+1).length);
 c('no team name is clipped',clip===0);
 console.log(ok+' passed, '+bad+' failed');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
