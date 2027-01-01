const {chromium}=require('playwright');(async()=>{const b=await chromium.launchPersistentContext('/tmp/j/approf',{});const p=b.pages()[0]||await b.newPage();await p.route(/workers\.dev/,r=>r.abort());
await p.addInitScript(()=>{window.__ap=[];let last='';const iv=setInterval(()=>{try{if(typeof FLIGHTS==='undefined')return}catch(e){return}
  const s=FLIGHTS.filter(f=>f&&/^KX(63|64|75|76)$/.test(f.code)).map(f=>f.code+f.fr+f.to+'='+f.acft).join(' ');if(s!==last){last=s;window.__ap.push([Math.round(performance.now()),s])}},50)});
await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(5000);
const r=await p.evaluate(()=>({ap:window.__ap,fd:window.KGM_FULLDONE_1006A,fc:window.KGM_FC_R1118A}));r.ap.forEach(x=>console.log(JSON.stringify(x)));console.log(JSON.stringify(r.fc));await b.close()})();
