// v3.98.4 (updated v3.98.5): narrow-screen header rule still present once.
import fs from 'node:fs';
const t=fs.readFileSync(process.argv[2],'utf8');let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
c('narrow-screen rule once',(t.match(/@media\(max-width:600px\)\{\.ph\{align-items:flex-start\}\.ph \.crest\.hdc\{width:48px/g)||[]).length===1);
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
