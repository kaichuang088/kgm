// 1204（使用者：「後台卡頓 … I forgot but sometime when pressed」）：真的滑鼠點後台每個分頁＋分頁裡不會改資料的按鈕，量每次點擊的 Event Timing（按下到畫面更新）
// PHASE=early：開頁後馬上點（背景排班還在跑）；PHASE=late：機隊定案＋60 秒後才點。用法：PHASE=late node lag1204.js [檔案]
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html',PH=process.env.PHASE||'late',PER=+(process.env.PER||3);
const BAD=/刪除|delete|remove|移除|取消|cancel|核准|approve|拒絕|reject|送出|submit|儲存|save|付款|pay|登出|log ?out|重設|reset|清除|clear|退款|refund|開票|issue|發送|send|寄|mail|匯入|import|匯出|export|下載|download|列印|print|新增|add|建立|create|產生|generate|套用|apply|確認|confirm|執行|run|同步|sync|撤回|withdraw|停用|disable|啟用|enable|上傳|upload|改派|swap|指派|assign|鎖|lock|PDF/i;
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));p.on('dialog',d=>d.dismiss().catch(()=>{}));
 await p.addInitScript(()=>{window.__ev=[];try{new PerformanceObserver(l=>{l.getEntries().forEach(e=>{if(/click|pointerup|pointerdown|mousedown|mouseup/.test(e.name))window.__ev.push({n:e.name,d:Math.round(e.duration),s:e.startTime,pd:Math.round(e.processingEnd-e.processingStart),dl:Math.round(e.processingStart-e.startTime)})})}).observe({type:'event',buffered:true,durationThreshold:16})}catch(e){}});
 const t0=Date.now();await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 if(PH==='late'){await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});await p.waitForTimeout(60000)}else await p.waitForTimeout(8000);
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='dashboard';render()});await p.waitForTimeout(2000);
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('.p-admin-side button[onclick*="adminTab"]')].map(b=>({t:b.textContent.trim().slice(0,16),k:(/adminTab='([^']+)'/.exec(b.getAttribute('onclick'))||[])[1]})).filter(x=>x.k));
 const out=[];
 async function click(handle,label){const bb=await handle.boundingBox().catch(()=>null);if(!bb||bb.width<2||bb.height<2)return;
   await p.evaluate(()=>{window.__ev=[]});const st=Date.now();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(700);
   const ev=await p.evaluate(()=>window.__ev.slice());const mx=ev.reduce((m,e)=>e.d>m.d?e:m,{d:0});out.push({label,ms:mx.d,delay:mx.dl||0,proc:mx.pd||0,wall:Date.now()-st,at:Math.round((Date.now()-t0)/1000)})}
 for(const t of tabs){
   const h=await p.$('.p-admin-side button[onclick*="adminTab=\''+t.k+'\'"]');if(!h)continue;await h.scrollIntoViewIfNeeded().catch(()=>{});await click(h,'TAB '+t.t+' ['+t.k+']');await p.waitForTimeout(500);
   const btns=await p.$$('#app .p-admin-main button:visible, #app .p-admin-main summary:visible');let n=0;
   for(const x of btns){if(n>=PER)break;const txt=((await x.textContent().catch(()=>''))||'').trim().slice(0,24);if(!txt||BAD.test(txt))continue;
     const oc=(await x.getAttribute('onclick').catch(()=>''))||'';if(/adminTab|S\.view|location|open\(|delete|remove|cancel|save|pay|send/i.test(oc))continue;
     await x.scrollIntoViewIfNeeded().catch(()=>{});await click(x,'  '+t.k+' · '+txt);n++;
     if(await p.evaluate(()=>S.view!=='admin'))await p.evaluate(()=>{S.view='admin';render()})}
   await p.evaluate(k=>{if(S.adminTab!==k){S.adminTab=k;render()}},t.k)}
 out.sort((a,b)=>b.ms-a.ms);
 console.log('PHASE',PH,'clicks',out.length,'over200',out.filter(x=>x.ms>200).length,'over500',out.filter(x=>x.ms>500).length);
 out.slice(0,25).forEach(x=>console.log(String(x.ms).padStart(5),'ms  delay',String(x.delay).padStart(4),'proc',String(x.proc).padStart(4),' t+'+x.at+'s ',x.label));
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close()})();
