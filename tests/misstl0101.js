// 0101A：H19 缺班時間線——每 2 秒記一次缺班數，並記下拆機收尾／補班／整年重建被呼叫的時間（UTC 時區、登入後台，跟 vfy6 一樣）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';const DUR=+(process.env.DUR||300);
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:process.env.TZID||'UTC',viewport:{width:1600,height:1200}})).newPage();
await p.route(/workers\.dev/,r=>r.abort());p.on('dialog',d=>d.dismiss());
await p.addInitScript(()=>{window.__tl0101=[];const t0=performance.now();const log=(k,x)=>window.__tl0101.push([Math.round((performance.now()-t0)/1000),k,x||'']);window.__log0101=log;
 const names=['kgmFixSplitR929','kgmCoverGapsR135','kgmRebuildFleetR72','kgmLiveCoverR135'];
 const seen={};setInterval(()=>{names.forEach(n=>{const f=window[n];if(typeof f==='function'&&!f.__w0101){const W=function(){const a=[...arguments].map(x=>typeof x==='object'?'obj':String(x)).join(',');const r=f.apply(this,arguments);if(n!=='kgmLiveCoverR135'||0){let m='';try{if(n==='kgmCoverGapsR135')m=' missing='+(r&&r.missing)+' fixed='+(r&&(r.fixed||r.filled||0))}catch(_){}log(n,'('+a+')'+m)}return r};W.__w0101=1;Object.keys(f).forEach(k=>{try{W[k]=f[k]}catch(_){}});window[n]=W}})},200);});
const t0=Date.now();
await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>{const a=document.getElementById("app");return a&&a.innerHTML.length>5000},null,{timeout:300000});
if(process.env.ADMIN!=='0')await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'}});
let last=-1,fd=false;
while((Date.now()-t0)/1000<DUR){
 const r=await p.evaluate(()=>{let c={missing:-1,missList:[]};try{c=window.kgmCoverGapsR135.__w0101?null:null}catch(_){}
   const f=window.kgmLiveCoverR135;let x;try{x=(f.__w0101?f:f)()}catch(e){x={missing:-2,missList:[e.message]}}
   return {m:x.missing,l:(x.missList||[]).slice(0,4),fd:!!window.KGM_FULLDONE_1006A}});
 const t=Math.round((Date.now()-t0)/1000);
 if(r.fd&&!fd){console.log('t='+t+' FULLDONE');fd=true}
 if(r.m!==last){console.log('t='+t+' missing='+r.m+' '+JSON.stringify(r.l));last=r.m}
 await p.waitForTimeout(2000);}
const tl=await p.evaluate(()=>window.__tl0101.filter(x=>x[1]!=='kgmLiveCoverR135'));
console.log('CALLS');tl.forEach(x=>console.log('  t≈'+x[0]+' '+x[1]+' '+x[2]));
await b.close()})();
