// 0101A：H19 缺班——開頁後各時間點印 kgmLiveCoverR135 的缺班清單（班號、日期、機型、原因）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:process.env.TZID||'Asia/Taipei',viewport:{width:1280,height:900}})).newPage();
await p.route(/workers\.dev/,r=>r.abort());p.on('dialog',d=>d.dismiss());const t0=Date.now();
await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>{const a=document.getElementById("app");return a&&a.innerHTML.length>5000},null,{timeout:300000});
if(process.env.ADMIN)await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'}});
await p.waitForTimeout(45000);
await p.waitForFunction(()=>!!window.KGM_FULLDONE_1006A,null,{timeout:150000,polling:1000}).catch(()=>{});
const snap=async tag=>{const r=await p.evaluate(()=>{const c=window.kgmLiveCoverR135();return {expected:c.expected,missing:c.missing,win:c.window,list:(c.missList||[]).slice(0,10),np:c.notPlanned}});
 console.log(tag,'t='+Math.round((Date.now()-t0)/1000)+'s',JSON.stringify(r));};
await snap('FULLDONE');
for(const w of (process.env.ADMIN?[5,30,60,120,180]:[5,30,60,120])){await p.waitForTimeout(w===5?5000:(w===30?25000:(w===60?30000:60000)));await snap('+'+w+'s');}
await b.close()})();
