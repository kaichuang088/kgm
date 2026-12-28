// 1207A 第六輪：驚喜包升等券——訂票頁說明＋方案卡標示、確認頁、里程升等頁（來源視窗第三選項、升等券區塊、按了升等）、票夾基本方案原因；
// 金卡選位頁規則與加長座位說明。沒有券的會員什麼都不顯示。
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html',OUT=process.env.OUT||'/tmp/j';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[],DL=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));p.on('dialog',d=>{DL.push(d.message().slice(0,160));d.accept()});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:240000});await p.waitForTimeout(18000);
 const R={};
 // 0) 沒有券：訂票頁不顯示
 R.none=await p.evaluate(async()=>{const u=S.users[0];u.level='Gold';S.user=u;const D=addDays(todayISO(),40);S.search=Object.assign({},S.search,{type:'OW',dep:D,fr:'TPE',to:'NRT',adt:1,chd:0,inf:0,pax:1,cabin:'Economy'});S.view='booking';S.phase='sel_out';render();
   const e=[...document.querySelectorAll('#app [onclick]')].find(e=>/toggleFarePanel\(0,/.test(e.getAttribute('onclick')));if(e)e.click();await new Promise(r=>setTimeout(r,800));return {ban:document.querySelectorAll('.k7u-ban').length,tags:document.querySelectorAll('.k7u-tag').length}});
 // 1) 給兩張券（一張不限航線、一張冷門航線 TPE-XXX）＋兩筆訂位（超值、基本）
 const setup=await p.evaluate(()=>{const u=S.users[0];const D=addDays(todayISO(),40);const f0=FLIGHTS.filter(x=>x.code==='KX181'&&!x.via)[0];const fo=Object.assign({},f0,kgmSeasonFlightR48(f0,D),{date:D});
   const mk=(fare,tag)=>{const pnr=tag+Math.random().toString(36).slice(2,6).toUpperCase();S.bookings.push({pnr,userId:u.id,email:u.email,search:{type:'OW',fr:fo.fr,to:fo.to,dep:D,pax:1},outF:fo,outC:fare,paxList:[{title:'MR',firstName:'TEST',lastName:'GOLD'}],seats:{},total:9000,curr:'TWD',bookedAt:new Date().toISOString(),status:'confirmed',ticketNumber:'297-11122233'+tag.length});return pnr};
   const fam=c=>FARES[c].familyR48||FARES[c].family;const eco=Object.keys(FARES).filter(c=>FARES[c].cabin==='Economy'&&!FARES[c].groupPlanR1026C);
   const val=eco.find(c=>fam(c)==='Value'),bas=eco.find(c=>fam(c)==='Basic');
   S.invR1103A=S.invR1103A||{};const I=S.invR1103A[u.id]=S.invR1103A[u.id]||[];I.push({id:'UPGT_ANY',type:'upg',route:'',exp:addDays(todayISO(),300),at:todayISO(),from:'p',used:false});I.push({id:'UPGT_COLD',type:'upg',route:'TPE-ZZZ',exp:addDays(todayISO(),300),at:todayISO(),from:'p',used:false});
   const pv=mk(val,'UV'),pb=mk(bas,'UB');save();return {pv,pb,val,bas}});
 R.setup=setup;
 // 2) 訂票頁：說明列＋方案卡標示（只有超值／豪華）
 R.sel=await p.evaluate(async()=>{S.view='booking';S.phase='sel_out';render();const e=[...document.querySelectorAll('#app [onclick]')].find(e=>/toggleFarePanel\(0,/.test(e.getAttribute('onclick')));if(e)e.click();await new Promise(r=>setTimeout(r,900));
   const ban=document.querySelector('.k7u-ban');const cards=[...document.querySelectorAll('#app article.k929-fare')].map(a=>({nm:(a.querySelector('.k929-nm')||{}).textContent||'',tag:!!a.querySelector('.k7u-tag'),sold:a.classList.contains('sold')}));
   return {ban:ban&&ban.innerText.slice(0,120),banN:document.querySelectorAll('.k7u-ban').length,cards}});
 await p.evaluate(()=>{const a=document.querySelector('#app .k7u-tag');if(a)a.closest('article').scrollIntoView({block:'center'})});await p.waitForTimeout(300);await p.screenshot({path:OUT+'/upg1207_sel.png'});
 const banEl=await p.$('.k7u-ban');if(banEl)await banEl.screenshot({path:OUT+'/upg1207_ban.png'}).catch(()=>{});
 // 3) 確認頁：超值 vs 基本
 R.conf=await p.evaluate(async s=>{const out={};for(const c of [s.val,s.bas]){S.outC=c;S.phase='confirm';render();await new Promise(r=>setTimeout(r,300));const b=document.querySelector('.k7u-ban');out[c]=b?b.innerText.slice(0,110):'(none)';out[c+'_pos']=b?Math.round(b.getBoundingClientRect().top):null}return out},setup);
 await p.screenshot({path:OUT+'/upg1207_confirm.png'});
 // 2b) 說明列：重畫 6 次仍只有 1 條、在訂位內容區裡、不在表頭之上；按 × 之後重畫、換步驟都不再出現
 R.ban2=await p.evaluate(async s=>{S.phase='sel_out';render();await new Promise(r=>setTimeout(r,400));for(let i=0;i<6;i++){render();await new Promise(r=>setTimeout(r,120))}await new Promise(r=>setTimeout(r,1700));const L=document.querySelectorAll('.k7u-ban');const b=L[0];const hd=document.querySelector('#app > header');
   const r0={n:L.length,inContent:!!(b&&b.closest('.booking-content')),belowHeader:!!(b&&hd&&b.getBoundingClientRect().top>=hd.getBoundingClientRect().bottom-1)};
   const x=document.querySelector('.k7u-ban .k7u-x');if(x)x.click();render();await new Promise(r=>setTimeout(r,1700));const n1=document.querySelectorAll('.k7u-ban').length;S.outC=s.val;S.phase='confirm';render();await new Promise(r=>setTimeout(r,1700));const n2=document.querySelectorAll('.k7u-ban').length;S.phase='sel_out';render();
   return Object.assign(r0,{afterClose:n1,afterCloseConfirm:n2})},setup);
 // 4) 里程升等頁：來源視窗第三選項
 R.upg0=await p.evaluate(async()=>{S.mileageSourceR4='';S.upgradePick0813=null;S.upgradeSuccess0813=null;nav('upgrade');await new Promise(r=>setTimeout(r,600));const d=document.querySelector('.r5-mile-dialog');return {dialog:!!d,src:!!document.querySelector('.k7u-src'),srcTxt:(document.querySelector('.k7u-src')||{}).innerText||''}});
 const dEl=await p.$('.r5-mile-dialog');if(dEl)await dEl.screenshot({path:OUT+'/upg1207_dialog.png'}).catch(()=>{});
 R.upg1=await p.evaluate(async s=>{const b=document.querySelector('.k7u-src');if(b)b.click();await new Promise(r=>setTimeout(r,700));const sec=document.getElementById('k7u-vou');
   return {dialog:!!document.querySelector('.r5-mile-dialog'),sec:!!sec,rows:sec?[...sec.querySelectorAll('.k7u-row')].map(r=>r.innerText.replace(/\s+/g,' ').slice(0,120)):[],cnt:sec&&(sec.querySelector('.k7u-cnt b')||{}).textContent}},setup);
 const sEl=await p.$('#k7u-vou');if(sEl)await sEl.screenshot({path:OUT+'/upg1207_section.png'}).catch(()=>{});
 // 5a) 票夾：基本方案寫原因
 R.wallet=await p.evaluate(async s=>{nav('inv31');await new Promise(r=>setTimeout(r,800));return [...document.querySelectorAll('.k31w-use button')].map(x=>(x.disabled?'[x] ':'')+x.textContent.trim())},setup);
 await p.screenshot({path:OUT+'/upg1207_wallet.png',fullPage:true});
 await p.evaluate(()=>{S.upgVouR1207A=1;nav('upgrade')});await p.waitForTimeout(700);
 // 5) 按「免費升至…」
 R.use=await p.evaluate(async s=>{const b=[...document.querySelectorAll('#k7u-vou .k7u-go')][0];if(!b)return {err:'no button'};const oc=b.getAttribute('onclick');b.click();await new Promise(r=>setTimeout(r,800));
   const bk=S.bookings.find(x=>x.pnr===s.pv),I=S.invR1103A[S.user.id];return {oc,outC:bk.outC,cab:FARES[bk.outC]&&FARES[bk.outC].cabin,used:I.filter(x=>x.used).map(x=>x.id+':'+x.usedOn),left:window.kgmUpgVouchersR1207A().length}},setup);
 // 7) 金卡選位頁：加長座位說明
 R.seat=await p.evaluate(async()=>{const D=addDays(todayISO(),40);const f0=FLIGHTS.filter(x=>x.code==='KX181'&&!x.via)[0];const f=Object.assign({},f0,kgmSeasonFlightR48(f0,D),{date:D});S.search=Object.assign({},S.search,{type:'OW',dep:D,fr:f.fr,to:f.to,adt:1,pax:1});S.outF=f;S.outC='E-C';S.inbF=null;S.view='booking';S.phase='seat';S.seatPhase='out';S.seats={};render();await new Promise(r=>setTimeout(r,900));
   const n=document.querySelector('.k71-note');return {k71:n?n.innerText.slice(0,140):'(none)',elite:!!document.querySelector('.k54-elite')}});
 console.log(JSON.stringify(R,null,1));console.log('DIALOGS',JSON.stringify(DL));console.log('ERRS',JSON.stringify(errs));await b.close()})();
