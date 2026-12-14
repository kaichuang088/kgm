const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1500,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(150000);
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='sched';S.k118wOpen=true;render()});await p.waitForTimeout(8000);
 for(const mo of [0,1]){const r=await p.evaluate(async mo=>{const tabs=[...document.querySelectorAll('.k118w-tabs button')];if(tabs[mo])tabs[mo].click();await new Promise(r=>setTimeout(r,4000));
   const el=document.getElementById('k118wt');return {tab:(tabs[mo]||{}).textContent,sum:(el.querySelector('.k118w-sum')||{}).innerText,rows:[...el.querySelectorAll('tbody tr')].slice(0,8).map(t=>t.innerText.replace(/\s+/g,' ').slice(0,140))}},mo);
   console.log(JSON.stringify(r,null,1))}
 await p.screenshot({path:'/tmp/j/wish_tbl.png',clip:await p.evaluate(()=>{const r=document.getElementById('k118wt').getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:Math.min(r.height,900)}}),fullPage:true});await b.close()})();
