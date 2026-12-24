const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1360,height:950}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.addInitScript(()=>{window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']})}catch(e){}
   const iv=setInterval(()=>{const f=window.kgmStrandHealR1120A;if(f&&!f.__t){const w=function(){const t=performance.now();const r=f.apply(this,arguments);(window.__sh=window.__sh||[]).push([Math.round(t),Math.round(performance.now()-t),r&&r.fixed]);return r};w.__t=1;window.kgmStrandHealR1120A=w;clearInterval(iv)}},50)});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});const fd=await p.evaluate(()=>Math.round(performance.now()));
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='flightdata';render()});
 await p.waitForTimeout(160000);
 const r=await p.evaluate(fd=>({fd,cover:window.KGM_COVER120,sh:window.__sh,lt:window.__lt.filter(x=>x[0]>fd-5000&&x[1]>=300),strand:window.KGM_STRAND_R1120A&&{fixed:KGM_STRAND_R1120A.fixed}}),fd);
 console.log(JSON.stringify(r));await b.close()})();
