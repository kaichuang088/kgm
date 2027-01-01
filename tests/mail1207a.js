// 1207A 第五輪：全新開頁 150 秒內真的送到寄信 Worker 的請求（PNRS 應為 0）
// 開頁 150 秒：真的送到寄信 Worker 的請求，逐筆列訂位的旗標＋模擬判斷
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();const out=[];
 await p.route(/workers\.dev/,async r=>{const u=r.request().url(),bd=r.request().postData()||'';if(/schedule|notify|mail|send/i.test(u))out.push({u:u.replace(/^https:\/\/[^/]+/,'').slice(0,4000),bd:bd.slice(0,4000)});r.abort()});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(+(process.env.T||150000));
 const dec=x=>{let t=x.bd;const q=/[?&]p=([^&]+)/.exec(x.u);if(q){let s=decodeURIComponent(q[1]).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';t+=' '+Buffer.from(s,'base64').toString('utf8')}const m=/(?:^|&)p=([^&]+)/.exec(x.bd);if(m){let s=decodeURIComponent(m[1]).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';t+=' '+Buffer.from(s,'base64').toString('utf8')}return t};
 const D=out.map(dec);console.log('SAMPLE',D.filter(t=>/pnr/.test(t)).slice(0,3).map(t=>t.slice(0,300)).join('\n'));
 const cnt={};D.forEach(t=>{const m=/"pnr"\s*:\s*"([^"]+)"/.exec(t);if(m)cnt[m[1]]=(cnt[m[1]]||0)+1});const pn=Object.keys(cnt);console.log('PNRS',pn.length,'top',JSON.stringify(Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,8)));
 const info=await p.evaluate(pn=>pn.map(k=>{const b=(S.bookings||[]).find(x=>x&&x.pnr===k);if(!b)return {pnr:k,found:false};const flags=Object.keys(b).filter(x=>/sim|mock|demo|fake|seed|gen|auto|test|R10|R11|R92|R93/i.test(x)).map(x=>x+'='+String(b[x]).slice(0,20));
   return {pnr:k,found:true,mock:window.kgmIsMockBookingR1026C?!!kgmIsMockBookingR1026C(b):null,userId:b.userId||null,email:String(b.email||(b.contact||{}).email||'').replace(/^(.{3}).*@/,'$1***@'),created:b.createdAt||b.bookedAt||null,flags,keys:Object.keys(b).length}}),pn);
 console.log('REQ',out.length);console.log(JSON.stringify(info.slice(0,12),null,0).slice(0,6000));console.log('SKIP',await p.evaluate(()=>window.KGM_MAIL_MOCK_SKIP_R1120A));await b.close()})();
