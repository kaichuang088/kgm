// 1201A S2：後台航班狀態編輯填中停 KIX → 前台航班動態 JFK→TPE 那天拆兩段；重新整理還在
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm1201_w1.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:950}});const p=await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,160)));p.on('dialog',d=>{console.log('DIALOG',d.message());d.accept()});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(20000);
 const D=await p.evaluate(()=>addDays(todayISO(),3));
 await p.evaluate(D=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adSearchFr='JFK';S.adSearchTo='TPE';S.adSearchDate=D;S.adEditKey='';render()},D);
 await p.waitForTimeout(1500);
 const btn=await p.$('button[onclick^="S.adEditKey="]');if(!btn){console.log('NO EDIT BUTTON');console.log(await p.evaluate(()=>document.querySelector('#app').innerText.slice(0,800)));await b.close();return}
 await p.click('button[onclick^="S.adEditKey="]');await p.waitForTimeout(1200);
 const key=await p.evaluate(()=>S.adEditKey);console.log('KEY',key);
 console.log('FIELDS',await p.evaluate(()=>!!document.getElementById('adStopAp')));
 await p.selectOption('#adStatus','Time Change');
 await p.screenshot({path:'/tmp/j/stop_edit0.png'});await p.evaluate(()=>{const e=document.getElementById('adStopAp');e.value='KIX';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await p.fill('#adStopArr','05:10');await p.selectOption('#adStopArrDD','1');await p.fill('#adStopDep','07:00');await p.selectOption('#adStopDepDD','1');
 await p.waitForTimeout(12000);   /* 背景重畫不能洗掉 */
 console.log('KEPT',JSON.stringify(await p.evaluate(()=>['adStopAp','adStopArr','adStopDep','adStopArrDD'].map(i=>(document.getElementById(i)||{}).value))));
 await p.screenshot({path:'/tmp/j/stop_edit.png'});
 await p.evaluate(()=>{const bs=[...document.querySelectorAll('.k28-edit button')];const s=bs.find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(1500);
 const ov=await p.evaluate(k=>JSON.stringify((S.flightOverrides||{})[k]),key);console.log('OV',ov);
 await p.evaluate(()=>{S.view='admin';S.adminTab='status';S.adEditKey='';render()});await p.waitForTimeout(1000);
 await p.screenshot({path:'/tmp/j/stop_adlist.png'});
 const code=key.split('_')[0];
 const front=async(tag)=>{await p.evaluate(([code,D])=>{S.view='status';S.stBoardR1019A=false;S.stByNo=true;S.stFlightNo=code;S.stBase=D;S.stOff=0;render();window.scrollTo(0,0)},[code,D]);await p.waitForTimeout(1500);
   const r=await p.evaluate(()=>{const c=document.querySelector('.fs20-c');return c?{legs:c.querySelectorAll('.fs20-leg').length,txt:c.innerText.replace(/\s+/g,' ').slice(0,400)}:null});console.log(tag,JSON.stringify(r));
   await p.screenshot({path:'/tmp/j/stop_front_'+tag+'.png'});
   await p.evaluate(([D])=>{S.stByNo=false;S.stFr='JFK';S.stTo='TPE';S.stBase=D;S.stOff=0;render()},[D]);await p.waitForTimeout(1200);
   console.log(tag+' route',await p.evaluate(()=>[...document.querySelectorAll('.fs20-c')].map(c=>c.querySelectorAll('.fs20-leg').length+':'+c.querySelector('.fs20-id b').textContent).join(',')));
   await p.evaluate(([D])=>{S.stByNo=true;S.stBase=addDays(D,1);render()},[D]);await p.waitForTimeout(800);
   console.log(tag+' nextday',await p.evaluate(()=>[...document.querySelectorAll('.fs20-c')].map(c=>c.querySelectorAll('.fs20-leg').length).join(',')))};
 await front('a');
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(20000);
 console.log('OV after reload',await p.evaluate(k=>JSON.stringify(((S.flightOverrides||{})[k]||{}).stopR1201A),key));
 await front('b');
 /* 清掉中停 → 恢復直飛 */
 await p.evaluate(k=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adEditKey=k;render()},key);await p.waitForTimeout(1000);
 await p.evaluate(()=>{const e=document.getElementById('adStopAp');e.value='';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(1000);
 console.log('OV cleared',await p.evaluate(k=>JSON.stringify(((S.flightOverrides||{})[k]||{}).stopR1201A||null),key));
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close()})();
