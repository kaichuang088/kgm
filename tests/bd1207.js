// 1207A 第五輪：每算一天組員班表的毫秒（KGM_BD_R1207A：n／平均／最長）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});
 await p.waitForTimeout(+(process.env.T||150000));
 console.log(F.split('/').pop(),await p.evaluate(()=>{const B=window.KGM_BD_R1207A||{};return JSON.stringify({n:B.n,avg:Math.round(B.ms/B.n),max:Math.round(B.max)})}));await b.close()})();
