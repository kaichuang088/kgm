// 真實訂位（前台 doPay 流程）有沒有照送寄信請求；同時看模擬訂位擋了幾筆
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();const out=[];
 await p.route(/workers\.dev/,async r=>{const u=r.request().url();if(/schedule|notify/.test(u))out.push(u.replace(/^https:\/\/[^/]+/,'').slice(0,40)+' '+(r.request().postData()||'').slice(0,120));r.abort()});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(20000);
 const pn=await p.evaluate(()=>{const b={pnr:'RL7Q2X',status:'confirmed',email:'pax@example.com',contact:{email:'pax@example.com'},userId:'u_real1207',paxList:[{first:'MING',last:'WANG',title:'MR'}],
   out:{code:'KX181',fr:'TPE',to:'NRT',date:addDays(todayISO(),3),dep:'07:50',arr:'11:55'},total:12000,curr:'TWD',createdAt:new Date().toISOString(),ticketNumbers:['2971234567890']};
   return {mock:window.kgmIsMockBookingR1026C?kgmIsMockBookingR1026C(b):null,b}});
 await p.evaluate(b=>{S.bookings.unshift(b);try{save()}catch(_){}
   const body=JSON.stringify({pnr:b.pnr,email:'pax@example.com',segments:[],events:['checkin.open']});
   return fetch('https://kgm-email.amychen-640413.workers.dev/schedule/booking-notifications',{method:'POST',headers:{'Content-Type':'application/json'},body}).catch(()=>0)},pn.b);
 await p.evaluate(()=>{const m=(S.bookings||[]).find(b=>b&&b.dhR929);if(!m)return 0;return fetch('https://kgm-email.amychen-640413.workers.dev/schedule/booking-notifications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pnr:m.pnr,email:'x@kgm-airways.com',segments:[]})}).catch(()=>0)});
 await p.waitForTimeout(1500);
 console.log('real predicate mock=',pn.mock,'| sent',out.filter(x=>/RL7Q2X/.test(x)).length,'real; total sent',out.length,'| skip early',await p.evaluate(()=>window.KGM_MAIL_MOCK_SKIP_R1207A||0),'mail120',await p.evaluate(()=>window.KGM_MAIL_MOCK_SKIP_R1120A||0));
 console.log(JSON.stringify(out.slice(0,4)));await b.close()})();
