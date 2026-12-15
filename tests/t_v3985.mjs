// v3.98.5: Opposition report header: label and team name on separate lines, details outside the crest row.
import fs from 'node:fs';
const t=fs.readFileSync(process.argv[2],'utf8');let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
c('label and name are separate blocks',t.includes('<h1><span class="ol">Opposition report</span><span class="on">${e(oppTitle)}</span></h1></div></div><p class="sub">'));
c('old one-line heading gone',!t.includes('<h1>Opposition report: ${e(oppTitle)}</h1>'));
c('label and name styled as blocks',/\.ol\{display:block/.test(t)&&/\.on\{display:block/.test(t));
c('light theme label colour',/body\.light \.ol\{color:#/.test(t));
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
