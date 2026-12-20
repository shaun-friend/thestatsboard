// v3.99.8: weekend scores strip on the Fixtures TV board (needs w/around_sat*.html from t_v35)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();let bad=0,n=0;const c=(m,x)=>{n++;if(!x){bad++;console.log('FAIL',m)}};
const open=async(f,vp,light)=>{const p=await b.newPage({viewport:vp});let h=fs.readFileSync(f,'utf8');if(light)h=h.replace('<body class="dark"','<body class="light"');await p.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());fs.writeFileSync('w/_ar.html',h);await p.goto('file://'+process.cwd()+'/w/_ar.html');await p.waitForTimeout(1800);return p};
for(const vp of [{width:1920,height:1080},{width:1280,height:720}]){
 const p=await open('w/around_sat_secs.html',vp);const tag=vp.width+'';
 const g=await p.evaluate(()=>{const r=e=>e?e.getBoundingClientRect():null,q=s=>document.querySelector(s),arn=q('.arn'),sep=q('.arw'),ftl=q('.ftl'),cols=q('.cols');
  const vis=[...document.querySelectorAll('.ap.on .ag')];const cut=[...document.querySelectorAll('.ap.on .ag span')].filter(s=>s.scrollWidth>s.clientWidth+1).map(s=>s.textContent);
  const lastRow=[...document.querySelectorAll('.fx')].map(x=>r(x).bottom).reduce((a,x)=>Math.max(a,x),0);
  return {arn:r(arn),arw:r(sep),ftl:r(ftl),n:vis.length,cut,lastRow,pg:q('#apg').textContent,bw:getComputedStyle(sep).borderTopWidth,H:innerHeight,txt:q('.abar').textContent}});
 c(tag+' six games on page 1',g.n===6,g.n);c(tag+' heading and page count',/This weekend's scores around the league/.test(g.txt)&&/Page 1 of 2/.test(g.pg),g.txt);
 c(tag+' no club name cut short',g.cut.length===0,g.cut.join('|'));
 c(tag+' separator line above the strip',parseFloat(g.bw)>0&&g.arw.top<g.arn.top,g.bw);
 c(tag+' fixture rows end above the separator',g.lastRow<=g.arw.top+1,g.lastRow+' '+g.arw.top);
 c(tag+' strip stays above the footer line',g.arn.bottom<=g.ftl.top+1,g.arn.bottom+' '+g.ftl.top);
 c(tag+' strip inside the screen',g.arn.bottom<=g.H,g.arn.bottom);
 await p.waitForTimeout(vp.width===1920?4200:4200);
 const g2=await p.evaluate(()=>({n:document.querySelectorAll('.ap.on .ag').length,pg:document.querySelector('#apg').textContent,txt:document.querySelector('.ap.on').innerText}));
 c(tag+' page 2 after its share of the seconds (10 s / 2 pages = 5 s)',g2.n===3&&/Page 2 of 2/.test(g2.pg),JSON.stringify(g2));
 if(vp.width===1920)await p.screenshot({path:'w/around_p2.png'});await p.close()}
{const p=await open('w/around_sat.html',{width:1920,height:1080});await p.waitForTimeout(500);await p.screenshot({path:'w/around_p1.png'});
 const wait=await p.evaluate(()=>document.querySelector('.arn').getAttribute('data-secs'));c('no seconds passed: still pages (7 s each)',wait==='0');await p.close()}
{const p=await open('w/around_sat_secs.html',{width:1920,height:1080},true);await p.screenshot({path:'w/around_light.png'});const col=await p.evaluate(()=>getComputedStyle(document.querySelector('.abar')).backgroundColor);c('light theme band colour',col==='rgb(27, 154, 76)',col);await p.close()}
{const p=await open('w/around_sat_secs.html',{width:790,height:474});await p.waitForTimeout(2600);await p.screenshot({path:'w/around_small.png'});
 const sm=await p.evaluate(()=>[...document.querySelectorAll('.ap.on .ag span')].map(s=>{const r=s.getBoundingClientRect(),cs=getComputedStyle(s);return {t:s.textContent,w:r.width,o:cs.opacity,v:cs.visibility,tf:getComputedStyle(s.parentNode).transform}}));
 c('small window: 12 names present and none hidden or flipped',sm.length===12&&sm.every(x=>x.t.trim()&&x.w>0&&x.v==='visible'&&(x.tf==='none'||x.tf==='matrix(1, 0, 0, 1, 0, 0)')),JSON.stringify(sm.slice(0,2)));
 c('small window: no 3D transform left on the strip',!(await p.evaluate(()=>!!document.querySelector('.arn [style*="perspective"]')||getComputedStyle(document.querySelector('.ag')).perspective!=='none')));await p.close()}
await b.close();console.log(bad?bad+' FAILED':n+' ok, 0 failed');process.exit(bad?1:0)})();
