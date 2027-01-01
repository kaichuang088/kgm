// 0101A：沒登入、沒查詢過 → 前台任何一頁都不能出現這個瀏覽器裡別人的訂位（訂位代號／旅客姓名）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:'Asia/Taipei',viewport:{width:1280,height:900}})).newPage();
await p.route(/workers\.dev/,r=>r.abort());p.on('dialog',d=>d.dismiss());const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.KGM_SIDE='front'});
await p.goto('file://'+F);await p.waitForTimeout(22000);
await p.evaluate(()=>{const d=new Date(Date.now()+12*864e5).toISOString().slice(0,10);const f=Object.assign({},FLIGHTS.find(x=>x.fr==='TPE'&&!x.via),{date:d});
 S.bookings.push({pnr:'ZQ7K3M',status:'confirmed',ticketStatus:'issued',userId:'u_other',outF:f,outC:'Economy',fare:'E-S',pax:1,paxList:[{firstName:'DAMING',lastName:'WANGLEAK',type:'adult'}],
  irrops:{status:'replacement_offered'},notifs:[{msg:'ZQ7K3M 測試通知',date:d,read:false}]});});
const views=['home','mytrip','manage','status','upgrade','miles_page','prep','booking','profile','auth','notif','caselookup','pet28','case28','refund_r60','reissue_r59','resident_r39','cancel_r17','ticketService','trip','pnr','card31p','survey_r48','fare_products_r48','badge31','group23'];
const out={};
for(const v of views){
 out[v]=await p.evaluate(async v=>{S.user=null;S.mtOnly=null;S.mtOpen=null;S.mgResult=null;S.pnrBooking0812A=null;S.tripsListR60=false;S.pnrOpen=null;S.tripPnrR25=null;
  try{if(typeof nav==='function'&&['mytrip','manage','home','status','upgrade','miles_page','prep','profile','notif'].includes(v))nav(v);else{S.view=v;render()}}catch(e){return 'ERR '+e.message}
  await new Promise(r=>setTimeout(r,1300));const t=document.body.innerText;return (t.indexOf('ZQ7K3M')>=0||t.indexOf('WANGLEAK')>=0)?'LEAK':'ok'},v);}
console.log(JSON.stringify(out));console.log('PAGE ERRORS',JSON.stringify(errs.slice(0,5)));await b.close()})();
