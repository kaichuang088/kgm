// 1201A：團體名單完成才可付尾款（按鈕、付款連結、自動扣款）
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const dlg=[],errs=[];p.on('dialog',d=>{dlg.push(d.message().slice(0,140));d.accept()});p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(25000);
 const info=await p.evaluate(()=>{const g=S.groupsR1023A.find(x=>x.id==='GRP2612-M1');let u=S.users.find(x=>x.id===g.userId);if(!u){u={id:g.userId,name:'MOCK AG',email:'mockag1@example.com'};S.users.push(u)}S.user=u;
   /* 讓它有一張尾款請款單（付款連結） */
   if(!g.balance.token&&window.kgmMakeChargeR45){}
   S.view='group23';render();return {tok:g.balance.token||null,due:g.due,auto:!!g.autoPayR1108A}});
 console.log('INFO',JSON.stringify(info));
 await p.waitForTimeout(2500);
 const st=()=>p.evaluate(()=>[...document.querySelectorAll('#app button[onclick*="kgmGrpPay"]')].map(b=>({t:b.innerText.trim().slice(0,30),lock:b.classList.contains('k1201-lock'),note:(b.nextElementSibling&&b.nextElementSibling.classList.contains('k1201-nm'))?b.nextElementSibling.textContent:''})));
 console.log('BTN',JSON.stringify(await st()));
 await p.screenshot({path:'/tmp/j/grp_lock.png'});
 const n0=dlg.length;await p.evaluate(()=>kgmGrpPayBalR1025B('GRP2612-M1'));await p.waitForTimeout(500);console.log('CLICK dlg',JSON.stringify(dlg.slice(n0)));
 /* 自動扣款：設定扣款卡、期限今天 → 名單未完成不扣 */
 const ac=await p.evaluate(()=>{const g=S.groupsR1023A.find(x=>x.id==='GRP2612-M1');g.autoPayR1108A={last4:'1111',mode:'same'};g.due=Object.assign({},g.due,{balance:todayISO()});window.kgmGrpAutoChargeR1108A();return {paid:!!g.balance.paid,hist:(g.history||[]).slice(-1)[0]}});
 console.log('AUTO',JSON.stringify(ac));
 /* 名單填滿 → 解鎖 */
 await p.evaluate(()=>{const g=S.groupsR1023A.find(x=>x.id==='GRP2612-M1');g.names=Array.from({length:g.pax},(_,i)=>({last:'WANG',first:'PAX'+i,gender:'M'}));render()});await p.waitForTimeout(2500);
 console.log('BTN2',JSON.stringify(await st()));
 const n1=dlg.length;await p.evaluate(()=>{window.__opened=0;const o=window.kgmOpenPayR45;kgmGrpPayBalR1025B('GRP2612-M1')});await p.waitForTimeout(500);console.log('CLICK2 dlg',JSON.stringify(dlg.slice(n1)));
 console.log('ERR',JSON.stringify(errs.slice(0,4)));await b.close()})();
