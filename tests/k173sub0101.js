const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:'Asia/Taipei',viewport:{width:1280,height:900}})).newPage();
await p.route(/workers\.dev/,r=>r.abort());await p.addInitScript(()=>{window.KGM_SIDE='front'});const dlg=[];p.on('dialog',d=>{dlg.push(d.message().slice(0,60));d.dismiss()});
await p.goto('file:///tmp/j/kgm.html');await p.waitForTimeout(20000);
const s=await p.evaluate(async()=>{const d=new Date(Date.now()+40*864e5).toISOString().slice(0,10);
 const f=Object.assign({},FLIGHTS.find(x=>x.fr==='TPE'&&x.acft==='A388'&&!x.via)||FLIGHTS.find(x=>x.fr==='TPE'&&!x.via),{date:d});
 S.bookings.push({pnr:'ZQ7K3M',status:'confirmed',ticketStatus:'issued',userId:'u_other',outF:f,outC:'Business',fare:'B-S',pax:1,paxList:[{firstName:'DAMING',lastName:'WANG',type:'adult'}]});
 S.bookings.push({pnr:'MYRES1',status:'confirmed',ticketStatus:'issued',userId:'KGMDEMO0911',outF:f,outC:'Business',fare:'B-S',pax:1,paxList:[{firstName:'MEI',lastName:'LIN',type:'adult'}]});
 S.user=(S.users||[]).find(x=>x.id==='KGMDEMO0911');S.view='upgrade';render();await new Promise(r=>setTimeout(r,2500));
 const sg=window.kgmResUpgSegsR173().find(x=>x.pnr==='MYRES1');S.resUpgPickR173=sg.code+'|'+sg.date;render();await new Promise(r=>setTimeout(r,2500));
 window.kgmPolicyGateR914=()=>true;return sg});
await p.addStyleTag({content:'.r5-mile-backdrop{display:none!important}'});
const out={};
for(const [nm,fi,la] of [['代號＋姓','','WANG'],['姓名錯','XIAOMING','WANG'],['姓名對','DAMING','WANG']]){
 const n0=dlg.length;
 await p.fill('#k173pnr','ZQ7K3M');await p.selectOption('#k173fb',{index:1});await p.fill('#k173cfirst',fi);await p.fill('#k173clast',la);
 const bids0=await p.evaluate(()=>(S.resMileBids6||S.resMileBidsR161||[]).length);
 await p.evaluate(([c,d])=>window.kgmResUpgSubmitR173(c,d),[s.code,s.date]);await p.waitForTimeout(800);
 out[nm]=dlg.slice(n0);}
console.log(JSON.stringify(out,null,1));await b.close()})();
