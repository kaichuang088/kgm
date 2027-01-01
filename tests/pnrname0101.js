// 0101A：前台任何用訂位代號查訂位的地方都要「訂位代號＋名＋姓」完全相符
// 每個入口測 4 種：只給代號／代號＋姓／姓名錯／姓名對（最後一種要查得到）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({timezoneId:'Asia/Taipei',viewport:{width:1280,height:900}});const p=await ctx.newPage();
await p.route(/workers\.dev/,r=>r.abort());const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.dismiss()});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.KGM_SIDE='front'});
await p.goto('file://'+F);await p.waitForTimeout(22000);
const mk=await p.evaluate(()=>{const d=new Date(Date.now()+12*864e5).toISOString().slice(0,10);const f=Object.assign({},FLIGHTS.find(x=>x.fr==='TPE'&&!x.via),{date:d});
 S.bookings.push({pnr:'ZQ7K3M',status:'confirmed',ticketStatus:'issued',userId:'u_other',outF:f,outC:'Economy',fare:'E-S',pax:1,paxList:[{firstName:'DAMING',lastName:'WANG',type:'adult'}],createdAt:new Date().toISOString()});
 S.user=null;return f.code+' '+d});
const R={};const CASES=[['代號',{}],['代號＋姓',{last:'WANG'}],['姓名錯',{first:'XIAOMING',last:'WANG'}],['姓名對',{first:'DAMING',last:'WANG'}]];
// 1) 我的行程查詢卡（截圖那張）：真的在畫面上打字、按按鈕
for(const [nm,v] of CASES){
 await p.evaluate(()=>{S.user=null;S.mtOnly=null;S.mtOpen=null;S.tripsListR60=false;nav('mytrip')});await p.waitForTimeout(900);
 const has=await p.$('#k172pnr');if(!has){R['k172 '+nm]='卡片不在';continue}
 await p.fill('#k172pnr','ZQ7K3M');if(await p.$('#k172first'))await p.fill('#k172first',v.first||'');await p.fill('#k172last',v.last||'');
 await p.click('.k172-go');await p.waitForTimeout(900);
 R['k172 '+nm]=await p.evaluate(()=>({found:S.mtOnly==='ZQ7K3M',msg:(document.querySelector('.k172-msg')||{}).textContent||''}));}
// 2) 行程管理（r20，原本就要名＋姓；回歸）
R.r20=await p.evaluate(C=>C.map(c=>window.kgmLookupPnrR23('ZQ7K3M',c[1].first||'',c[1].last||'').ok),CASES);
// 3) 舊查詢卡 r151／0812a：放欄位呼叫原函式
for(const [nm,v] of CASES){
 R['r151 '+nm]=await p.evaluate(v=>{S.mtOnly=null;S.mgResult=null;const d=document.createElement('div');d.innerHTML='<input id="r151Pnr" value="ZQ7K3M"><input id="r151First" value="'+(v.first||'')+'"><input id="r151Last" value="'+(v.last||'')+'">';document.body.appendChild(d);window.kgmLookupR151();d.remove();return {found:S.mtOnly==='ZQ7K3M',err:S.lookupErrR151||''}},v);
 R['0812a '+nm]=await p.evaluate(v=>{S.pnrBooking0812A=null;const d=document.createElement('div');d.innerHTML='<input id="pnr0812a" value="ZQ7K3M"><input id="pnrFirst0812a" value="'+(v.first||'')+'"><input id="pnrLast0812a" value="'+(v.last||'')+'"><input id="pnrConsent0812a" type="checkbox" checked>';document.body.appendChild(d);window.lookupPnr0812A();d.remove();return {found:S.pnrBooking0812A==='ZQ7K3M',err:S.pnrError0812A||''}},v);}
// 4) 寵物申請頁、客服案件頁（沒登入）
for(const pg of ['pet28','case28'])for(const [nm,v] of CASES){
 R[pg+' '+nm]=await p.evaluate(async([pg,v])=>{S.user=null;S.pet28=null;S.case28=null;S.view=pg;render();await new Promise(r=>setTimeout(r,500));
  const set=pg==='pet28'?window.kgmPetSetR1101A:window.kgmCaseSetR1101A;set('pnr','ZQ7K3M');set('first',v.first||'');set('last',v.last||'',1);await new Promise(r=>setTimeout(r,500));
  const t=document.getElementById('app').innerText;return {shows:t.indexOf('TPE')>=0&&/KX\d+/.test(t)&&(pg==='pet28'?/選擇航段/.test(t):/相關航段|整筆訂位/.test(t)),warn:(document.querySelector('.k60-warn')||{}).textContent||'',fields:document.querySelectorAll('.k28pet-grid input').length}},[pg,v]);}
