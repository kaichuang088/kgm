// 1207A 第十輪：松山 14 班（A／B 線＋金浦＋KX169/170 換機）整年每天：實際派的飛機機型＝acftOfFlight＝販售查詢 f.acft
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:'Asia/Taipei'})).newPage();await p.route(/workers\.dev/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:240000});await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:200000}).catch(()=>{});await p.waitForTimeout(8000);
console.log(JSON.stringify(await p.evaluate(()=>{const ty=t=>{try{return _typeOfTail(t)}catch(e){return '?'}};const TA=S.tailAssign;const idx={};
 Object.keys(TA).forEach(t=>(TA[t]||[]).forEach(r=>{if(r&&r.date)(idx[r.date+'|'+r.code]=idx[r.date+'|'+r.code]||[]).push(t)}));
 const C=[['KX163','TSA','HND'],['KX164','HND','TSA'],['KX387','TSA','SHA'],['KX388','SHA','TSA'],['KX385','TSA','SHA'],['KX386','SHA','TSA'],['KX165','TSA','HND'],['KX166','HND','TSA'],['KX168','HND','TSA'],['KX151','TSA','GMP'],['KX152','GMP','TSA'],['KX167','TSA','HND'],['KX169','TPE','HND'],['KX170','HND','TPE']];
 const pre=acftOfFlight('KX164','2027-01-02','HND','TSA');const T=todayISO();let days=0,checked=0,mism=[],noTail=[],sellMis=[],cnt={};
 for(let i=0;i<360;i++){const d=addDays(T,i);days++;
  C.forEach(([c,fr,to])=>{const a=acftOfFlight(c,d,fr,to);const tl=idx[d+'|'+c]||[];
   if(c==='KX169'||c==='KX170'){if(a==='A21N')return}
   checked++;cnt[c+':'+a]=(cnt[c+':'+a]||0)+1;
   if(!tl.length){noTail.push(d+' '+c);return}
   const tt=[...new Set(tl.map(ty))];if(tt.length!==1||tt[0]!==a)mism.push(d+' '+c+' acft='+a+' tails='+tl.map(t=>t+'('+ty(t)+')').join('/'));
   if(i<120&&i%3===0&&!/KX169|KX170/.test(c)){const s=(sortedFlights(fr,to,d)||[]).find(x=>x.code===c);if(s&&s.acft!==a)sellMis.push(d+' '+c+' sell='+s.acft+' acft='+a)}
  })}
 const post=acftOfFlight('KX164','2027-01-02','HND','TSA');return {pre,post,days,checked,mism:mism.length,mismS:mism.slice(0,8),noTail:noTail.length,noTailS:noTail.slice(0,8),sellMis:sellMis.length,sellS:sellMis.slice(0,5),cnt}})));console.log('ERRS',errs.length);await b.close()})();
