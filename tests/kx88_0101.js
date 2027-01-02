// 0101A：換季兩班（03-29 KX88 BKK→TPE、03-28 KX74 MUC→BKK）在機隊排班裡由誰、何時派到飛機；最後印 KGM_COVER120（補位紀錄）。用法：W=90000 node kx88_0101.js /tmp/j/kgm.html
// 換季那幾班（03-28 KX74 MUC→BKK、03-29 KX88 BKK→TPE）什麼時候從機隊排班消失：每 100ms 看一次，並記下動機隊的函式
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:process.env.TZID||'UTC',viewport:{width:1600,height:1200}})).newPage();
await p.route(/workers\.dev/,r=>r.abort());
await p.addInitScript(()=>{window.__ev=[];const t0=performance.now();const L=k=>window.__ev.push(Math.round((performance.now()-t0)/100)/10+' '+k);
 const W0=[['2027-03-29','KX88','BKK','TPE'],['2027-03-28','KX74','MUC','BKK']];
 const has=()=>{const TA=(typeof S!=='undefined'&&S.tailAssign)||{};const o=W0.map(()=>[]);for(const t in TA)(TA[t]||[]).forEach(x=>{if(!x||!x.date||x.positioningR830)return;const fr=x.fr||String(x.route||'').split('→')[0],to=x.to||String(x.route||'').split('→')[1];W0.forEach((w,i)=>{if(x.date===w[0]&&x.code===w[1]&&fr===w[2]&&to===w[3])o[i].push(t)})});return o.map(a=>a.join('/')||'NONE').join(' | ')};
 let last='';const chk=tag=>{const h=has();if(h!==last){L((tag||'poll')+' '+h);last=h}};
 setInterval(()=>{try{chk()}catch(e){L('ERR '+e.message)}},100);
 const N=['kgmFixSplitR929','kgmPairReturnR1004B','kgmVarietyR1012A','kgmRebuildFleetR72','kgmCoverGapsR135','kgmStrandHealR1120A','kgmIdleSpreadR1120A','kgmLiveCoverR135','kgmFleetAssignR922','kgmA35RotR1115A','kgmFixCrossSeasonR1120A'];
 setInterval(()=>{N.forEach(n=>{const f=window[n];if(typeof f==='function'&&!f.__k88){const W=function(){const a=last;const r=f.apply(this,arguments);const h=has();if(h!==a){L('CALL '+n+' → '+h);last=h}return r};W.__k88=1;Object.keys(f).forEach(k=>{try{W[k]=f[k]}catch(_){}});try{window[n]=W}catch(_){}}})},100)});
await p.goto('file://'+(process.argv[2]||'/tmp/j/kgm.html'));await p.waitForTimeout(+(process.env.W||120000));
console.log((await p.evaluate(()=>window.__ev)).join('\n'));console.log(JSON.stringify(await p.evaluate(()=>window.KGM_COVER120)));await b.close()})();
