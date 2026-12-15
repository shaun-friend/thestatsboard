// v3.98.3: Is it ready? folds completed checks away.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;const c=(n,x)=>{if(!x){bad++;console.log('FAIL',n)}};
const html0=require('fs').readFileSync(__dirname+'/x_admin.html','utf8');
async function run(st){const html=html0.replace('var P={"pc":"","msg":false,"loc":0};','var P={"pc":"PL21 0LR","msg":true,"loc":3};');const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route('https://thestatsboard.co.uk/**',r=>{const u=r.request().url();if(u.includes('/api/pitch/status'))return r.fulfill({json:Object.assign({ok:true,today:{date:'2026-12-15',n:0},next:{date:'2026-12-20',n:0}},st)});if(u.endsWith('/admin'))return r.fulfill({contentType:'text/html',body:html});return r.fulfill({json:{}})});
await p.goto('https://thestatsboard.co.uk/admin#pitch');await p.waitForTimeout(800);return {p,errs}}
const all={pin:true,pitches:6,rooms:6,logo:true};
let {p,errs}=await run(all);
const sum=await p.textContent('#rdy > details > summary');
c('no page errors',errs.length===0);
c('one folded line when all done',/checks done/.test(sum||'')&&(await p.$$('#rdy .rd')).length>0&&!(await p.isVisible('#rdy .rd')));
await p.click('#rdy > details > summary');await p.waitForTimeout(150);
c('opens to show the list',await p.isVisible('#rdy .rd'));
await p.close();
({p,errs}=await run({pin:true,pitches:6,rooms:6,logo:false}));
const txt=await p.textContent('#rdy');
c('missing check is shown',/Club logo/.test(txt)&&await p.isVisible('#rdy > .rd'));
c('completed are folded under Show completed',/Show completed \(\d\)/.test(txt)&&(await p.$$('#rdy > .rd')).length===1);
c('quickly-changes note folded',!(await p.isVisible('#s-pitch .nb details:last-of-type .pmb')));
await p.close();await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();
