// 1201A 第三輪：後台時刻面板（依狀態顯示、只填中停機場就自動估算、改起飛重算、不中停、取消航班輸入班號）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1500,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[],dlg=[];p.on('pageerror',e=>{if(!/寄信服務/.test(e.message))errs.push(e.message.slice(0,150))});p.on('dialog',d=>{dlg.push(d.message().slice(0,120));d.accept()});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(25000);
 const D=await p.evaluate(()=>{for(let k=2;k<9;k++){const d=addDays(todayISO(),k);if(sortedFlights('BOS','TPE',d).some(f=>f.code==='KX40'))return d}return addDays(todayISO(),3)});   /* KX40 不是天天飛：找最近有飛的那天 */
 await p.evaluate(D=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adSearchFr='BOS';S.adSearchTo='TPE';S.adSearchDate=D;S.adEditKey='';render()},D);
 await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('button[onclick^="S.adEditKey="]').click());await p.waitForTimeout(1500);
 const vis=()=>p.evaluate(()=>{const v=e=>!!(e&&e.offsetParent);return {st:document.getElementById('adStatus').value,divert:v(document.getElementById('adDivertTo')&&document.getElementById('adDivertTo').closest('.k28-edit > div > div')),dvc:[...document.querySelectorAll('.k28-dvc')].some(v),block:v(document.querySelector('.st1201')),depIn:!!document.querySelector('.st1201 #adNewDep'),arrIn:!!document.querySelector('.st1201 #adNewArr')}});
 console.log('VIS0',JSON.stringify(await vis()));
 const vals=()=>p.evaluate(()=>{const g=id=>(document.getElementById(id)||{}).value;return {ap:g('adStopAp'),sa:g('adStopArr')+'+'+g('adStopArrDD'),sd:g('adStopDep')+'+'+g('adStopDepDD'),dep:g('adNewDep')+'+'+g('adDepDD'),arr:g('adNewArr')+'+'+g('adArrDD'),pv:(document.querySelector('.st1201-pv')||{}).innerText}});
 await p.evaluate(()=>{const e=document.getElementById('adStopAp');e.value='KIX';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(800);
 console.log('AUTO',JSON.stringify(await vals()));
 await p.screenshot({path:'/tmp/j/stopc_panel.png',clip:await p.evaluate(()=>{const r=document.querySelector('.k28-edit').getBoundingClientRect();return {x:r.x,y:r.y+window.scrollY,width:r.width,height:Math.min(r.height,900)}}),fullPage:true});
 await p.click('#adNewDep');await p.keyboard.type('01:00');await p.waitForTimeout(800);
 console.log('DEP0100',JSON.stringify(await vals()));
 await p.waitForTimeout(6000);console.log('AFTER6S',JSON.stringify(await vals()));
 await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(2000);
 const key=await p.evaluate(()=>Object.keys(S.flightOverrides).find(k=>/^KX\d+_/.test(k)&&(S.flightOverrides[k].stopR1201A||{}).ap==='KIX'));
 console.log('SAVED',key,JSON.stringify(await p.evaluate(k=>{const o=S.flightOverrides[k];return {status:o.status,dep:o.dep,arr:o.arr,arrDD:o.arrDD,stop:o.stopR1201A&&[o.stopR1201A.arr,o.stopR1201A.arrDD,o.stopR1201A.dep,o.stopR1201A.depDD].join(' '),crew:o.stopR1201A&&o.stopR1201A.crew&&o.stopR1201A.crew.need}},key)));
 await p.evaluate(D=>{S.view='status';S.stBoardR1019A=false;S.stByNo=false;S.stFr='BOS';S.stTo='TPE';S.stBase=D;S.stOff=0;render()},D);await p.waitForTimeout(1500);
 console.log('FRONT',JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.fs20-c');return c?c.innerText.replace(/\s+/g,' ').slice(0,330):null})));
 await p.screenshot({path:'/tmp/j/stopc_front.png'});
 /* 不中停 */
 await p.evaluate(k=>{S.view='admin';S.adminTab='status';S.adEditKey=k;render()},key);await p.waitForTimeout(1200);
 await p.click('.st1201-x');await p.waitForTimeout(800);console.log('CLEARUI',JSON.stringify(await vals()),await p.evaluate(()=>{const e=document.getElementById('adStopAp');return e.__k25ap?e.__k25ap.innerText:'nopicker'}));
 await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(1500);
 console.log('CLEARED',JSON.stringify(await p.evaluate(k=>(S.flightOverrides[k]||{}).stopR1201A||null,key)));
 /* Diverted 只顯示轉降 */
 await p.evaluate(k=>{S.adEditKey=k;render()},key);await p.waitForTimeout(1000);await p.selectOption('#adStatus','Diverted');await p.waitForTimeout(600);console.log('VIS_DV',JSON.stringify(await vis()));
 await p.selectOption('#adStatus','Cancelled');await p.waitForTimeout(600);console.log('VIS_CX',JSON.stringify(await vis()));
 /* 取消：輸入班號 */
 const r=await p.evaluate(()=>{const s=document.getElementById('cancelResolution0815');s.value='move_existing';s.dispatchEvent(new Event('change',{bubbles:true}));try{cancelResolutionToggle0815&&cancelResolutionToggle0815('move_existing')}catch(e){}return !!document.getElementById('cancelMovePref1R')});
 await p.waitForTimeout(1800);console.log('TYPEDBOX',r,await p.evaluate(()=>!!document.getElementById('cancelMoveTyped1R')));
 await p.fill('#cancelMoveTyped1R','999');await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(1000);
 console.log('BADCODE dlg',JSON.stringify(dlg.slice(-1)));
 await p.screenshot({path:'/tmp/j/stopc_cancel.png',fullPage:false});
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close()})();
