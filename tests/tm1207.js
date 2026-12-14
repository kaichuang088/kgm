// 1207A：後台航班狀態改未來航班的時刻 → 前台販售查詢（搜尋結果）與已訂位航段（kgmSeasonLegR205）都顯示新時刻；預估延誤不套
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));p.on('dialog',d=>d.accept());
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(30000);
 const D=await p.evaluate(()=>addDays(todayISO(),5));
 await p.evaluate(D=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adSearchFr='TPE';S.adSearchTo='NRT';S.adSearchDate=D;S.adEditKey='';render()},D);
 await p.waitForTimeout(1500);const key=await p.evaluate(()=>{const b=document.querySelector('button[onclick^="S.adEditKey="]');const k=/S.adEditKey='([^']+)'/.exec(b.getAttribute('onclick'))[1];b.click();return k});await p.waitForTimeout(1500);
 const code=key.split('_')[0];const before=await p.evaluate(([D,c])=>{const f=(sortedFlights('TPE','NRT',D)||[]).find(x=>x.code===c);return f&&f.dep+'-'+f.arr+'+'+(f.dd||0)},[D,code]);
 await p.fill('#adNewDep','21:30');await p.waitForTimeout(600);
 await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(2000);
 const after=await p.evaluate(([D,c])=>{const f=(sortedFlights('TPE','NRT',D)||[]).find(x=>x.code===c);const o=S.flightOverrides;const ov=Object.keys(o).filter(k=>k.indexOf(c+'_')===0&&k.slice(-10)===D).map(k=>JSON.stringify(o[k]));
   const leg=window.kgmSeasonLegR205?window.kgmSeasonLegR205(c,'TPE','NRT',D):null;return {search:f&&f.dep+'-'+f.arr+'+'+(f.dd||0)+' '+(f.durStr||''),ov,leg:leg&&leg.dep+'-'+leg.arr}},[D,code]);
 /* 前台：搜尋那天那條航線，看列表那一班的出發時間 */
 await p.evaluate(D=>{S.view='home';S.search=Object.assign({},S.search||{},{from:'TPE',to:'NRT',dep:D,ret:'',trip:'ow',pax:1,adults:1});try{S.view='booking';S.bookingStep=1}catch(e){}render()},D);await p.waitForTimeout(3000);
 const row=await p.evaluate(c=>{const r=[...document.querySelectorAll('tr.fl-row,.fl-row')].find(x=>x.textContent.indexOf(c)>=0);return r?r.innerText.replace(/\s+/g,' ').slice(0,160):null},code);
 console.log(JSON.stringify({D,code,before,after,row},null,1));console.log('ERR',JSON.stringify(errs.slice(0,3)));await b.close()})();
