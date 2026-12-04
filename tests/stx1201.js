const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(60000);
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='dashboard';render()});await p.waitForTimeout(2000);
 const r=await p.evaluate(async()=>{const t=performance.now();S.adminTab='stxstatus';render();const sync=performance.now()-t;const pend0=document.querySelectorAll('tr.k1201-pend').length,rows0=document.querySelectorAll('.k6ss-f').length;
   let done=0;for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,100));if(!document.querySelectorAll('tr.k1201-pend').length){done=performance.now()-t;break}}
   const t2=performance.now();render();const again=performance.now()-t2;
   return {sync:Math.round(sync),pend0,rows0,allDoneMs:Math.round(done),rows:document.querySelectorAll('.k6ss-f').length,again:Math.round(again),sum:(document.querySelector('.k6ss-sum,.k6ss-tot')||{}).innerText}});
 console.log(JSON.stringify(r));console.log('ERR',JSON.stringify(errs));await b.close()})();
