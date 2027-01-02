// 0101A 第三輪：案件查詢 R84 要案件編號＋名＋姓；Residence 同行者訂位代號要代號＋名＋姓
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({timezoneId:'Asia/Taipei',viewport:{width:1280,height:900}})).newPage();
await p.route(/workers\.dev/,r=>r.abort());const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.dismiss()});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.KGM_SIDE='front'});
await p.goto('file://'+F);await p.waitForTimeout(22000);
const R={};
const setup=await p.evaluate(()=>{const d=new Date(Date.now()+40*864e5).toISOString().slice(0,10);
 const f=Object.assign({},FLIGHTS.find(x=>x.fr==='TPE'&&x.acft==='A388'&&!x.via)||FLIGHTS.find(x=>x.fr==='TPE'&&!x.via),{date:d});
 S.bookings.push({pnr:'ZQ7K3M',status:'confirmed',ticketStatus:'issued',userId:'u_other',outF:f,outC:'Business',fare:'B-S',pax:1,paxList:[{firstName:'DAMING',lastName:'WANG',type:'adult'}]});
 S.bookings.push({pnr:'MYRES1',status:'confirmed',ticketStatus:'issued',userId:'KGMDEMO0911',outF:f,outC:'Business',fare:'B-S',pax:1,paxList:[{firstName:'MEI',lastName:'LIN',type:'adult'}]});
 const c=window.kgmOpenCaseR84({pnr:'ZQ7K3M',type:'refund',title:'測試案件',mockR1108A:true});
 return {code:f.code,date:d,caseId:c&&(c.id||(c.case&&c.case.id))}});
console.log('SETUP',JSON.stringify(setup));
// 1) 案件查詢頁：真的在畫面上輸入、按按鈕
const CASES=[['只給編號',{}],['編號＋姓',{last:'WANG'}],['姓名錯',{first:'XIAOMING',last:'WANG'}],['姓名對',{first:'DAMING',last:'WANG'}]];
// caselookup 會被導到 0831B 新版查詢頁（本來就要名＋姓），R84 函式沒有畫面入口 → 放欄位直接呼叫
for(const [nm,v] of CASES){
 R['R84 '+nm]=await p.evaluate(([id,v])=>{S._c84open=null;S._c84err='';const d=document.createElement('div');d.innerHTML='<input id="c84id" value="'+id+'"><input id="c84first" value="'+(v.first||'')+'"><input id="c84last" value="'+(v.last||'')+'">';document.body.appendChild(d);window.kgmCaseLookupR84();d.remove();return {open:!!S._c84open,err:S._c84err||''}},[setup.caseId,v]);}
// 0831B 新版案件查詢（畫面上真的填、按）：回歸
for(const [nm,v] of CASES){
 await p.evaluate(()=>{S.user=null;S.view='caselookup';render()});await p.waitForTimeout(1200);
 if(!await p.$('#caseNo0831B')){R['0831B '+nm]='頁面不在';continue}
 await p.fill('#caseNo0831B',setup.caseId);await p.fill('#caseFirst0831B',v.first||'');await p.fill('#caseLast0831B',v.last||'');
 await p.evaluate(()=>window.kgmCaseLookup0831B());await p.waitForTimeout(900);
 R['0831B '+nm]=await p.evaluate(id=>({found:document.getElementById('app').innerText.indexOf(id)>=0&&!document.getElementById('caseNo0831B')||/處理紀錄|案件進度|進度/.test(document.getElementById('app').innerText.split('案件查詢').pop()),txt:document.getElementById('app').innerText.replace(/\s+/g,' ').slice(0,0)}),setup.caseId);}
// 2) 同行者驗證（資格判斷函式，兩張表單都走這裡）
const CC=[['只給代號',{}],['代號＋姓',{companionLast:'WANG'}],['姓名錯',{companionFirst:'XIAOMING',companionLast:'WANG'}],['姓名對',{companionFirst:'DAMING',companionLast:'WANG'}],['不存在代號＋姓名',{pnr:'NOSUCH',companionFirst:'DAMING',companionLast:'WANG'}]];
for(const [nm,v] of CC){
 R['同行者 '+nm]=await p.evaluate(([s,v])=>{const e=window.kgmResidentEligibleR159(Object.assign({pnr:'MYRES1',code:s.code,date:s.date,companionPnr:v.pnr||'ZQ7K3M'},v));return {ok:e.ok,verified:!!e.companionVerified,why:e.why||''}},[setup,v]);}
