const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(60000);
 for(let k=0;k<4;k++){const r=await p.evaluate(()=>{const P=window.__kgmBdPendR929||[];const a=P.length;let t=performance.now();const n=window.kgmEnsureAuctionsForQueryR922('');const ms=performance.now()-t;
   const M=window.__kgmEnsQ1115B||{};return {pendBefore:a,pendAfter:(window.__kgmBdPendR929||[]).length,n,ms:Math.round(ms),M:{k:M.k,n:M.n}}});console.log(JSON.stringify(r));await p.waitForTimeout(3000)}
 const r2=await p.evaluate(()=>{const f=FLIGHTS.find(x=>x.code==='KX181');const d=addDays(todayISO(),3);let t=performance.now();for(let i=0;i<20;i++)window.kgmEnsureAuctionsR922(f.code,d,f);return Math.round((performance.now()-t)/20*10)/10});
 console.log('single ensure ms',r2);await b.close()})();
