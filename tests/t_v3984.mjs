// v3.98.4: Opposition report header lines up on a phone.
import fs from 'node:fs';
const t=fs.readFileSync(process.argv[2],'utf8');let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
const m=t.match(/\.ph\{display:flex;align-items:center;gap:12px;margin:8px 0 14px\}\.ph>div:last-child\{min-width:0\}@media\(max-width:600px\)\{\.ph\{align-items:flex-start\}\.ph \.crest\.hdc\{margin-top:2px\}\}\.crest\.hdc/);
c('narrow-screen rule on the opposition page',!!m);
c('rule appears once',(t.match(/@media\(max-width:600px\)\{\.ph\{align-items:flex-start\}/g)||[]).length===1);
c('wide layout still centred',/\.ph\{display:flex;align-items:center;gap:12px;margin:8px 0 14px\}/.test(t));
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
