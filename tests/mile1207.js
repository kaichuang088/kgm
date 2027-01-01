// 1207A 第九輪：0915A 哩程換算每次開頁都跑 → 新註冊會員第一次重新整理哩程 ×0.4、名下酬賓訂位扣的哩程也 ×0.4。量：照 doReg 建一位會員給 10,000 哩＋一筆酬賓訂位扣 5,000，重新整理兩次都要不變；第一次開頁的示範會員照樣換算（150,000→60,000）
const {chromium}=require('playwright');
(async()=>{const P='/tmp/j/nmprof';require('fs').rmSync(P,{recursive:true,force:true});const b=await chromium.launchPersistentContext(P,{viewport:{width:1440,height:1000},timezoneId:'Asia/Taipei'});const p=await b.newPage();
const ld=async()=>{await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:240000});await p.waitForFunction(()=>{const a=document.getElementById("app");return a&&a.innerHTML.length>5000},null,{timeout:240000});await p.waitForTimeout(15000)};
await ld();
console.log('MK',JSON.stringify(await p.evaluate(()=>{const u={id:'NEWMEM01',name:'NEW MEMBER',lastName:'MEMBER',firstName:'NEW',email:'nm@x',password:'x',pw:'x',miles:0,level:"Bronze",milesLog:[],flights:0,regDate:todayISO()};S.users=[...S.users,u];
 const uu=S.users.find(x=>x.id==='NEWMEM01');uu.miles=10000;uu.milesLog.push({date:todayISO(),type:'earn',amount:10000,balance:10000,reason:'test'});S.bookings=S.bookings||[];S.bookings.push({pnr:'NMTEST',userId:'NEWMEM01',isAward:true,milesDeducted:5000,status:'confirmed',bookedAt:todayISO()});save();return {n:S.users.length,flagged:S.users.filter(x=>x.mileageScaledR913).length}})));
await p.waitForTimeout(3000);
const R=[];for(let k=0;k<2;k++){await ld();R.push(await p.evaluate(()=>{const u=S.users.find(x=>x.id==='NEWMEM01');const bk=(S.bookings||[]).find(x=>x.pnr==='NMTEST');return {miles:u&&u.miles,flag:u&&u.mileageScaledR913,log:u&&u.milesLog.map(g=>g.amount),md:bk&&bk.milesDeducted,demo:(S.users.find(x=>x.id==='KGM100000')||{}).miles}}));console.log('LOAD'+k,JSON.stringify(R[k]))}
const ok=R.every(r=>r.miles===10000&&r.md===5000&&r.flag===true&&r.log[0]===10000);console.log((ok?'PASS':'FAIL')+' mile1207 '+JSON.stringify(R));
await b.close()})();