// 3) 里程升等頁 Residence 出價表單（k173）：找到就真的填欄位
R.k173=await p.evaluate(async()=>{S.user=(S.users||[]).find(x=>x.id==='KGMDEMO0911');S.view='upgrade';render();await new Promise(r=>setTimeout(r,2500));
 const segs=window.kgmResUpgSegsR173();if(!segs.length)return {segs:0};
 S.resUpgPickR173=segs.find(x=>x.pnr==='MYRES1')?(segs.find(x=>x.pnr==='MYRES1').code+'|'+segs.find(x=>x.pnr==='MYRES1').date):null;render();await new Promise(r=>setTimeout(r,2000));
 return {segs:segs.length,pnr:!!document.getElementById('k173pnr'),first:!!document.getElementById('k173cfirst'),last:!!document.getElementById('k173clast')}});
if(R.k173.first){const el=await p.$('#k173pnr');await el.scrollIntoViewIfNeeded();await p.waitForTimeout(300);
 const box=await p.evaluateHandle(()=>document.getElementById('k173pnr').closest('form,section,.k173-form,.k173-card,div'));await p.screenshot({path:'/tmp/j/k173_0101.png',clip:await (async()=>{const bb=await el.boundingBox();return {x:0,y:Math.max(0,bb.y-160),width:1280,height:360}})()});}
// 4) 訂票頁 Residence 規則卡（k159）
R.k159=await p.evaluate(async([s])=>{S.user=(S.users||[]).find(x=>x.id==='KGMDEMO0911');const f=Object.assign({},FLIGHTS.find(x=>x.code===s.code),{date:s.date});S.outF=f;S.search=Object.assign(S.search||{},{from:f.fr,to:f.to,date:s.date,dep:s.date,cabin:'Resident',pax:1});S.outC='R';S.view='booking';S.phase='select';render();await new Promise(r=>setTimeout(r,3000));try{window.kgmSweepR159&&window.kgmSweepR159()}catch(_){}await new Promise(r=>setTimeout(r,500));
 const has=!!document.getElementById('k159comp');const el=document.getElementById('k159comp');return {has,first:!!document.getElementById('k159cfirst'),last:!!document.getElementById('k159clast'),res:!!document.querySelector('.k89-res,.k83-res')}},[setup]);
if(R.k159.has){await p.fill('#k159comp','ZQ7K3M');await p.fill('#k159cfirst','daming');await p.fill('#k159clast','wang');
 R.k159typed=await p.evaluate(s=>({st:[S.residentCompanionR159,S.residentCompFirstR0101A,S.residentCompLastR0101A],e:(function(){const e=window.kgmResidentEligibleR159({pnr:'MYRES1',code:s.code,date:s.date,companionPnr:S.residentCompanionR159,companionFirst:S.residentCompFirstR0101A,companionLast:S.residentCompLastR0101A});return {ok:e.ok,verified:!!e.companionVerified}})()}),setup);}
if(R.k159.has){const el=await p.$('.k159-rules');await el.scrollIntoViewIfNeeded();await p.waitForTimeout(300);await el.screenshot({path:'/tmp/j/k159_0101.png'});}
R.k159b=await p.evaluate(async()=>{const has=!!document.getElementById('k159comp');return {has,first:!!document.getElementById('k159cfirst'),last:!!document.getElementById('k159clast')}});
console.log(JSON.stringify(R,null,1));console.log('DIALOGS',JSON.stringify(dlg));console.log('PAGE ERRORS',JSON.stringify(errs.slice(0,5)));
await p.evaluate(()=>{S.user=null;S._c84open=null;S._c84err='';S.view='caselookup';render()});await p.waitForTimeout(700);
const c=await p.$('.k84-card');if(c)await c.screenshot({path:'/tmp/j/r84_0101.png'});
await b.close()})();
