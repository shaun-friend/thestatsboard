const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;const c=(n,x)=>{if(!x){bad++;console.log('FAIL',n)}};
const html=require('fs').readFileSync(__dirname+'/x_admin.html','utf8');
async function open(w,h,hash){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route('https://thestatsboard.co.uk/**',r=>{const u=r.request().url();if(u.includes('/api/usage'))return r.fulfill({json:{perDay:[{d:'x',people:'30'}],tvDay:[{d:'x',screens:'5'}]}});return r.fulfill({contentType:'text/html',body:html})});
await p.goto('https://thestatsboard.co.uk/admin'+(hash||''));await p.waitForTimeout(500);return {p,errs}}
// desktop
let {p,errs}=await open(1280,900);
c('no page errors',errs.length===0);
c('desktop opens on Overview',await p.isVisible('#s-home')&&!(await p.isVisible('#s-system')));
c('overview shows visitors and screens',(await p.textContent('#ovp'))==='30'&&(await p.textContent('#ovs'))==='5');
await p.click('.adn a[data-s="system"]');await p.waitForTimeout(200);
c('menu opens System settings only',await p.isVisible('#s-system')&&!(await p.isVisible('#s-home'))&&(await p.getAttribute('.adn a[data-s="system"]','class')).includes('on'));
c('system settings has separate cards',JSON.stringify(await p.$$eval('#s-system .og',a=>a.map(e=>e.id)))===JSON.stringify(['og-pitch','og-signin','og-mc','og-bf','og-cnt','og-social','og-th']));
c('save bar hidden at first',!(await p.isVisible('#sbar')));
await p.click('.adn a[data-s="audit"]');await p.waitForTimeout(150);await p.selectOption('#auk','Picture');await p.fill('#auf','2026-11-01');await p.fill('#aut','2026-11-30');await p.waitForTimeout(150);c('audit filters do not light the Save bar',!(await p.isVisible('#sbar'))&&await p.isHidden('#dirty'));await p.click('.adn a[data-s="system"]');await p.waitForTimeout(150);
c('menu order',JSON.stringify(await p.$$eval('.adn a[data-s]',a=>a.map(x=>x.dataset.s)))===JSON.stringify(['home','teams','paired','pitch','notices','tv','audit','status','data','system']));
c('system settings: only the Pitch allocation group is on screen at first',await p.isVisible('#og-pitch')&&!(await p.isVisible('#og-signin'))&&!(await p.isVisible('#og-mc'))&&!(await p.isVisible('#og-th')));
await p.click('#sgb button[data-g="mc"]');await p.waitForTimeout(200);
c('system settings: choosing Match Centre swaps the group and the hash',await p.isVisible('#og-mc')&&!(await p.isVisible('#og-pitch'))&&(await p.getAttribute('#sgb button[data-g="mc"]','aria-selected'))==='true'&&/#system\/mc/.test(await p.evaluate(()=>location.hash)));
await p.click('#fa+span');await p.waitForTimeout(100);
c('unsaved marker after a change',await p.isVisible('#sbar')&&await p.isVisible('#dirty')&&await p.isVisible('#dis'));
await p.screenshot({path:__dirname+'/x_admin_desktop.png'});
// every setting id still exists exactly once
for(const id of ['hon','ht','hu','ton','tt','tu','fa','fw','fc','fp','fb','fv','fs','pcn','pcw','pcp','lcl','lca','pcr','pck','mon','mpun','mex','mpin','as','am']){c('id '+id,(await p.$$('#'+id)).length===1)}
c('sections hold the right controls',await p.$('#og-mc #fa')&&await p.$('#s-data #fb')&&await p.$('#og-cnt #fv')&&await p.$('#s-status #mon')&&await p.$('#s-notices #ht')&&await p.$('#og-signin input[name="sd"]')&&await p.$('#og-pitch #pcn')&&await p.$('#og-pitch #pcp')&&await p.$('#og-pitch #pck'));
c('tools links present',(await p.$$eval('.adn a',a=>a.map(x=>x.getAttribute('href')))).filter(h=>['/usage','/docs','/matchday','/?view=teams'].includes(h)).length===4&&!(await p.$$eval('.adn a',a=>a.some(x=>x.getAttribute('href')==='/release-notes'))));
await p.close();
// phone
({p,errs}=await open(390,844));
c('phone: no page errors',errs.length===0);
c('phone opens on Overview',await p.isVisible('#s-home')&&await p.isVisible('#adn'));
c('phone: tabs are one row',await p.$eval('#adn',e=>e.scrollWidth>e.clientWidth&&getComputedStyle(e).flexDirection==='row'));
c('phone: no back link',(await p.$$('.sback')).length===0);
await p.click('.adn a[data-s="status"]');await p.waitForTimeout(200);
c('phone: tab switches section',await p.isVisible('#s-status')&&!(await p.isVisible('#s-home'))&&await p.isVisible('#adn'));
c('phone: save bar hidden until changed',!(await p.isVisible('#sbar')));
await p.click('.adn a[data-s="notices"]');await p.waitForTimeout(200);
c('phone: date boxes fit their card',await p.$$eval('#hu,#tu',a=>a.every(e=>{var r=e.getBoundingClientRect(),q=e.closest('.card,.nb,section').getBoundingClientRect();return r.right<=q.right+1&&r.width>0})));
await p.screenshot({path:__dirname+'/x_admin_phone.png'});
await p.close();
({p,errs}=await open(390,844,'#data'));
c('deep link opens the section',await p.isVisible('#s-data')&&await p.isVisible('#fb'));
await p.close();({p,errs}=await open(1280,900,'#system/pitch/ground'));c('group link opens System settings at that card',await p.isVisible('#s-system')&&await p.isVisible('#og-pitch #pcp'));
await p.close();({p,errs}=await open(1280,900,'#privacy'));c('old #privacy address opens the Counts card',await p.isVisible('#s-system')&&await p.isVisible('#og-cnt #fv'));
await p.close();({p,errs}=await open(1280,900,'#system/pitch/ground'));
await p.click('#og-pitch .ptb button[data-t="messages"]');
await p.fill('#pcr','**Hi** there'+String.fromCharCode(10)+'- one');
c('admin: message preview formats and counts',/<b>Hi<\/b>/.test(await p.innerHTML('#pcv'))&&/<li>one<\/li>/.test(await p.innerHTML('#pcv'))&&/of 1,000/.test(await p.textContent('#pcrc'))&&await p.isVisible('#sbar'));
await p.fill('#pck','');await p.click('button[data-fb="b"][data-t="pck"]');await p.click('button[data-fb="u"][data-t="pcr"]');
c('admin: toolbar buttons insert formatting',(await p.inputValue('#pck'))==='****'&&(await p.inputValue('#pcr')).endsWith('https://'));
await p.click('#og-pitch .ptb button[data-t="ground"]');
await p.click('#lca');await p.click('#lca');
await p.fill('#lcl .lcr:nth-child(1) .ln','Main ground');await p.fill('#lcl .lcr:nth-child(1) .lu','https://maps.app.goo.gl/x');await p.fill('#lcl .lcr:nth-child(2) .ln','Rutt pitches');
c('admin: locations list shows and hides places',/1 of 2 shown/.test(await p.textContent('#lcc'))&&/Shown/.test(await p.textContent('#lcl .lcr:nth-child(1) .lcs'))&&/Hidden/.test(await p.textContent('#lcl .lcr:nth-child(2) .lcs')));
await p.click('#lcl .lcr:nth-child(2) [data-lm="up"]');
c('admin: move up reorders',(await p.inputValue('#lcl .lcr:nth-child(1) .ln'))==='Rutt pitches');
await p.click('#lcl .lcr:nth-child(1) [data-lm="rm"]');
c('admin: remove deletes a place',(await p.$$('#lcl .lcr')).length===1);
for(let i=0;i<6;i++)await p.click('#lca',{timeout:4000}).catch(()=>{});
c('admin: at most five places',(await p.$$('#lcl .lcr')).length===5&&await p.$eval('#lca',b=>b.disabled));
await p.close();({p,errs}=await open(1280,900,'#pitch'));await p.waitForTimeout(600);{const tx=await p.textContent('#s-pitch');c('pitch page has fixtures button, collapsed TV/phone and checklist',/Open the fixtures page/.test(tx)&&/Is it ready\?/.test(tx)&&/Send instructions on WhatsApp/.test(tx)&&!(await p.$eval('#pmo',e=>e.open))&&!!(await p.$('#pwa'))&&!/Needs System settings/.test(tx));}

// Our teams (v3.29): rename, reorder, add (search then league), change league, remove, and Save sends the list
{
 const {p,errs}=await open(1280,900);let posted=null;
 await p.route('https://thestatsboard.co.uk/api/builder/search**',r=>r.fulfill({json:{teams:[{id:'555',name:'Plymouth Albion'},{id:'11039',name:'Ivybridge'},{id:'777',name:'Solo 777'},{id:'778',name:'Solo 778'}]}}));
 await p.route('https://thestatsboard.co.uk/api/builder/team**',r=>{if(/team=777|team=778/.test(r.request().url())){const id=/team=778/.test(r.request().url())?'778':'777';return r.fulfill({json:{team:id,name:'Solo '+id,leagues:[{competition:'1900',competitionName:'Only League',division:'90',divisionName:'Only Division'}]}})}return r.fulfill({json:{team:'555',name:'Plymouth Albion',leagues:[{competition:'1700',competitionName:'Regional 1',division:'80',divisionName:'Regional 1 South West'},{competition:'1800',competitionName:'Cup',division:'81',divisionName:'Cup Pool A'}]}})});
 await p.route('https://thestatsboard.co.uk/api/admin',r=>{posted=JSON.parse(r.request().postData());return r.fulfill({json:{ok:true,label:'now'}})});
 await p.route('https://thestatsboard.co.uk/api/crest**',r=>{if(/id=11039/.test(r.request().url()))return r.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64')});return r.fulfill({status:404,body:'no'})});
 await p.click('.adn a[data-s="teams"]');await p.waitForTimeout(200);
 c('teams: section opens',await p.isVisible('#s-teams')&&!(await p.isVisible('#s-home')));
 c('teams: four team cards',(await p.$$('#tml .tm')).length===4);
 c('teams: save bar hidden until changed',!(await p.isVisible('#sbar')));
 await p.fill('#tml .tm:nth-child(1) .tn','First XV');
 c('teams: renaming marks unsaved',await p.isVisible('#sbar')&&await p.isVisible('#dirty'));
 await p.click('#tml .tm:nth-child(2) .up');await p.waitForTimeout(100);
 c('teams: move up swaps order',(await p.$$eval('#tml .tn',a=>a.map(x=>x.value))).slice(0,2).join()==='The Vandals,First XV');
 c('teams: first card cannot move up',await p.$eval('#tml .tm:nth-child(1) .up',e=>e.disabled));
 await p.fill('#tq','alb');await p.click('#tgo');await p.waitForTimeout(200);
 c('teams: search results listed',(await p.$$('#tr .tsb')).length===4);
 await p.click('#tr .tsb[data-id="11039"]');await p.waitForTimeout(100);
 c('teams: a team already listed is refused',/already on the list/.test(await p.textContent('#tm1'))&&(await p.$$('#tp .tlg')).length===0);
 await p.click('#tr .tsb[data-id="555"]');await p.waitForTimeout(200);
 c('teams: the team list disappears once a team is chosen',(await p.$$('#tr .tsb')).length===0);
 c('teams: leagues offered',(await p.$$('#tp .tlg')).length===2);
 await p.click('#tp .tlg[data-k="0"]');await p.waitForTimeout(100);
 c('teams: no short label box',(await p.$$('#tml .ts')).length===0);
 c('teams: new team added with RFU name and league',(await p.$$('#tml .tm')).length===5&&(await p.$eval('#tml .tm:nth-child(5) .tn',e=>e.value))==='Plymouth Albion'&&/Regional 1 South West/.test(await p.textContent('#tml .tm:nth-child(5)')));
 await p.click('#tml .tm:nth-child(5) .ch');await p.waitForTimeout(200);
 await p.click('#tp .tlg[data-k="1"]');await p.waitForTimeout(100);
 c('teams: change league keeps the name, swaps the league',(await p.$$('#tml .tm')).length===5&&(await p.$eval('#tml .tm:nth-child(5) .tn',e=>e.value))==='Plymouth Albion'&&/Cup Pool A/.test(await p.textContent('#tml .tm:nth-child(5)')));
 // a team with a single league is added straight away; six is the most
 await p.fill('#tq','solo');await p.click('#tgo');await p.waitForTimeout(200);
 await p.click('#tr .tsb[data-id="777"]');await p.waitForTimeout(300);
 c('teams: a team with only one league is added without asking',(await p.$$('#tml .tm')).length===6&&/Only Division/.test(await p.textContent('#tml .tm:nth-child(6)'))&&(await p.$$('#tp .tlg')).length===0&&(await p.$$('#tr .tsb')).length===0);
 c('teams: at six the search is switched off and says so',await p.$eval('#tgo',e=>e.disabled)&&await p.$eval('#tq',e=>e.disabled)&&/Six teams can show/.test(await p.textContent('#tm1')));
 await p.click('#tml .tm:nth-child(6) .rm');await p.waitForTimeout(100);
 c('teams: removing one switches the search back on',!(await p.$eval('#tgo',e=>e.disabled)));
 await p.click('#tml .tm:nth-child(4) .rm');await p.waitForTimeout(100);
 c('teams: remove drops a card',(await p.$$('#tml .tm')).length===4);
 c('teams: every card has a Show on screens switch, on by default',(await p.$$('#tml .thd:checked')).length===4);
 await p.click('#tml .tm:nth-child(2) .tg span');await p.waitForTimeout(100);
 c('teams: switching off dims the card and keeps it',(await p.$$('#tml .tm.tmh')).length===1&&(await p.$$('#tml .tm')).length===4);
 c('teams: a hidden team frees a place for another',!(await p.$eval('#tgo',e=>e.disabled)));
 await p.click('#tml .tm:nth-child(2) .tg span');await p.waitForTimeout(100);
 c('teams: switching on again restores it',(await p.$$('#tml .tm.tmh')).length===0);
 for(const n of [1,2,3,4])await p.click('#tml .tm:nth-child('+n+') .tg span');await p.waitForTimeout(100);
 c('teams: the last team showing cannot be switched off',(await p.$$('#tml .thd:checked')).length===1&&/At least one/.test(await p.textContent('#tm1')));
 await p.click('#tml .tm:nth-child(1) .tg span');await p.waitForTimeout(100);
 await p.click('#tml .tm:nth-child(2) .tg span');await p.waitForTimeout(100);await p.click('#tml .tm:nth-child(3) .tg span');await p.waitForTimeout(100);
 await p.click('#as');await p.waitForTimeout(300);
 const t=posted&&posted.club&&posted.club.teams;
 c('teams: Save sends the list in order',!!t&&t.length===4&&t[0].name==='The Vandals'&&t[1].name==='First XV'&&t[3].team==='555'&&t[3].division==='81'&&t[3].competition==='1800');
 c('teams: Save still sends the other settings',!!posted&&!!posted.notices&&!!posted.features&&!!posted.maintenance);
 await p.waitForTimeout(300);
 c('teams: a team with a crest shows it in place of the initials circle',await p.evaluate(()=>{var ok=0,bad=0;document.querySelectorAll('#tml .tm').forEach(function(m){var i=m.querySelector('.tmi'),c=m.querySelector('.tmc');if(i&&i.hasAttribute('name')){ok++;if(getComputedStyle(c).display!=='none'||getComputedStyle(i).display==='none')bad++}else{if(getComputedStyle(c).display==='none')bad++}});return ok>=1&&!bad}));
 c('teams: no page errors',errs.length===0);
 await p.screenshot({path:__dirname+'/x_admin_teams.png'});
 await p.close();
 const o=await open(390,844,'#teams');
 c('teams phone: deep link opens it and cards fit',await o.p.isVisible('#s-teams')&&await o.p.$$eval('#tml .tm',a=>a.every(e=>e.scrollWidth<=e.clientWidth+1)));
 c('teams phone: no sideways scroll',await o.p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 await o.p.screenshot({path:__dirname+'/x_admin_teams_phone.png'});
 await o.p.close();
}
console.log(bad?'FAILED '+bad:'ALL OK');await b.close();process.exit(bad?1:0)})()
