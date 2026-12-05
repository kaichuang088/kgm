const {chromium}=require('playwright');const TABS=(process.argv[2]||'auctions,members,finance,stafftix').split(','),TAG=process.argv[3]||'a';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(20000);
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';render()});
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('.p-admin-side button[onclick*="adminTab"]')].map(b=>(/adminTab='([^']+)'/.exec(b.getAttribute('onclick'))||[])[1]+'='+b.textContent.trim()));console.log(tabs.join(' | '));
 for(const t of TABS){await p.evaluate(t=>{S.adminTab=t;render()},t);await p.waitForTimeout(3500);
   const h=await p.evaluate(()=>{const m=document.querySelector('#app .p-admin-main');return m?m.scrollHeight:0});
   await p.screenshot({path:'/tmp/j/shot_'+t+'_'+TAG+'.png',clip:await p.evaluate(()=>{const r=document.querySelector('#app .p-admin-main').getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:Math.min(r.height,2400)}}),fullPage:true});console.log(t,'h',h)}
 await b.close()})();
