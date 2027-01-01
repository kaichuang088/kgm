// 1207A：旅客證明文件。建一張兩位旅客的訂位：去程昨天人工延誤＋組員調位降艙＋載重換座位＋行李改運；回程 5 天後取消＋超賣改搭；
// 另一張被取消改訂（irropsReplaceBookingSeg0815）→ 原航班取消證明。看清單、前台我的行程卡片、點開文件內容、後台查詢與證明編號查驗、重新整理後紀錄還在。
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';const OUT=process.env.OUT||'/tmp/j';
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:Number(process.env.DSF||1)});const p=await ctx.newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)+' @ '+String(e.stack||'').split('\n').slice(1,5).join(' | ').slice(0,400)));p.on('dialog',d=>d.accept());const RQ={};let PH='pre';p.on('request',r=>{if(/workers\.dev/.test(r.url())){if(PH==='post'&&(global.BODY=global.BODY||[]).length<4&&r.method()==='POST'&&/notif|notify/.test(r.url()))global.BODY.push(r.url().replace(/^.*workers\.dev/,'')+' '+String(r.postData()||'').slice(0,500));const k=PH+' '+r.method()+' '+r.url().replace(/^.*workers\.dev/,'').slice(0,40);RQ[k]=(RQ[k]||0)+1}});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(25000);
 const setup=await p.evaluate(()=>{const T=todayISO(),Y=addDays(T,-1),N=addDays(T,5);
   const fl=(f,d)=>{try{return flyOn(f,new Date(d+'T00:00:00'))}catch(e){return false}};const A=[].concat(FLIGHTS,S.customFlights||[]).filter(f=>f&&/^KX\d+$/.test(f.code)&&!f.via&&!f.partner);
   const fo=A.find(f=>f.fr==='TPE'&&f.to==='NRT'&&fl(f,Y))||A.find(f=>f.fr==='TPE'&&fl(f,Y));
   const fi=A.find(f=>f.fr===fo.to&&f.to==='TPE'&&fl(f,N));
   const biz=Object.keys(FARES).find(k=>FARES[k].cabin==='Business'&&!/G$/.test(k)),eco=Object.keys(FARES).find(k=>FARES[k].cabin==='Economy'&&!/G$/.test(k));
   const so=(sortedFlights(fo.fr,fo.to,Y)||[]).find(x=>x.code===fo.code)||fo;const dep0=so.dep;const h=(+dep0.split(':')[0]+2)%24,dep1=String(h).padStart(2,'0')+':'+dep0.split(':')[1];
   S.flightOverrides=S.flightOverrides||{};S.flightOverrides[fo.code+'_'+Y]={status:'Delayed',dep:dep1,depRemark:'航管流量管制'};
   S.flightOverrides[fi.code+'_'+N]={status:'Cancelled',reason:'颱風'};
   const pnr='CT'+Math.random().toString(36).slice(2,6).toUpperCase();
   const b={pnr,search:{type:'RT',fr:fo.fr,to:fo.to,dep:Y,pax:2},outF:Object.assign({},fo,{date:Y}),outC:biz,inbF:Object.assign({},fi,{date:N}),inbC:eco,
     paxList:[{title:'MR',firstName:'DAMING',lastName:'WANG',email:'t1@example.com'},{title:'MS',firstName:'MEI',lastName:'LIN',email:'t2@example.com'}],
     seats:{out:{'5A':true,'5C':true}},total:50000,curr:'TWD',bookedAt:new Date().toISOString(),status:'confirmed',mockR1108A:true,ticketNumber:'297-1234567890',
     dhBumpR1007A:[{kind:'basic',id:'x1',pnr,name:'LIN/MEI MS',real:true,seg:'out',code:fo.code,fr:fo.fr,dest:fo.to,date:Y,from:'Business',to:'Economy',seat:'31C',refund:12000,status:'open',at:new Date().toISOString()}],
     plMoveR1101A:[{seg:'out',code:fo.code,date:Y,from:'5A',to:'7A',fromShow:'5A',toShow:'7A',name:'WANG/DAMING',reason:'payload',comp:{miles:3000}}],
     compR929:[{seg:'inb',act:'ovbflight',usd:200,miles:0,amount:6000,meal:true,hotel:false,from:fi.code+' '+N,to:'KX999 '+addDays(N,1),at:new Date().toISOString(),by:'K1'}]};
   S.bookings.push(b);S.bagMovesR1023A=S.bagMovesR1023A||[];S.bagMovesR1023A.push({id:'BMT1',code:fo.code,date:Y,fr:fo.fr,to:fo.to,toCode:'KX101',toDate:addDays(Y,1),pid:'p',i:0,kg:23,tag:'KX123456',pnr,name:'WANG/DAMING'});
   /* 第二張：取消改訂（three_preferences 沒寫原航班）→ 包裝在蓋掉之前記下原航班 */
   const N2=addDays(T,9);const f2=A.find(f=>f.fr==='TPE'&&f.to==='HKG'&&fl(f,N2))||A.find(f=>f.fr==='TPE'&&fl(f,N2)&&f.code!==fo.code);
   const alt=(sortedFlights(f2.fr,f2.to,N2)||[]).find(x=>x.code!==f2.code);
   const b2={pnr:pnr+'X',search:{type:'OW',fr:f2.fr,to:f2.to,dep:N2,pax:1},outF:Object.assign({},f2,{date:N2}),outC:eco,paxList:[{title:'MR',firstName:'TEST',lastName:'CHEN'}],status:'confirmed',mockR1108A:true,bookedAt:new Date().toISOString(),total:9000};
   S.bookings.push(b2);S.flightOverrides[f2.code+'_'+N2]={status:'Cancelled'};
   const wrapped=!!(window.irropsReplaceBookingSeg0815&&window.irropsReplaceBookingSeg0815.__cert1207);
   if(alt){irropsReplaceBookingSeg0815(b2,'out',Object.assign({},alt,{date:N2}));b2.irrops={status:'admin_rebooked',resolution:'three_preferences',replacement:Object.assign({},alt,{date:N2})}}
   save();
   const L=kgmPaxCertsR1207A(b).map(c=>c.t+':'+c.code+':'+c.date+':'+(c.who||'*'));const L2=kgmPaxCertsR1207A(b2).map(c=>c.t+':'+c.code+':'+c.date);
   return {pnr,Y,N,out:fo.code+' '+fo.fr+'-'+fo.to+' '+dep0+'→'+dep1,inb:fi.code,wrapped,alt:alt&&alt.code,orig:b2.certOrigR1207A,L,L2}});
 console.log(JSON.stringify(setup,null,1));
 /* 前台我的行程 */
 await p.evaluate(pnr=>{const b=S.bookings.find(x=>x.pnr===pnr);S.mgResult=b;S.mtOnly=pnr;S.mtOpen=null;S.mtPick=null;nav('mytrip')},setup.pnr);await p.waitForTimeout(2500);
 const card=await p.evaluate(()=>{const c=document.querySelector('.cert1207-pax');if(!c)return null;c.scrollIntoView();const r=c.getBoundingClientRect();return {n:c.querySelectorAll('.cert1207-b').length,txt:c.innerText.replace(/\s+/g,' ').slice(0,600),w:Math.round(r.width),afterTrip:!!(c.previousElementSibling&&c.previousElementSibling.classList.contains('k56-trip'))}});
 console.log('#ERRS','CARD',errs.length);console.log('CARD',JSON.stringify(card));await p.waitForTimeout(400);
 const cardEl=await p.$('.cert1207-pax');if(cardEl)await cardEl.screenshot({path:OUT+'/cert1207_card.png'}).catch(()=>{});
 /* 點開：延誤（王大明）、降艙、拒絕登機、行李、換座位、取消 */
 const docs={};
 for(const [t,who] of [['delay','WANG'],['down','LIN'],['deny',''],['bag','WANG'],['seat','WANG'],['cancel','WANG'],['board','WANG']]){
   const idx=await p.evaluate(([t,who])=>{const btn=[...document.querySelectorAll('.cert1207-pax .cert1207-'+t)].find(b=>!who||b.innerText.indexOf(who)>=0);return btn?[...document.querySelectorAll('.cert1207-pax .cert1207-b')].indexOf(btn):-1},[t,who]);
   if(idx<0){docs[t]=null;continue}
   const [pop]=await Promise.all([ctx.waitForEvent('page',{timeout:8000}).catch(()=>null),p.evaluate(i=>document.querySelectorAll('.cert1207-pax .cert1207-b')[i].click(),idx)]);
   if(!pop){docs[t]='NOPOPUP';continue}await pop.waitForLoadState('domcontentloaded').catch(()=>{});await pop.evaluate(()=>{window.print=function(){}}).catch(()=>{});await pop.waitForTimeout(500);
   docs[t]=await pop.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,900));
   if(t==='delay'||t==='down'||t==='deny')await pop.screenshot({path:OUT+'/cert1207_'+t+'.png',fullPage:true});await pop.close()}
 console.log('#ERRS','DOCS',errs.length);console.log('DOCS',JSON.stringify(docs,null,1));
 const log1=await p.evaluate(()=>({n:(S.certLogR1207A||[]).length,first:(S.certLogR1207A||[])[0]}));console.log('LOG',JSON.stringify(log1));
 /* 未來航班人工改時刻（Time Change）：時刻異動證明的「原表定」、原本的航班證明（kgmCertTimesR1108B）表定時刻都要是原時刻 */
 const tc=await p.evaluate(pnr=>{const b=S.bookings.find(x=>x.pnr===pnr);const f=b.inbF,N=f.date;const D=addDays(N,2);
   const fl=(f,d)=>{try{return flyOn(f,new Date(d+'T00:00:00'))}catch(e){return false}};
   const g=[].concat(FLIGHTS).find(x=>x.code===f.code&&x.fr===f.fr&&x.to===f.to);if(!fl(g,D))return {skip:D};
   const s0=(sortedFlights(g.fr,g.to,D)||[]).find(x=>x.code===g.code);const c0=kgmCertTimesR1108B(g,g.code,D);
   S.flightOverrides[g.code+'_'+D]={status:'Time Change',dep:'23:10'};
   const s1=(sortedFlights(g.fr,g.to,D)||[]).find(x=>x.code===g.code);const c1=kgmCertTimesR1108B(g,g.code,D);
   const b3={pnr:pnr+'T',search:{type:'OW',fr:g.fr,to:g.to,dep:D,pax:1},outF:Object.assign({},g,{date:D}),outC:b.inbC,paxList:[{title:'MR',firstName:'TC',lastName:'HO'}],status:'confirmed',mockR1108A:true,bookedAt:new Date().toISOString(),total:1};S.bookings.push(b3);
   const L=kgmPaxCertsR1207A(b3).map(c=>c.t);const i=kgmPaxCertsR1207A(b3).findIndex(c=>c.t==='sched');
   return {D,sale0:s0&&s0.dep,sale1:s1&&s1.dep,cert0:c0.schDep+'/'+c0.actDep,cert1:c1.schDep+'/'+c1.actDep,L,i,pnr3:b3.pnr}},setup.pnr);
 console.log('#ERRS','TC',errs.length);console.log('TC',JSON.stringify(tc));
 if(tc.pnr3&&tc.i>=0){const [pop]=await Promise.all([ctx.waitForEvent('page',{timeout:8000}).catch(()=>null),p.evaluate(([q,i])=>kgmPaxCertOpenR1207A(q,i),[tc.pnr3,tc.i])]);
   if(pop){await pop.waitForLoadState('domcontentloaded').catch(()=>{});await pop.evaluate(()=>{window.print=function(){}}).catch(()=>{});await pop.waitForTimeout(400);console.log('TCDOC',await pop.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(250,620)));await pop.close()}}
 /* 手機：卡片 */
 if(!process.env.NOMOB){const mp=await ctx.newPage();await mp.setViewportSize({width:390,height:844});await mp.route(/workers\.dev/,r=>r.abort());await mp.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});await mp.waitForTimeout(12000);
  await mp.evaluate(pnr=>{const b=S.bookings.find(x=>x.pnr===pnr);if(!b)return;S.mgResult=b;S.mtOnly=pnr;nav('mytrip')},setup.pnr);await mp.waitForTimeout(2500);
  const m=await mp.evaluate(()=>{const c=document.querySelector('.cert1207-pax');if(!c)return null;c.scrollIntoView();const r=c.getBoundingClientRect();return {w:Math.round(r.width),l:Math.round(r.left),sw:document.documentElement.scrollWidth}});console.log('#ERRS','MOBILE',errs.length);console.log('MOBILE',JSON.stringify(m));
  await mp.waitForTimeout(300);const el=await mp.$('.cert1207-pax');if(el)await el.screenshot({path:OUT+'/cert1207_mobile.png'}).catch(()=>{});   /* 1207A 第五輪：截圖時元素剛好被背景重畫換掉不算失敗 */await mp.close()}
 /* 後台：定位管理查 PNR、查驗編號 */
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='bookings';render()});await p.waitForTimeout(2500);
 const adm1=await p.evaluate(pnr=>{const c=document.querySelector('.cert1207-adm');if(!c)return null;document.getElementById('cert1207-q').value=pnr;kgmCertAdminFindR1207A();return {n:c.querySelectorAll('.cert1207-b').length,txt:c.innerText.replace(/\s+/g,' ').slice(0,300)}},setup.pnr);
 await p.waitForTimeout(300);const admEl=await p.$('.cert1207-adm');if(admEl)await admEl.screenshot({path:OUT+'/cert1207_admin.png'}).catch(()=>{});
 const no=log1.first&&log1.first.no;
 const adm2=await p.evaluate(no=>{document.getElementById('cert1207-q').value=no;kgmCertAdminFindR1207A();return document.querySelector('.cert1207-adm .cert1207-res').innerText},no);
 const adm3=await p.evaluate(()=>{document.getElementById('cert1207-q').value='KCDL-000000-00000';kgmCertAdminFindR1207A();return document.querySelector('.cert1207-adm .cert1207-res').innerText});
 /* 非 CEO 角色點按鈕不能被攔去送審 */
 const cs=await p.evaluate(pnr=>{S.adminUser={name:'GS',empId:'K1',role:'ground'};document.getElementById('cert1207-q').value=pnr;kgmCertAdminFindR1207A();const n0=(S.certLogR1207A||[]).length;const w0=window.open;let opened=0;window.open=function(){opened++;return null};window._printAsPDF0=window._printAsPDF;
   const b=document.querySelector('.cert1207-adm .cert1207-b');if(b)b.click();window.open=w0;return {opened,clicked:!!b}},setup.pnr);
 console.log('#ERRS','ADMIN',errs.length);console.log('ADMIN',JSON.stringify({adm1,adm2,adm3,cs}));
 /* 重新整理：紀錄還在 */
 await p.evaluate(()=>{try{save()}catch(e){}});await p.waitForTimeout(1500);PH='post';await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(15000);
 const after=await p.evaluate(([no,pnr])=>({log:(S.certLogR1207A||[]).length,verify:!!kgmPaxCertVerifyR1207A(no),bk:!!S.bookings.find(x=>x.pnr===pnr)}),[no,setup.pnr]);
 console.log('#ERRS','RELOAD',errs.length);console.log('RELOAD',JSON.stringify(after));console.log('RQ',JSON.stringify(RQ));console.log('BODY',JSON.stringify(global.BODY||[],null,1));console.log('ERR',JSON.stringify(errs.slice(0,5)));await br.close()})();
