// 兩個分頁：A＝前台我的行程（真實訂位）、B＝後台。B 用航班狀態編輯面板把 A 那段航班改成 Delayed＋新時刻存檔 → A 不重新整理：行程卡時刻、證明清單要跟著變；
// A 開立證明 → B 用證明編號查驗得到；B 取消航班 → A 出現取消證明。
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1360,height:950}});await ctx.route(/workers\.dev/,r=>r.abort());
 const A=await ctx.newPage(),B=await ctx.newPage();const errs=[];[A,B].forEach((p,i)=>{p.on('pageerror',e=>errs.push('AB'[i]+' '+e.message.slice(0,120)));p.on('dialog',d=>d.accept())});
 await A.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await A.waitForTimeout(25000);
 /* A：建一張明天 TPE→NRT 的真實訂位（不是模擬，存檔） */
 const bk=await A.evaluate(()=>{const D=addDays(todayISO(),1);const f=(sortedFlights('TPE','NRT',D)||[]).find(x=>/^KX\d+$/.test(x.code)&&!x.partner);const eco=Object.keys(FARES).find(k=>FARES[k].cabin==='Economy'&&!/G$/.test(k));
   const pnr='XS'+Math.random().toString(36).slice(2,6).toUpperCase();S.bookings.push({pnr,search:{type:'OW',fr:'TPE',to:'NRT',dep:D,pax:1},outF:Object.assign({},f,{date:D}),outC:eco,paxList:[{title:'MR',firstName:'SYNC',lastName:'TEST'}],status:'confirmed',bookedAt:new Date().toISOString(),total:1,mockR1108A:true});
   save();return {pnr,code:f.code,D,dep:f.dep}});
 await B.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await B.waitForTimeout(25000);
 const seen=await B.evaluate(p=>!!(S.bookings||[]).find(x=>x.pnr===p),bk.pnr);
 await A.evaluate(p=>{const b=S.bookings.find(x=>x.pnr===p);S.mgResult=b;S.mtOnly=p;nav('mytrip')},bk.pnr);await A.waitForTimeout(2500);
 const a0=await A.evaluate(()=>({card:(document.querySelector('.cert1207-pax')||{}).innerText||'',trip:((document.querySelector('.k56-trip')||{}).innerText||'').replace(/\s+/g,' ').slice(0,160)}));
 /* B：後台航班狀態面板改成 Delayed、出發改 +3 小時 */
 await B.evaluate(b=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adSearchFr='TPE';S.adSearchTo='NRT';S.adSearchDate=b.D;S.adEditKey='';render()},bk);await B.waitForTimeout(1500);
 const key=await B.evaluate(c=>{const btn=[...document.querySelectorAll('button[onclick^="S.adEditKey="]')].find(x=>/S.adEditKey='([^']+)'/.exec(x.getAttribute('onclick'))[1].indexOf(c+'_')===0);if(!btn)return null;btn.click();return /S.adEditKey='([^']+)'/.exec(btn.getAttribute('onclick'))[1]},bk.code);await B.waitForTimeout(1500);
 const newDep=(()=>{const h=(+bk.dep.slice(0,2)+3)%24;return String(h).padStart(2,'0')+bk.dep.slice(2)})();
 const saved=await B.evaluate(nd=>{const st=document.getElementById('adStatus');if(st){st.value='Delayed';st.dispatchEvent(new Event('change',{bubbles:true}))}const i=document.getElementById('adNewDep');if(i){i.value=nd;i.dispatchEvent(new Event('input',{bubbles:true}))}
   const s=[...document.querySelectorAll('.k28-edit button,button')].find(x=>/^(Save|儲存)/.test((x.textContent||'').trim()));if(s){s.click();return true}return false},newDep);await B.waitForTimeout(4000);
 const ovB=await B.evaluate(b=>{const o=S.flightOverrides||{};return Object.keys(o).filter(k=>k.indexOf(b.code+'_')===0&&k.slice(-10)===b.D).map(k=>k+' '+JSON.stringify({s:o[k].status,dep:o[k].dep}))},bk);
 await A.waitForTimeout(6000);
 const a1=await A.evaluate(b=>({ov:Object.keys(S.flightOverrides||{}).filter(k=>k.indexOf(b.code+'_')===0&&k.slice(-10)===b.D).map(k=>JSON.stringify({s:S.flightOverrides[k].status,dep:S.flightOverrides[k].dep})),
   trip:((document.querySelector('.k56-trip')||{}).innerText||'').replace(/\s+/g,' ').slice(0,160),certs:kgmPaxCertsR1207A(S.bookings.find(x=>x.pnr===b.pnr)).map(c=>c.t)}),bk);
 /* B 取消這班 → A 出現取消證明；A 開立 → B 查驗 */
 await B.evaluate(b=>{const k=Object.keys(S.flightOverrides).find(k=>k.indexOf(b.code+'_')===0&&k.slice(-10)===b.D)||(b.code+'_'+b.D);S.flightOverrides[k]=Object.assign({},S.flightOverrides[k]||{},{status:'Cancelled',reason:'同步測試'});save()},bk);await B.waitForTimeout(1500);await A.waitForTimeout(6000);
 const a2=await A.evaluate(b=>{const L=kgmPaxCertsR1207A(S.bookings.find(x=>x.pnr===b.pnr));const i=L.findIndex(c=>c.t==='cancel');let no=null;if(i>=0){const w0=window.open;window.open=()=>null;window._printAsPDF=()=>{};kgmPaxCertOpenR1207A(b.pnr,i);window.open=w0;no=L[i].no}
   return {certs:L.map(c=>c.t),card:((document.querySelector('.cert1207-pax')||{}).innerText||'').replace(/\s+/g,' ').slice(0,200),no}},bk);
 await A.waitForTimeout(5000);
 const b2=await B.evaluate(no=>!!(window.kgmPaxCertVerifyR1207A&&kgmPaxCertVerifyR1207A(no)),a2.no);
 console.log(JSON.stringify({bk,bSeesBooking:seen,a0,key,saved,newDep,ovB,a1,a2,bVerifies:b2,errs:errs.slice(0,5)},null,1));await br.close()})();
