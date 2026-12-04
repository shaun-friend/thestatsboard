// v3.95.4: head-to-head summary wording on Match Centre / Match Stats when the teams have met once.
import fs from 'fs'; import vm from 'vm';
const src = fs.readFileSync(process.argv[2], 'utf8');
const i = src.indexOf('function h2hWords('); const j = src.indexOf('\n}\n', i) + 3;
const ctx = {}; vm.createContext(ctx); vm.runInContext(src.slice(i, j) + '\nthis.f = h2hWords;', ctx);
const f = ctx.f; let ok = 0, bad = 0; const c = (n, x) => { if (x) ok++; else { bad++; console.log('FAIL', n); } };
const me = 'The Vandals', op = 'Salcombe';
c('one meeting, we won', f({ n: 1, me: 1, opp: 0, draw: 0 }, me, op) === 'The Vandals won the only meeting');
c('one meeting, they won', f({ n: 1, me: 0, opp: 1, draw: 0 }, me, op) === 'Salcombe won the only meeting');
c('one meeting, drawn', f({ n: 1, me: 0, opp: 0, draw: 1 }, me, op) === 'The only meeting was a draw');
c('never says won all of the only meeting', !/all of the only/.test(f({ n: 1, me: 1, opp: 0, draw: 0 }, me, op)));
c('three meetings, we won all', f({ n: 3, me: 3, opp: 0, draw: 0 }, me, op) === 'The Vandals won all of the last 3 meetings');
c('three meetings, they won all', f({ n: 3, me: 0, opp: 3, draw: 0 }, me, op) === 'Salcombe won all of the last 3 meetings');
c('mixed record', f({ n: 5, me: 2, opp: 2, draw: 1 }, me, op) === 'The Vandals won 2, lost 2, drew 1 of the last 5');
c('mixed record without draws', f({ n: 4, me: 3, opp: 1, draw: 0 }, me, op) === 'The Vandals won 3, lost 1 of the last 4');
c('no meetings gives nothing', f(null, me, op) === '');
c('the old sentence is gone from the page code', !/of the only meeting"\s*:/.test(src));
console.log(ok + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
