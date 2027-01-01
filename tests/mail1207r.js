// 開頁產生組員 DH 訂位後重新整理：記每一次真的送出的寄信請求時間，對照 mail120 裝好的時間
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html',U='/tmp/j/prof_m7_'+Date.now();
(async()=>{const ctx=await chromium.launchPersistentContext(U,{});const p=ctx.pages()[0]||await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.addInitScript(()=>{window.__m7=[];let v;Object.defineProperty(window,'__mail120',{configurable:true,get(){return v},set(x){v=x;window.__m7.push(['INSTALL',Math.round(performance.now())])}});
   const F0=window.fetch;window.fetch=function(u,i){try{const s=String(typeof u==='string'?u:(u&&u.url)||'');if(/workers\.dev\/(schedule|api\/notify)/.test(s)){const t=String((i&&i.body)||'');const m=/"pnr"\s*:\s*"([^"]+)"/.exec(t);window.__m7.push([m?m[1]:'?',Math.round(performance.now()),(new Error().stack||'').split('\n').slice(2,4).map(x=>x.trim().slice(0,70)).join('<')])}}catch(_){}return F0.apply(this,arguments)}});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(+(process.env.T1||170000));
 const a=await p.evaluate(()=>{try{save()}catch(_){}return (S.bookings||[]).filter(b=>b&&b.dhR929).length});await p.waitForTimeout(2000);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(25000);
 const L=await p.evaluate(()=>window.__m7);const inst=L.find(x=>x[0]==='INSTALL');const sends=L.filter(x=>x[0]!=='INSTALL');
 console.log('DH bookings before reload',a,'install at',inst&&inst[1],'sends',sends.length,'before install',sends.filter(x=>inst&&x[1]<inst[1]).length);
 console.log(JSON.stringify(sends.slice(0,6)));await ctx.close()})();
