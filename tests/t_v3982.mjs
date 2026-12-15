// v3.98.2: the Clear old counts box must not switch on the Admin Save changes tracker.
import fs from 'node:fs';
const src=process.argv[2];let ok=0,bad=0;const c=(n,x)=>{if(x){ok++}else{bad++;console.log('FAIL',n)}};
const t=fs.readFileSync(src,'utf8');
c('box has its own id',/<div class="cd" id="pcbox"[^>]*><b[^>]*>Clear old counts/.test(t));
c('date field and button sit inside it',t.indexOf('id="pcbox"')<t.indexOf('id="pcd"')&&t.indexOf('id="pcd"')<t.indexOf('id="pcb"')&&t.indexOf('id="pcb"')<t.indexOf('id="pcm"'));
c('tracker skips the box',/function mdOk\(e\)\{[^}]*closest\("#s-audit,#pcbox"\)/.test(t));
c('tracker still skips file inputs',/t\.type==="file"/.test(t));
c('tracker still listens for input and change',/\$\("af"\)\.addEventListener\("input",function\(e\)\{if\(mdOk\(e\)\)md\(\)\}\)/.test(t)&&/\$\("af"\)\.addEventListener\("change",function\(e\)\{if\(mdOk\(e\)\)md\(\)\}\)/.test(t));
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
