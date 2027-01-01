// 1201A 第七輪：減少組員（kgm1201_cut ‰）後 45 天每班組員是否還滿、違規數；抽 600 人看班表連休與待命
const {chromium}=require('playwright');const CUT=process.env.CUT,F=process.argv[2]||'/tmp/j/kgm.html',DAYS=+(process.env.DAYS||45);
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 if(CUT!=null)await p.addInitScript(c=>{try{localStorage.setItem('kgm1201_cut',c)}catch(e){}},CUT);
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});const t0=Date.now();
 await p.waitForFunction(N=>{let n=0;for(let i=0;i<N;i++)if(kgmCrewHasDayR121(addDays(todayISO(),i)))n++;return n>=N},DAYS,{timeout:1500000,polling:10000}).catch(()=>{});
 const r=await p.evaluate(N=>{const P=kgmCrewPoolR121();let fl=0,shortP=0,shortC=0,viol=0,days=0,ex=[];
   for(let i=0;i<N;i++){const d=addDays(todayISO(),i);if(!kgmCrewHasDayR121(d))continue;days++;const pl=kgmCrewPlanR121(d);viol+=(pl.violations||[]).length;
     (pl.flights||[]).forEach(f=>{if(f.positioning)return;fl++;const np=(f.pilots||[]).filter(Boolean).length,nc=(f.cabin||[]).filter(Boolean).length;if(np<((f.complement||{}).n||0)){shortP++;if(ex.length<5)ex.push(d+' '+f.code+' P'+np+'/'+f.complement.n)}if(nc<(+f.requiredCabin||0)){shortC++;if(ex.length<5)ex.push(d+' '+f.code+' C'+nc+'/'+f.requiredCabin)}})}
   const all=P.pilots.concat(P.cabin);const H=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
   const smp=all.filter(x=>H(x.empId+'|smp')%50===0).slice(0,600);let t=performance.now(),maxOff=[],sbd=0,flyd=0,zero=0,weekBad=0;
   smp.forEach(x=>{const ros=kgmRosterR196(x.empId,N)||[];let run=0,mx=0,any=0;const wk={};ros.forEach(y=>{const L=(y.legs||[]).concat(y.dh||[]).filter(Boolean);const busy=L.length||y.standby||y.awayAt;if(L.length){flyd++;any=1}if(y.standby&&y.standby.homeR1201A)sbd++;
       if(busy){run=0}else{run++;if(run>mx)mx=run}const tt=new Date(y.date+'T12:00:00Z'),w=(tt.getUTCDay()+6)%7;tt.setUTCDate(tt.getUTCDate()-w);const k=tt.toISOString().slice(0,10);(wk[k]=wk[k]||{n:0,off:0}).n++;if(!L.length&&!y.standby)wk[k].off++});
     Object.keys(wk).forEach(k=>{if(wk[k].n===7&&wk[k].off<1)weekBad++});maxOff.push(mx);if(!any)zero++});
   const rosMs=(performance.now()-t)/Math.max(1,smp.length);maxOff.sort((a,b)=>a-b);
   return {cut:(window.kgmCrewFixStatR1201A&&kgmCrewFixStatR1201A().last||{}),pool:[P.pilots.length,P.cabin.length],days,flights:fl,shortP,shortC,viol,ex,sample:smp.length,noFly:zero,
     maxOffMed:maxOff[Math.floor(maxOff.length/2)],maxOffP90:maxOff[Math.floor(maxOff.length*.9)],maxOffGe14:maxOff.filter(v=>v>=14).length,homeSbDays:sbd,flyDays:flyd,weeksNoRest:weekBad,rosMs:Math.round(rosMs*10)/10}},DAYS);
 console.log('CUT',CUT,'wait',Math.round((Date.now()-t0)/1000)+'s',JSON.stringify(r));console.log('ERR',JSON.stringify(errs.slice(0,3)));await b.close()})();
