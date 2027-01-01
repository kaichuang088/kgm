const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(20000);
 const r=await p.evaluate(()=>{const d=todayISO();let t=performance.now();const F=window.kgmFlightsOnR121(d)||[];const t1=performance.now()-t;t=performance.now();let n=0,rows=[];
   F.forEach(f=>{if(!f||!/^KX\d{1,3}$/.test(f.code))return;const L=window.kgmStandbyListR40(f.code,d,f.fr,f.to)||[];L.forEach(x=>{if(x.kind==='staff'){n++;if(rows.length<3)rows.push(JSON.stringify({c:f.code,fr:f.fr,to:f.to,name:x.name,pl:x.to,pax:x.pax,sim:x.simR929,st:(S.sbSimR929||{})[x.id]}))}})});
   return {flights:F.length,flightsMs:Math.round(t1),staffRows:n,listMs:Math.round(performance.now()-t),rows,keys:F[0]&&Object.keys(F[0]).slice(0,12)}});
 console.log(JSON.stringify(r,null,1));await b.close()})();
