const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(20000);
 const r=await p.evaluate(()=>{const out=[];const d0='2026-12-07';const A=[].concat(FLIGHTS).filter(f=>f&&!f.partner&&!f.via&&/^KX\d{1,3}$/.test(f.code)&&window.kgmKxOutR1108B&&window.kgmKxOutR1108B(+f.code.slice(2)));
   let n=0,bad=[];A.forEach(f=>{let fo;try{fo=flyOn(f,new Date(d0+'T00:00:00'))}catch(e){}if(!fo)return;const pl=window.kgmPairLegR922(f.code,d0);if(!pl)return;n++;
     const o=window.kgmSeasonFlightR48(f,d0)||f,bk=window.kgmSeasonFlightR48(pl.back,pl.date)||pl.back;const ta=_utcOf(addDays(d0,+o.dd||0),o.arr,f.to),td=_utcOf(pl.date,bk.dep,pl.back.fr);
     let ok;try{ok=flyOn(pl.back,new Date(pl.date+'T00:00:00'))}catch(e){}if(!ok||td<ta+30*60000||td-ta>4*864e5)bad.push(f.code+'→'+pl.code+' '+pl.date)});
   out.push('KX35 → '+JSON.stringify(window.kgmPairLegR922('KX35',d0),(k,v)=>k==='out'||k==='back'?undefined:v));out.push('outbound pairs '+n+' bad '+bad.length+' '+bad.slice(0,10).join(', '));return out});
 console.log(r.join('\n'));await b.close()})();
