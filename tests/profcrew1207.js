// 全新瀏覽器：機隊排完後錄 120 秒，只彙總組員引擎 buildDay121 底下的樣本
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1360,height:950}});const p=await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 const cdp=await ctx.newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:250000}).catch(()=>{});
 await cdp.send('Profiler.start');await p.waitForTimeout(+(process.env.T||120000));const {profile}=await cdp.send('Profiler.stop');
 const days=await p.evaluate(()=>{let n=0;for(let i=0;i<60;i++)if(kgmCrewHasDayR121(addDays(todayISO(),i)))n++;return n});
 const N={};profile.nodes.forEach(n=>N[n.id]=n);const par={};profile.nodes.forEach(n=>(n.children||[]).forEach(c=>par[c]=n.id));
 const name=n=>{const c=n.callFrame;return (c.functionName||'(anon)')+':'+(c.lineNumber+1)};
 const tot={},self={};let inB=0;const dt=profile.timeDeltas;
 for(let i=0;i<profile.samples.length;i++){const w=(dt[i+1]||500)/1000;let x=profile.samples[i],chain=[];while(x!=null&&N[x]){chain.push(name(N[x]));x=par[x]}
  if(!chain.some(k=>(process.env.FOCUS?new RegExp(process.env.FOCUS):/^buildDay121:/).test(k)))continue;inB+=w;const s=chain[0];self[s]=(self[s]||0)+w;const seen={};chain.forEach(k=>{if(!seen[k]){seen[k]=1;tot[k]=(tot[k]||0)+w}})}
 const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>Math.round(v)+'ms '+k);
 console.log('days ready',days,'buildDay121 ms',Math.round(inB));console.log('TOTAL\n '+top(tot,40).join('\n '));console.log('SELF\n '+top(self,25).join('\n '));await b.close()})();
