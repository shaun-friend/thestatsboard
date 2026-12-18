// v3.99.0: Admin TV rotation: Top scorers row (10 or 15 rows) and the eye Preview. Needs w/tv_admin.html. Prints "ALL OK" last.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(n,c)=>{if(!c){bad++;console.log('FAIL',n)}};
let html=fs.readFileSync('w/tv_admin.html','utf8');
const m=html.match(/var TVI=(\{.*\});/);const T=JSON.parse(m[1]);
T.groups.find(g=>g.key==='11039').items=[{page:'fixtures',secs:20,on:true},{page:'scorers',secs:20,on:true,n:10}];
html=html.replace(m[0],'var TVI='+JSON.stringify(T)+';');
for(const [W,H] of [[1280,1000],[390,844]]){
const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));let posted=null;const frames=[];
await p.route('**/*',r=>{const rq=r.request(),u=rq.url();
 if(u==='https://sb.test/admin')return r.fulfill({status:200,contentType:'text/html',body:html});
 if(u.includes('/api/admin')&&rq.method()==='POST'){posted=JSON.parse(rq.postData());return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true,"label":"now"}'})}
 if(u.includes('/scorers-tv')||u.includes('view=')){frames.push(u);return r.fulfill({status:200,contentType:'text/html',body:'<html><body style="margin:0;background:#123"><h1 style="color:#fff;font-size:120px">PREVIEW</h1></body></html>'})}
 if(u.includes('/api/crest'))return r.fulfill({status:404,body:'no'});
 r.fulfill({status:200,contentType:'application/json',body:'{}'})});
await p.goto('https://sb.test/admin#tv');await p.waitForTimeout(400);
const g1=p.locator('.tvg').nth(1);
ck(W+' every row has an eye',await g1.locator('.tvr .tveye').count()===2);
ck(W+' the scorers row has Rows 10 and 15, 10 selected',await g1.locator('.tvrw .tvb').count()===2&&(await g1.locator('.tvrw .tvsel').innerText())==='10');
ck(W+' no preview yet',await g1.locator('.tvpv').count()===0);
await g1.locator('.tvr').nth(1).locator('.tveye').click();await p.waitForTimeout(400);
ck(W+' the eye opens a preview under that row',await g1.locator('.tvpv').count()===1&&await g1.locator('.tvpv iframe').count()===1);
const src=await g1.locator('.tvpv iframe').getAttribute('src');
ck(W+' preview is the scorers page for this team with 10 rows',/\/scorers-tv\?team=11039&n=10/.test(src),src);
ck(W+' the page is not marked as changed by opening a preview',await p.locator('#dirty').isHidden());
const box=await g1.locator('.tvpb').boundingBox(),fr=await g1.locator('.tvpv iframe').boundingBox();
ck(W+' the frame is scaled to fit the panel (16:9, no overflow)',box&&fr&&Math.abs(box.width/box.height-16/9)<0.05&&fr.width<=box.width+1&&fr.height<=box.height+1,JSON.stringify([box,fr]));
ck(W+' Open full screen links to the same page',(await g1.locator('.tvpv a').getAttribute('href'))===src);
await g1.locator('.tvrw .tvb',{hasText:'15'}).click();await p.waitForTimeout(300);
ck(W+' choosing 15 marks the page changed and the preview follows',await p.locator('#dirty').isVisible()&&/n=15/.test(await g1.locator('.tvpv iframe').getAttribute('src'))&&(await g1.locator('.tvrw .tvsel').innerText())==='15');
await g1.locator('.tvr').nth(0).locator('.tveye').click();await p.waitForTimeout(300);
ck(W+' two previews can be open at once',await g1.locator('.tvpv').count()===2);
await p.screenshot({path:'/tmp/vis/x_scorers_admin_'+(W===1280?'desktop':'phone')+'.png',fullPage:true});
await g1.locator('.tvpv .tvpc').first().click();await p.waitForTimeout(200);
ck(W+' Close shuts one',await g1.locator('.tvpv').count()===1);
await g1.locator('.tvr').nth(1).locator('.tveye').click();await p.waitForTimeout(200);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button,.btn')].find(x=>/Save changes/.test(x.textContent));if(b)b.click()});await p.waitForTimeout(500);
const sc=posted&&posted.tv&&posted.tv.items.find(x=>x.page==='scorers');
ck(W+' Save sends n=15 for the scorers row',!!sc&&sc.n===15,JSON.stringify(posted&&posted.tv&&posted.tv.items));
ck(W+' no page errors',errs.length===0,errs.join('|'));
await p.close()}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();
