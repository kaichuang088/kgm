// 1207A：尖峰缺機師 → 記缺額（kgmCrewShortScanR1207A）→ 下次開頁多招人。用 kgm1201_cut 讓機師少 8% 故意造出缺人，同一個瀏覽器連開 3 次，看缺人班數有沒有下降。
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html',DAYS=+(process.env.DAYS||60),N=+(process.env.N||3),CUT=process.env.CUT||'80,100';
(async()=>{const dir='/tmp/j/xs1207_prof';require('fs').rmSync(dir,{recursive:true,force:true});
 for(let k=0;k<N;k++){const ctx=await chromium.launchPersistentContext(dir,{});const p=ctx.pages()[0]||await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
  await p.addInitScript(c=>{try{localStorage.setItem('kgm1201_cut',c)}catch(e){}},CUT);const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
  await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});const t0=Date.now();
  await p.waitForFunction(N=>{let n=0;for(let i=0;i<N;i++)if(kgmCrewHasDayR121(addDays(todayISO(),i)))n++;return n>=N},DAYS,{timeout:1500000,polling:10000}).catch(()=>{});
  const r=await p.evaluate(N=>{const P=kgmCrewPoolR121(),sc=kgmCrewShortScanR1207A(N);try{LS.setNow('kgm1201_crewfix',S.crewFixR1201A)}catch(e){}
    return {pool:[P.pilots.length,P.cabin.length],head:S.crewFixR1201A.head,fix:kgmCrewFixStatR1201A().last,scan:sc}},DAYS);
  await p.waitForTimeout(1500);console.log('LOAD',k+1,'wait',Math.round((Date.now()-t0)/1000)+'s',JSON.stringify(r));console.log('ERR',JSON.stringify(errs.slice(0,3)));await ctx.close()}
})();
