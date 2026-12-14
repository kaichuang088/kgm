// 1201A 第七輪：閒置組員班表出現「待命」（在家待命 08:00–20:00）、每週至少 2 天整天休、外站不排；截組員班表頁一位閒置組員的日曆
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1500,height:1100}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});
 await p.waitForFunction(()=>{let n=0;for(let i=0;i<30;i++)if(kgmCrewHasDayR121(addDays(todayISO(),i)))n++;return n>=30},null,{timeout:900000,polling:10000}).catch(()=>{});
 const pick=await p.evaluate(()=>{const P=kgmCrewPoolR121();let best=null;for(const x of P.pilots){if(x.nat22!=='TH')continue;const r=kgmRosterR196(x.empId,30)||[];const fl=r.filter(y=>(y.legs||[]).length).length,sb=r.filter(y=>y.standby&&y.standby.homeR1201A).length,aw=r.filter(y=>y.awayAt).length;
   if(fl>=2&&sb>=4){best={id:x.empId,name:x.name,fl,sb};break}}return best});
 console.log('PICK',JSON.stringify(pick));
 await p.evaluate(id=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='sched';S.crewSelR196=id;render()},pick.id);await p.waitForTimeout(6000);
 const el=await p.$('.k196-ros');const bb=await el.boundingBox();await p.screenshot({path:'/tmp/j/sb1206.png',clip:{x:bb.x,y:bb.y,width:bb.width,height:Math.min(bb.height,1100)},fullPage:true});
 console.log('SUM',await p.evaluate(()=>(document.querySelector('.k196-rh')||{}).innerText));console.log('ERR',JSON.stringify(errs));await b.close()})();
