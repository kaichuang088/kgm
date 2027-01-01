// 1201A：整年（2026-12-01～2027-11-30）每天、同出發地→同目的地自營班起飛間隔 <60 分（含跨午夜：前一天最後一班 vs 當天第一班）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm1201_w1.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(25000);
 const t0=Date.now();
 const r=await p.evaluate(()=>{const pairs={};(FLIGHTS||[]).forEach(f=>{if(f&&!f.partner&&/^KX\d{1,3}$/.test(f.code)){pairs[f.fr+'-'+f.to]=1;if(f.via){String(f.via).split(/[,\/ ]+/).filter(Boolean).forEach(v=>{pairs[f.fr+'-'+v]=1;pairs[v+'-'+f.to]=1})}}});
   const mn=t=>{const a=String(t).split(':');return +a[0]*60+ +a[1]};
   const days=[];const d0=new Date('2026-12-01T12:00:00');for(let i=0;i<365;i++)days.push(new Date(d0.getTime()+i*864e5).toISOString().slice(0,10));
   const out={};let n=0;
   Object.keys(pairs).forEach(k=>{const [fr,to]=k.split('-');let prev=null;days.forEach(d=>{let fs=[];try{fs=(sortedFlights(fr,to,d)||[]).filter(f=>!f.partner&&/^KX\d{1,3}$/.test(f.code)&&f.fr===fr&&f.to===to)}catch(_){}n++;
     fs=fs.map(f=>({c:f.code,t:mn(f.dep),dep:f.dep})).sort((a,b)=>a.t-b.t);
     const add=(a,b2,g,lab)=>{const key=k+' '+a.c+'/'+b2.c+lab;(out[key]=out[key]||[]).push(d.slice(5)+' '+a.dep+'→'+b2.dep+' ('+g+')')};
     for(let i=1;i<fs.length;i++){const g=fs[i].t-fs[i-1].t;if(g<60)add(fs[i-1],fs[i],g,'')}
     if(prev&&prev.length&&fs.length){const a=prev[prev.length-1],c=fs[0];const g=c.t+1440-a.t;if(g<60)add(a,c,g,' 跨午夜')}
     prev=fs})});
   return {out,n,np:Object.keys(pairs).length}});
 console.log('pairs',r.np,'calls',r.n,'ms',Date.now()-t0);
 const ks=Object.keys(r.out).sort();ks.forEach(k=>console.log(k,' :: ',r.out[k].length,'天 ',r.out[k].slice(0,4).join(', ')));
 console.log('TOTAL',ks.length);await b.close()})();
