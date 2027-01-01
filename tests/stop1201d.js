// 1201A 第四輪：中停換組員只挑員工檔裡的真人（不再用排班引擎的虛擬組員）＋時刻面板對齊成表格
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html',W=+(process.env.VW||1500);
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:W,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>{if(!/寄信服務/.test(e.message))errs.push(e.message.slice(0,150))});p.on('dialog',d=>d.accept());
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:200000}).catch(()=>{});
 const D=await p.evaluate(()=>{for(let i=3;i<12;i++){const d=addDays(todayISO(),i);if((sortedFlights('BOS','TPE',d)||[]).some(f=>/^KX\d+$/.test(f.code)))return d}return addDays(todayISO(),3)});   /* 1207A：找 KX40 有飛的日子（原本寫死 +3 天，碰到不飛的日子就找不到） */
 await p.evaluate(D=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adSearchFr='BOS';S.adSearchTo='TPE';S.adSearchDate=D;S.adEditKey='';render()},D);
 await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('button[onclick^="S.adEditKey="]').click());await p.waitForTimeout(1500);
 await p.evaluate(()=>{const e=document.getElementById('adStopAp');e.value='KIX';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(1000);
 if(!process.env.ONLYUI){await p.click('#adStopArr',{clickCount:3});await p.keyboard.type('04:35');await p.click('#adStopDep',{clickCount:3});await p.keyboard.type('06:05');await p.waitForTimeout(800)}   /* 使用者截圖的時刻：19h20 > 18h */
 const shot=async(n)=>{const c=await p.evaluate(()=>{const r=document.querySelector('.st1201').getBoundingClientRect();return {x:Math.max(0,r.x-8),y:r.y+window.scrollY-8,width:r.width+16,height:r.height+16}});await p.screenshot({path:'/tmp/j/'+n,clip:c,fullPage:true})};
 await shot('stopd_panel_'+W+'.png');
 console.log('LAYOUT',JSON.stringify(await p.evaluate(()=>{const g=document.querySelector('.st1201-g');const R=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.width)]};
   return {grid:!!g,dep:R('adNewDep'),depDD:R('adDepDD'),sArr:R('adStopArr'),sArrDD:R('adStopArrDD'),sDep:R('adStopDep'),sDepDD:R('adStopDepDD'),arr:R('adNewArr'),arrDD:R('adArrDD'),ddTxt:[...document.getElementById('adDepDD').options].map(o=>o.text).join(','),pv:(document.querySelector('.st1201-pv')||{}).innerText,scrollX:document.documentElement.scrollWidth>innerWidth}})));
 if(process.env.ONLYUI){console.log('ERR',JSON.stringify(errs));await b.close();return}
 await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(2000);
 const key=await p.evaluate(()=>Object.keys(S.flightOverrides).find(k=>(S.flightOverrides[k].stopR1201A||{}).ap==='KIX'));console.log('KEY',key);
 const t0=Date.now();let c=null;
 while(Date.now()-t0<400000){c=await p.evaluate(k=>{try{window.kgmStopCrewEvalR1201A(k)}catch(e){}const x=((S.flightOverrides[k]||{}).stopR1201A||{}).crew;return x&&x.v===2?x:null},key);if(c)break;await p.waitForTimeout(5000)}
 console.log('WAIT',Math.round((Date.now()-t0)/1000),'s');
 const chk=await p.evaluate(k=>{const c=S.flightOverrides[k].stopR1201A.crew,st={};(S.staff||[]).forEach(s=>{if(s&&s.empId)st[s.empId]=s});
   return {need:c&&c.need,elapsed:c&&c.elapsed,cap:c&&c.cap,ins:(c.ins||[]).map(x=>[x.posZH,x.outName,x.outVirt?'(虛)':'',x.inId,x.inName,x.from,st[x.inId]?(st[x.inId].role+'/'+(st[x.inId].employmentStatus||'active')):'NOT IN STAFF']),miss:c.miss,missL:(c.missL||[]).map(x=>x.posZH+' '+x.outName+(x.virt?'(虛)':'')),dhIn:c.dhIn&&c.dhIn.code,dhBack:c.dhBack&&c.dhBack.code}},key);
 console.log('CREW',JSON.stringify(chk,null,1));
 await p.evaluate(k=>{S.adEditKey=k;render()},key);await p.waitForTimeout(1500);await shot('stopd_crew_'+W+'.png');
 const id=(chk.ins[0]||[])[3];
 if(id){const role=await p.evaluate(id=>(S.staff.find(s=>s.empId===id)||{}).role,id);
   await p.evaluate(()=>{S.adminTab='sched';render()});await p.waitForTimeout(4000);
   const sel=role==='pilot'?'.k196-col:nth-child(1) .k196-ch input':'.k196-col:nth-child(2) .k196-ch input';
   await p.fill(sel,id);await p.waitForTimeout(800);
   console.log('SEARCH',id,role,JSON.stringify(await p.evaluate(s=>{const col=document.querySelector(s).closest('.k196-col');return {count:col.querySelector('.k196-ch em').textContent,rows:[...col.querySelectorAll('tbody tr[data-emp]')].filter(t=>!t.hidden).map(t=>t.innerText.replace(/\s+/g,' ').slice(0,80))}},sel)));}
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close()})();
