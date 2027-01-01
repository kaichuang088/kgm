// 1201A S4：取消申請中橫幅 —— 各頁數量、隨時間有沒有一直跳
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm1201_w1.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:950}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,140)));
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(20000);
 const pnr=await p.evaluate(()=>{const u=(S.users||[]).find(x=>x.id==='KGMDEMO0911')||(S.users||[])[0];S.user=u;
   const bk=(S.bookings||[]).find(b=>b&&b.pnr&&b.status!=='cancelled'&&(b.userId===u.id||b.uid===u.id))||(S.bookings||[]).find(b=>b&&b.pnr&&b.status!=='cancelled');
   bk.userId=bk.userId||u.id;bk.cancelPendingR113=true;
   S.refundReqR113=S.refundReqR113||{};S.refundReqR113[bk.pnr]={id:'RQ1',pnr:bk.pnr,status:'pending',caseId:'KG3633113026M',net:12000,fee:4800,at:new Date().toISOString()};
   return bk.pnr});
 console.log('PNR',pnr);
 const cnt=()=>p.evaluate(()=>{const t=document.body.innerText;return {k113:document.querySelectorAll('.k113-pend').length,k152:document.querySelectorAll('.k152-pend').length,txt:(t.match(/取消申請中|取消／退票申請中/g)||[]).length,view:S.view,tab:S.profileTab}});
 const scen=[['manage',`S.view='manage';S.mgResult={pnr:'${pnr}'};render()`],['mytrip',`S.view='mytrip';S.mtOnly='${pnr}';render()`],['profile mycases',`S.view='profile';S.profileTab='mycases920H';render()`],['home',`S.view='home';render()`],['caselookup',`S.view='caseLookup';render()`]];
 for(const [n,js] of scen){await p.evaluate(js).catch(e=>console.log('ERR',e.message));const seq=[];let adds=0;
   await p.evaluate(()=>{window.__adds=0;const mo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(x=>{if(x.nodeType===1&&(x.matches('.k113-pend,.k152-pend')||x.querySelector&&x.querySelector('.k113-pend,.k152-pend')))window.__adds++})));mo.observe(document.body,{childList:true,subtree:true});window.__mo=mo});
   for(let i=0;i<6;i++){await p.waitForTimeout(1500);seq.push(JSON.stringify(await cnt()))}
   const a=await p.evaluate(()=>{window.__mo.disconnect();return window.__adds});
   console.log(n,'inserts/9s=',a,seq[0],seq[5]);
   await p.screenshot({path:'/tmp/j/ban_'+n.replace(/ /g,'_')+'.png'});}
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close()})();
