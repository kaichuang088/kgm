// 1207A 第五輪：組員引擎比對模式（KGM_CHK_R1207A=1，新舊挑人算法都跑，mis／turn／ox 應全為 0）
// 比對模式：新舊算法都跑，數不同的次數（應全部 0）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html',N=+(process.env.N||20);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await ctx.addInitScript(()=>{window.KGM_CHK_R1207A=1});const p=await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});
 await p.waitForFunction(N=>{for(let i=0;i<N;i++)if(!kgmCrewHasDayR121(addDays(todayISO(),i)))return false;return true},N,{timeout:1500000,polling:5000}).catch(()=>{});
 console.log(await p.evaluate(()=>{let n=0;for(let i=0;i<60;i++)if(kgmCrewHasDayR121(addDays(todayISO(),i)))n++;return JSON.stringify({days:n,calls:window.KGM_CHK_N_R1207A,mis:window.KGM_CHK_MIS_R1207A||0,turn:window.KGM_CHK_TURN_R1207A||0,ox:window.KGM_CHK_OX_R1207A||0})}),'errs',errs.length,errs.slice(0,3));await b.close()})();
