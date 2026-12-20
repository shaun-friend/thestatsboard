// v3.97.0: fixtures team page rewrite - instructions, docs, Usage card and the one remaining red rule.
import fs from 'fs';
const src=fs.readFileSync(process.argv[2],'utf8');let ok=0,bad=0;const c=(n,x,d)=>{if(x)ok++;else{bad++;console.log('FAIL',n,d||'')}};
c('version is 3.97.0',/const VERSION = "v3\.9[789]\.[0-9]+";/.test(src)&&/const BUILD_DATE = "(1[3-9]|2[0-9])-Dec-2026";/.test(src));
c('Shared pitch / Shared changing room ticks are gone from the page',!/data-sh=/.test(src)&&!/data-sp=/.test(src));
const h=/const PT_HELP_JS = `([^`]*)`/.exec(src);c('help text found',!!h);
const ht=h?h[1]:'';
c('help explains Date options, sharing, Cancel and Remove game',/Date options/.test(ht)&&/Share it with them\?/.test(ht)&&/Cancel/.test(ht)&&/Remove game/.test(ht));
c('help no longer tells people to tick Shared',!/tick Shared/.test(ht)&&!/Tap Copy last week/.test(ht)&&!/open Setup, tap Copy/.test(ht));
c('help says the only red error is the same room at the same kick-off',/same changing room at exactly the same kick-off/.test(ht));
c('docs describe automatic sharing',/Sharing is worked out for you/.test(src)&&!/\"Two age groups can share a pitch at the same time: tick/.test(src));
c('What\'s new has v3.97.0',/\["v3\.97\.0", "Fixtures team page/.test(src));
c('server only blocks a room at the very same kick-off',/at the same kick-off\. Choose it again and say Yes to share it\./.test(src)&&!/is already used at " \+/.test(src.slice(src.indexOf('function ptValidate'),src.indexOf('function ptValidate')+2500)));
c('Usage api returns pitch days and the page shows a Pitch allocation card',/pitch: await ptUsageRecent\(\)/.test(src)&&/<h2>Pitch allocation<\/h2>/.test(src)&&/whereCard\(d\)\+screensCard\(d\)\+pitchCard\(d\)/.test(src));
c('usage card points to Admin, Pitch allocation, Usage by day',/Admin, Pitch allocation, Usage by day/.test(src));
c('tidy drops shp and unneeded shr',/function tidy\(\)\{S\.rows\.forEach\(function\(r,i\)\{delete r\.shp;if\(r\.shr&&!roomShared\(i\)\)delete r\.shr\}\)\}/.test(src));
c('client script has no backticks, ${ or backslashes in the new section',(()=>{const a=src.indexOf('function jnm(a)'),b=src.indexOf('function dmenu');const t=src.slice(a,b);return !/[`\\]/.test(t)&&!/\$\{/.test(t)})());
console.log(ok+' ok, '+bad+' failed');process.exit(bad?1:0);
