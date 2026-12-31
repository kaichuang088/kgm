// 1207A 第九輪：酬賓機票開票完成頁（「酬賓機票－開票完成」＋您的訂位卡片）
// 用法：node aw1207.js            → 單程（台北→札幌）
//       RT=1 node aw1207.js       → 來回（兩張卡片並排）
//       VIA=1 TO=AKL node aw1207.js → 經停（雪梨經停，一張卡、經停 雪梨）
// 先用 aw1207b.js 在全新瀏覽器資料夾真的訂一張酬賓機票，再重新開頁量；也檢查重新整理兩次後扣的哩程不變（0915A 換算每次開頁再 ×0.4 的問題）
const {chromium}=require('playwright');const {spawnSync}=require('child_process');const fs=require('fs');const path=require('path');
const PROF='/tmp/j/aw1207prof';fs.rmSync(PROF,{recursive:true,force:true});
const r0=spawnSync('node',[path.join(__dirname,'aw1207b.js')],{env:Object.assign({},process.env,{PROF}),encoding:'utf8',timeout:520000});
const fin=(r0.stdout||'').split('\n').find(l=>/^FIN2 /.test(l));if(!fin){console.log('FAIL aw1207 booking',(r0.stdout||'').slice(-800),(r0.stderr||'').slice(-400));process.exit(1)}
console.log(fin.slice(0,200));
(async()=>{const b=await chromium.launchPersistentContext(PROF,{viewport:{width:1440,height:1000},timezoneId:'Asia/Taipei'});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
const bad=[];const md=[];
for(let k=0;k<3;k++){await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:240000});await p.waitForFunction(()=>{const a=document.getElementById("app");return a&&a.innerHTML.length>5000},null,{timeout:240000});await p.waitForTimeout(15000);
 md.push(await p.evaluate(()=>{const bk=(S.bookings||[]).filter(x=>x&&x.isAward).slice(-1)[0];return [bk.milesDeducted,bk.awardBreakdown0815&&bk.awardBreakdown0815.baseMiles]}))}
if(md.some(x=>x[0]!==md[0][0])||md[0][0]!==md[0][1])bad.push('miles '+JSON.stringify(md));
const show=()=>p.evaluate(()=>{const bk=(S.bookings||[]).filter(x=>x&&x.isAward).slice(-1)[0];S.user=S.users.find(u=>u.id===bk.userId)||S.user;S.pnr=bk.pnr;S.view='booking';S.phase='success';S.wlOpenR1207A={};render();window.scrollTo(0,0);return bk.pnr});
await show();await p.waitForTimeout(600);
const info=await p.evaluate(()=>{const bk=(S.bookings||[]).filter(x=>x&&x.isAward).slice(-1)[0];const s=document.querySelector('.step-bar');const t=(document.querySelector('.k7aw')||{innerText:''}).innerText;
 return {k7aw:!!document.querySelector('.k7aw'),step:s?getComputedStyle(s).display:'none',cards:document.querySelectorAll('.k7aw .k7w-card').length,miles:t.indexOf(Number(bk.milesDeducted).toLocaleString()+' 哩')>=0,ticket:!!document.querySelector('.k7aw .k7w-grid~*,.k7aw section~*'),mid:[...document.querySelectorAll('.k7aw .k7w-mid em')].map(e=>e.innerText),INT:/\bINT\b/.test([...document.querySelectorAll('.k7aw .k7w-card')].map(e=>e.innerText).join(' '))}});
console.log('INFO',JSON.stringify(info));
if(!info.k7aw)bad.push('no k7aw');if(info.step!=='none')bad.push('step-bar '+info.step);if(!info.miles)bad.push('miles text');if(info.INT)bad.push('INT terminal');
const want=process.env.RT?2:1;if(info.cards!==want)bad.push('cards '+info.cards+'≠'+want);
if(process.env.VIA&&!info.mid.some(x=>/經停/.test(x)))bad.push('via label '+info.mid);
for(const [w,h] of [[1440,1000],[1024,900],[768,1000],[390,844]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>{S.wlOpenR1207A={};render();window.scrollTo(0,0)});await p.waitForTimeout(500);
 const m=await p.evaluate(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.right)]};const cs=[...document.querySelectorAll('.k7aw .k7w-card')].map(r);return {ok:r(document.querySelector('.k7aw-ok')),h2:r(document.querySelector('.k7aw-sec h2')),grid:r(document.querySelector('.k7aw .k7w-grid')),cs,hs:document.documentElement.scrollWidth>innerWidth+1}});
 const L=m.ok[0],R=m.ok[1];if(m.h2[0]!==L||m.grid[0]!==L||m.grid[1]!==R||Math.min(...m.cs.map(c=>c[0]))!==L||Math.max(...m.cs.map(c=>c[1]))!==R)bad.push(w+' edges '+JSON.stringify(m));if(m.hs)bad.push(w+' hscroll');
 if(w>=900&&want===2&&m.cs[0][1]>=m.cs[1][0])bad.push(w+' not side by side');if(w<900&&want===2&&m.cs[0][0]!==m.cs[1][0])bad.push(w+' not stacked');
 await p.click('.k7aw .k7w-tg');await p.waitForTimeout(400);
 const o=await p.evaluate(()=>{const e=document.querySelector('.k7aw-more');return e?{t:e.innerText.replace(/\s+/g,' '),cols:getComputedStyle(e).gridTemplateColumns}:null});
 if(!o||!/總飛行時間/.test(o.t)||!/票價規則/.test(o.t)||!/更改/.test(o.t)||!/退票/.test(o.t)||!/行李/.test(o.t))bad.push(w+' open '+(o&&o.t.slice(0,120)));
 if(process.env.VIA&&o&&!/經停・停留/.test(o.t))bad.push(w+' no stop line');
}
await p.setViewportSize({width:1440,height:1000});
const cash=await p.evaluate(()=>{const bk=(S.bookings||[]).filter(x=>x&&!x.isAward).slice(-1)[0];if(!bk)return null;S.pnr=bk.pnr;render();return {k7aw:!!document.querySelector('.k7aw'),old:!!document.querySelector('.booking-success0809g'),step:(document.querySelector('.step-bar')?getComputedStyle(document.querySelector('.step-bar')).display:'')}});
if(cash&&(cash.k7aw||!cash.old||cash.step==='none'))bad.push('cash page changed '+JSON.stringify(cash));
if(errs.length)bad.push('errs '+errs.join(' | '));
console.log((bad.length?'FAIL':'PASS')+' aw1207 '+JSON.stringify({mode:process.env.RT?'RT':process.env.VIA?'VIA':'OW',miles:md,bad}));await b.close();process.exit(bad.length?1:0)})();
