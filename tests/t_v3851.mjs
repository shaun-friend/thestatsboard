// v3.85.1: a 0-0 in the RFU results is a real draw once its day has gone; never on the day, never when void or a walkover.
import fs from 'node:fs';
const src=fs.readFileSync(process.argv[2].replace(/^file:\/\//,''),'utf8');
const a=src.indexOf('function zzDraw(m)'),b=src.indexOf('function londonDay(ms)'),e=src.indexOf('\n',b);
const fn=new Function(src.slice(b,e)+'\n'+src.slice(a,b)+'\nreturn zzDraw;')();
let ok=0,bad=0;const c=(n,x)=>{if(x)ok++;else{bad++;console.log('FAIL',n)}};
const day=off=>new Date(Date.now()+off*86400000).toISOString();
const g=(date,h,a,time)=>({date,time,homeTeam:{score:h},awayTeam:{score:a}});
c('0-0 two days ago is a draw',fn(g(day(-2),0,0))===true);
c('0-0 as text is a draw',fn(g(day(-2),'0','0'))===true);
c('0-0 today is still unplayed',fn(g(new Date().toISOString(),0,0))===false);
c('0-0 in the future is unplayed',fn(g(day(5),0,0))===false);
c('void game is never a draw',fn(g(day(-2),0,0,'V'))===false);
c('walkover is never a draw',fn(g(day(-2),0,0,'HWO'))===false&&fn(g(day(-2),0,0,'AWO'))===false);
c('empty scores are not a draw',fn(g(day(-2),null,null))===false&&fn(g(day(-2),'',''))===false);
c('a real score is not handled here',fn(g(day(-2),10,0))===false);
c('no date means not a draw',fn(g('',0,0))===false);
c('missing teams do not throw',fn({date:day(-2)})===false&&fn(null)===false);
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
