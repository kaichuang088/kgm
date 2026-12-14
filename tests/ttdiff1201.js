const {chromium}=require('playwright');
const DS=['2026-09-15','2026-10-10','2026-10-20','2026-11-15','2027-01-15'];
async function dump(file){const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file://'+file,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(20000);
 const r=await p.evaluate(DS=>{const o={};const A=[].concat(FLIGHTS).filter(f=>f&&!f.partner&&/^KX(22|363|364|52|62|64|70|76|78|88)$/.test(f.code));
   A.forEach(f=>{o[f.code+'|'+f.fr+'|'+f.to+'|'+(f.via||'')]=DS.map(d=>{try{const x=window.kgmSeasonFlightR48(f,d)||f;return x.dep+'-'+x.arr+'+'+(+x.dd||0)}catch(e){return 'ERR'}}).join('  ')});return o},DS);
 await b.close();return r}
(async()=>{const a=await dump('/tmp/j/kgm1130A_cmp.html'),c=await dump('/tmp/j/kgm1201d.html');console.log('dates',DS.join(' '));
 Object.keys(c).sort().forEach(k=>{console.log(k.padEnd(18),'OLD',a[k]);console.log(''.padEnd(18),'NEW',c[k])})})();
