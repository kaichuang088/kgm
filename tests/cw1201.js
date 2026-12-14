// 1201A 第四輪 C：組員屬性固定（重新整理不變；名單變長（需求增加）時已定案的人不變）
const {chromium}=require('playwright');const fs=require('fs');const F=process.argv[2]||'/tmp/j/kgm.html',UD='/tmp/j/cw1201_ud';
fs.rmSync(UD,{recursive:true,force:true});
async function load(tag,pre){const ctx=await chromium.launchPersistentContext(UD,{});const p=ctx.pages()[0]||await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 if(pre){await p.waitForTimeout(3000);await p.evaluate(pre);await p.waitForTimeout(500);await p.reload({waitUntil:'domcontentloaded'})}
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A&&window.kgmCrewDemandR121&&window.kgmCrewDemandR121.full,null,{timeout:300000}).catch(()=>{});await p.waitForTimeout(8000);
 const r=await p.evaluate(()=>{const P=kgmCrewPoolR121(),m={};(P.pilots||[]).concat(P.cabin||[]).forEach(x=>m[x.empId]=[x.fam,x.baseRankR1009B||x.rank,x.nat22,x.name,x.base].join('|'));
   return {m,n:[P.pilots.length,P.cabin.length],st:window.kgmCrewFixStatR1201A(),ls:(localStorage.getItem('kgm1201_crewfix')||'').length}});
 try{await p.evaluate(()=>{try{save()}catch(e){}});await p.waitForTimeout(1500)}catch(e){}
 await ctx.close();console.log(tag,'pool',r.n,'stat',JSON.stringify(r.st),'lsChars',r.ls,'errs',JSON.stringify(errs.slice(0,3)));return r}
function diff(a,b,lbl){let d=0,s=[];Object.keys(a.m).forEach(k=>{if(b.m[k]!==undefined&&a.m[k]!==b.m[k]){d++;if(s.length<5)s.push(k+' '+a.m[k]+' => '+b.m[k])}});
 const gone=Object.keys(a.m).filter(k=>b.m[k]===undefined).length;console.log(lbl,'changed',d,'gone',gone,JSON.stringify(s))}
(async()=>{const a=await load('L1');const b=await load('L2');diff(a,b,'L1→L2');
 const c=await load('L3',()=>{S.crewFixR1201A.head.pilot+=300;S.crewFixR1201A.head.cabin+=600;save()});diff(b,c,'L2→L3(+300/+600)');
 const d=await load('L4');diff(c,d,'L3→L4')})();
