const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');const i=src.indexOf('function lgClean(c){');const j=src.indexOf('function lgDo(f){',i);const fn=src.slice(i,j);
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent('<body></body>');
const r=await p.evaluate('(function(){'+fn+'return (function(){var c=document.createElement("canvas");c.width=300;c.height=120;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,300,120);g.fillStyle="#1f8f3f";g.beginPath();g.arc(150,60,50,0,7);g.fill();g.fillStyle="#fff";g.fillRect(140,50,20,20);var n=lgClean(c),d=n.getContext("2d").getImageData(0,0,n.width,n.height).data;return {w:n.width,h:n.height,corner:d[3],inner:n.getContext("2d").getImageData(Math.round(n.width/2),Math.round(n.height/2),1,1).data[3]}})()})()');
let bad=0;function ck(n,o){console.log((o?'ok ':'FAIL ')+n);if(!o)bad++}
ck('white side bars trimmed (width about 100)',r.w>=98&&r.w<=102);ck('height about 100',r.h>=98&&r.h<=102);ck('corner transparent',r.corner===0);ck('white inside the crest kept',r.inner===255);
await b.close();console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0)})();
