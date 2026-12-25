const {chromium}=require('playwright');(async()=>{const b=await chromium.launchPersistentContext('/tmp/j/fdprof',{});const p=b.pages()[0]||await b.newPage();await p.route(/workers\.dev/,r=>r.abort());
const t0=Date.now();await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});const tf=Date.now()-t0;
await p.waitForFunction(()=>{for(let i=0;i<30;i++)if(!kgmCrewHasDayR121(addDays(todayISO(),i)))return false;return true},null,{timeout:600000,polling:2000}).catch(()=>{});const tc=Date.now()-t0;
const r=await p.evaluate(()=>({rest:window.KGM_CREW_RESTORE_R1025B&&{ok:KGM_CREW_RESTORE_R1025B.ok,why:KGM_CREW_RESTORE_R1025B.why,cur:KGM_CREW_RESTORE_R1025B.cur},fc:window.KGM_FC_R1118A&&KGM_FC_R1118A.final}));
console.log(JSON.stringify(r),'fullDone',Math.round(tf/1000)+'s','crew30',Math.round(tc/1000)+'s');await b.close()})();
