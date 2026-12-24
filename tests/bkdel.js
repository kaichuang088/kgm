// A 建訂位（MOCK=1 帶 mockR1108A）→ 存檔 → 看 localStorage 有沒有 → 開 B → B 有沒有 → A 還有沒有
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';const MOCK=process.env.MOCK==='1';
(async()=>{const br=await chromium.launch();const ctx=await br.newContext();await ctx.route(/workers\.dev/,r=>r.abort());
 const A=await ctx.newPage();await A.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await A.waitForTimeout(25000);
 const pnr=await A.evaluate(M=>{const D=addDays(todayISO(),1);const f=(sortedFlights('TPE','NRT',D)||[]).find(x=>/^KX\d+$/.test(x.code));const pnr='BL'+Math.random().toString(36).slice(2,6).toUpperCase();
   const b={pnr,search:{type:'OW',fr:'TPE',to:'NRT',dep:D,pax:1},outF:Object.assign({},f,{date:D}),outC:'E-T',paxList:[{title:'MR',firstName:'A',lastName:'B'}],status:'confirmed',bookedAt:new Date().toISOString(),total:1};if(M)b.mockR1108A=true;S.bookings.push(b);save();return pnr},MOCK);
 await A.waitForTimeout(4000);await A.evaluate(p=>{S.bookings=S.bookings.filter(x=>x.pnr!==p);save()},pnr);   /* 先存好，再刪掉，刪完立刻開 B */
 const t=async(p,lab)=>{const r=await p.evaluate(pnr=>{let raw='';for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);const v=localStorage.getItem(k)||'';if(v.indexOf(pnr)>=0)raw+=k+' '}return {mem:!!(S.bookings||[]).find(x=>x&&x.pnr===pnr),ls:raw,n:(S.bookings||[]).length}},pnr);console.log(lab,JSON.stringify(r))};
 await t(A,'A+0s');
 const B=await ctx.newPage();await B.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await B.waitForTimeout(3000);await t(B,'B+3s');await t(A,'A(after B open 3s)');
 await B.waitForTimeout(22000);await t(B,'B+25s');await t(A,'A(after B 25s)');
 await A.waitForTimeout(20000);await t(B,'B+45s');await t(A,'A(after B 45s)');
 await br.close()})();