// 5) AI 選位（前台 AI 對話）
for(const [nm,v] of CASES){
 R['k65 '+nm]=await p.evaluate(async v=>{S.user=(S.users||[]).find(x=>/^KGM/.test(x.id));window.kgmSeatAiStartR65();await new Promise(r=>setTimeout(r,600));
  const q=id=>document.getElementById(id);if(!q('k65Pnr'))return 'no form';q('k65Pnr').value='ZQ7K3M';if(q('k65First'))q('k65First').value=v.first||'';q('k65Last').value=v.last||'';window.kgmSeatAiFindR65();await new Promise(r=>setTimeout(r,500));
  const st=S.seatAiR65||{};return {found:st.pnr==='ZQ7K3M'&&st.step!=='pnr',msg:st.msg||''}},v);}
// 6) AI 寵物問題：登入的是別的會員，打別人的訂位代號
R.aiPet=await p.evaluate(async()=>{S.seatAiR65=null;S.user=(S.users||[]).find(x=>/^KGM/.test(x.id));S.view='home';render();try{kgmRestartAi0819I()}catch(_){}if(!S.aiOpen0819H)kgmToggleAi0819I();await new Promise(r=>setTimeout(r,800));
 const i=document.getElementById('aiInput');i.value='ZQ7K3M 我要帶狗';kgmSendAi0819I();await new Promise(r=>setTimeout(r,2500));
 const m=(document.getElementById('aiMessages')||{}).innerText||'';return {leak:/ZQ7K3M（KX|帶入訂位 ZQ7K3M/.test(m),pet28pnr:(S.pet28||{}).pnr||''}});
// 7) AI 寵物問題：自己的訂位照樣帶入
R.aiPetOwn=await p.evaluate(async()=>{const b=S.bookings.find(x=>x.pnr==='ZQ7K3M');b.userId=S.user.id;try{kgmRestartAi0819I()}catch(_){}await new Promise(r=>setTimeout(r,600));
 const i=document.getElementById('aiInput');i.value='ZQ7K3M 我要帶狗';kgmSendAi0819I();await new Promise(r=>setTimeout(r,2500));
 const m=(document.getElementById('aiMessages')||{}).innerText||'';b.userId='u_other';return {shows:/ZQ7K3M（KX/.test(m),pet28pnr:(S.pet28||{}).pnr||''}});
console.log('BOOKING',mk);console.log(JSON.stringify(R,null,1));console.log('DIALOGS',JSON.stringify(dlg));console.log('PAGE ERRORS',JSON.stringify(errs));
// 截圖：我的行程查詢卡（桌機）
await p.evaluate(()=>{S.user=null;S.mtOnly=null;S.tripsListR60=false;S.view='home';render();nav('mytrip')});await p.waitForTimeout(900);
const c=await p.$('.k172-find');if(c)await c.screenshot({path:'/tmp/j/k172_0101.png'});
await p.evaluate(()=>{S.pet28=null;S.view='pet28';render()});await p.waitForTimeout(700);const pf=await p.$('.k28pet-grid');if(pf)await pf.screenshot({path:'/tmp/j/pet_0101.png'});
await b.close();
// 手機
const b2=await chromium.launch();const c2=await b2.newContext({timezoneId:'Asia/Taipei',viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const m=await c2.newPage();await m.route(/workers\.dev/,r=>r.abort());
await m.addInitScript(()=>{window.KGM_SIDE='front'});await m.goto('file://'+F);await m.waitForTimeout(15000);
await m.evaluate(()=>{S.user=null;S.tripsListR60=false;nav('mytrip')});await m.waitForTimeout(900);const c3=await m.$('.k172-find');if(c3)await c3.screenshot({path:'/tmp/j/k172_0101m.png'});
await b2.close()})();
