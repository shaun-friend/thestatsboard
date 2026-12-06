// v3.95.6: Pitch allocation overview "Last saved" shows the day
import fs from 'fs';
const src=fs.readFileSync(process.argv[2],'utf8');let ok=0,bad=0;const c=(n,x,d)=>{if(x)ok++;else{bad++;console.log('FAIL',n,d||'')}};
const m=/var t=j\.today,n=j\.next,tm="";if\(t\.at\)\{[\s\S]*?\}\}\n/.exec(src);c('code found',!!m);
const run=(at,date)=>{const j={today:{at,date},next:{}};let tm="";const t=j.today;eval(m[0].replace('var t=j.today,n=j.next,tm="";','').replace(/^/,''));return tm};
const mk=(at,date)=>{const j={today:{at,date},next:{}};return new Function('j','var t=j.today,n=j.next,tm="";'+m[0].replace(/^var t=j\.today,n=j\.next,tm="";/,'')+';return tm')(j)};
c('today',mk('2026-12-06T08:30:00Z','2026-12-06')==='Last saved today at 08:30',mk('2026-12-06T08:30:00Z','2026-12-06'));
c('earlier day',mk('2026-12-05T20:56:00Z','2026-12-06')==='Last saved Sat 5 Dec at 20:56',mk('2026-12-05T20:56:00Z','2026-12-06'));
c('none saved',mk('','2026-12-06')==='');
console.log(ok+' pass, '+bad+' fail');process.exit(bad?1:0);
