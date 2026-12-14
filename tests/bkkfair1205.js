const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file://'+(process.argv[2]||'/tmp/j/kgm.html'),{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});
 const t0=Date.now();await p.waitForFunction(()=>{let n=0;for(let i=0;i<45;i++)if(kgmCrewHasDayR121(addDays(todayISO(),i)))n++;return n>=45},null,{timeout:900000,polling:10000}).catch(()=>{});
 const r=await p.evaluate(()=>{const P=kgmCrewPoolR121(),who={};(P.pilots||[]).concat(P.cabin||[]).forEach(x=>who[x.empId]=x);
   const days=[];for(let i=0;i<45;i++){const d=addDays(todayISO(),i);if(kgmCrewHasDayR121(d))days.push(d)}
   const st={};days.forEach((d,di)=>{const pl=kgmCrewPlanR121(d);(pl.flights||[]).forEach(f=>{const bm=+f.blockMin||+f.block||0;(f.pilots||[]).concat(f.cabin||[]).forEach(c=>{if(!c)return;const s=st[c.empId]||(st[c.empId]={bm:0,on:{}});s.bm+=bm||0;s.on[di]=1})})});
   const grp={};Object.keys(who).forEach(id=>{const x=who[id];const g=(x.base==='BKK'?'BKK':'TPE')+'|'+x.role;const s=st[id]||{bm:0,on:{}};let off=0,mx=0,used=Object.keys(s.on).length;for(let i=0;i<days.length;i++){if(s.on[i]){off=0}else{off++;if(off>mx)mx=off}}
     const G=grp[g]||(grp[g]={n:0,active:0,bm:[],work:[],maxOff:[]});G.n++;if(used){G.active++;G.bm.push(s.bm/60);G.work.push(used);G.maxOff.push(mx)}});
   const q=(a,f)=>{a=a.slice().sort((x,y)=>x-y);return a.length?Math.round(a[Math.floor(a.length*f)]*10)/10:0},av=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length*10)/10:0;
   const out={days:days.length};Object.keys(grp).forEach(g=>{const G=grp[g];out[g]={n:G.n,active:G.active,blockH_avg:av(G.bm),blockH_p50:q(G.bm,.5),workDays_avg:av(G.work),maxOffStreak_avg:av(G.maxOff),maxOffStreak_p90:q(G.maxOff,.9),maxOff_ge14:G.maxOff.filter(v=>v>=14).length}});return out});
 console.log('wait',Math.round((Date.now()-t0)/1000),'s');console.log(JSON.stringify(r,null,1));await b.close()})();
