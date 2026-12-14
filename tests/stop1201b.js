// 1201A 第二輪：中停 → 訂位（搜尋列、已訂位旅客通知與行程頁）、組員換人（待命接手、DH、班表）、航班動態單段查詢
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:950}});const p=await ctx.newPage();const posts=[];await p.route(/workers\.dev/,r=>{try{const d=r.request().postData()||'';if(/STPT01/.test(d))posts.push(d.slice(0,400))}catch(_){}r.abort()});
 const errs=[];p.on('pageerror',e=>{const m=String(e.message);if(!/寄信服務/.test(m))errs.push(m.slice(0,160))});p.on('dialog',d=>{console.log('DIALOG',d.message().slice(0,120));d.accept()});
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:200000}).catch(()=>console.log('no FULLDONE'));
 const D=await p.evaluate(()=>addDays(todayISO(),3));
 await p.waitForFunction(D=>window.kgmCrewHasDayR121&&kgmCrewHasDayR121(D)&&kgmCrewHasDayR121(addDays(D,1))&&kgmCrewHasDayR121(addDays(D,-1)),D,{timeout:240000}).catch(()=>console.log('crew day not ready'));
 const pre=await p.evaluate(D=>{const P=kgmCrewPlanR121(D),f=P.flights.find(x=>x.code==='KX50'&&x.fr==='JFK');return f?{n:f.pilots.length,c:f.cabin.length,cap:f.complement.cap,block:f.block,pil:f.pilots.map(x=>x.empId),cab:f.cabin.slice(0,2).map(x=>x.empId)}:null},D);
 console.log('PRE',JSON.stringify(pre));
 /* 一筆真實訂位（非模擬）在 KX50 這天 */
 await p.evaluate(D=>{const u=(S.users||[]).find(x=>x.id==='KGMDEMO0911');S.user=u;S.bookings.unshift({pnr:'STPT01',userId:u.id,status:'ticketed',outF:{code:'KX50',fr:'JFK',to:'TPE',date:D,dep:'01:05',arr:'07:20',dd:1},paxList:[{firstName:'TEST',lastName:'STOP',email:'stop-test@example.com'}],contactEmail:'stop-test@example.com',cls:'Economy'});save()},D);
 /* 後台：Time Change＋中停 KIX */
 await p.evaluate(D=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='status';S.adSearchFr='JFK';S.adSearchTo='TPE';S.adSearchDate=D;S.adEditKey='';render()},D);
 await p.waitForTimeout(1500);await p.click('button[onclick^="S.adEditKey="]');await p.waitForTimeout(1200);
 const key=await p.evaluate(()=>S.adEditKey);
 await p.selectOption('#adStatus','Time Change');
 await p.evaluate(()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
   set('adStopAp','KIX');set('adStopArr','05:10');set('adStopArrDD','1');set('adStopDep','06:50');set('adStopDepDD','1');set('adNewArr','09:10');set('adArrDD','1')});
 await p.evaluate(()=>{const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(2500);
 const r1=await p.evaluate(k=>{const ov=S.flightOverrides[k],c=(ov.stopR1201A||{}).crew;return {saved:S.adminSaved,arr:ov.arr,arrDD:ov.arrDD,stop:ov.stopR1201A&&ov.stopR1201A.ap,crew:c?{need:c.need,el:c.elapsed,cap:c.cap,n:c.n,ins:(c.ins||[]).length,miss:c.miss,from:[...new Set((c.ins||[]).map(x=>x.from))],dhIn:c.dhIn,dhBack:c.dhBack,first:(c.ins||[])[0]}:null}},key);
 console.log('CREW',JSON.stringify(r1));
 const bk=await p.evaluate(()=>{const b=S.bookings.find(x=>x.pnr==='STPT01'),u=S.users.find(x=>x.id==='KGMDEMO0911');return {notice:b.stopNoticeR1201A,last:(b.statusNotifs||[]).slice(-1)[0],unotif:(u.notifs||[])[0],mail:(S.emailEventLog||[]).slice(0,3).map(e=>e.type+':'+JSON.stringify(e.payload).slice(0,120)),staff:(S.staffNotifs||[]).filter(n=>/中停換組員/.test(JSON.stringify(n))).length}});
 console.log('PAX',JSON.stringify(bk).slice(0,900));
 await p.evaluate(k=>{S.adEditKey=k;render()},key);await p.waitForTimeout(1200);
 await (await p.$('.st1201')).scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/j/stopb_admin.png'});
 /* 班表 */
 const ros=await p.evaluate(D=>{const k=Object.keys(S.flightOverrides).find(k=>(S.flightOverrides[k].stopR1201A||{}).crew);const c=S.flightOverrides[k].stopR1201A.crew;const pil=c.ins.find(x=>x.role==='pilot');
   const pick=(id,ds)=>kgmRosterR196(id).filter(x=>ds.indexOf(x.date)>=0).map(x=>x.date+': '+(x.legs||[]).map(l=>l.code+' '+l.fr+'-'+l.to+' '+l.dep+'-'+l.arr+(l.remark?' ['+l.remark+']':'')+(l.rank?' {'+l.rank+'}':'')).join(' | ')+(x.standby?' STBY':''));
   const pf=kgmCrewPlanR121(c.d1).flights.find(x=>x.code==='KX50'&&x.fr==='JFK');
   return {out:pick(pil.outId,[c.d1,c.dhBack&&c.dhBack.date]),in:pick(pil.inId,[c.dhIn&&c.dhIn.date,c.d2]),plan:pf&&{stop:pf.stopR1201A,chg:pf.crewChangeR1201A&&pf.crewChangeR1201A.ins.length,route:pf.route}}},D);
 console.log('MAILPOSTS',posts.length,JSON.stringify(posts.map(x=>{try{const j=JSON.parse(x);return {to:j.to,type:j.type,subj:(j.payload||j).subject}}catch(_){return x.slice(0,150)}})));
 console.log('ROSTER',JSON.stringify(ros,null,1));
 /* 前台搜尋 */
 await p.evaluate(D=>{S.view='home';Object.assign(S.search,{fr:'JFK',to:'TPE',date:D,dep:D,ret:'',type:'OW',adults:1,children:0,infants:0,useMiles:false,grp25:0,cabin:'Economy'});try{nav('booking')}catch(e){S.view='booking';render()}},D);
 await p.waitForTimeout(3000);
 const row=await p.evaluate(()=>[...document.querySelectorAll('tr.fl-row')].map(r=>r.innerText.replace(/\s+/g,' ').slice(0,160)).filter(t=>/KX50/.test(t)));
 console.log('ROW',JSON.stringify(row));
 await p.evaluate(()=>{const r=[...document.querySelectorAll('tr.fl-row')].find(r=>/KX50/.test(r.innerText));if(r)r.scrollIntoView({block:'center'})});await p.waitForTimeout(500);await p.screenshot({path:'/tmp/j/stopb_search.png'});
 /* 行程管理 */
 await p.evaluate(()=>{S.view='manage';S.mgResult={pnr:'STPT01'};render();window.scrollTo(0,0)});await p.waitForTimeout(2500);
 console.log('CARD',JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.k56-trip');return c?c.innerText.replace(/\s+/g,' ').slice(0,120):null})));
 console.log('MANAGE',JSON.stringify(await p.evaluate(()=>{const e=document.querySelector('.st1201-pax');const b=(window.kgmBkPnrR1118A&&kgmBkPnrR1118A('STPT01'))||S.bookings.find(x=>x.pnr==='STPT01');return {view:S.view,mg:S.mgResult&&S.mgResult.pnr,mt:S.mtOnly,hasB:!!b,info:!!kgmStopInfoR1201A({code:'KX50',fr:'JFK',to:'TPE'},addDays(todayISO(),3)),txt:e?e.innerText.replace(/\s+/g,' '):null}})));
 await p.screenshot({path:'/tmp/j/stopb_manage.png'});
 /* 航班動態單段 */
 for(const [fr,to,dd] of [['JFK','KIX',0],['KIX','TPE',1]]){await p.evaluate(([fr,to,D,dd])=>{S.view='status';S.stBoardR1019A=false;S.stByNo=false;S.stFr=fr;S.stTo=to;S.stBase=addDays(D,dd);S.stOff=0;render()},[fr,to,D,dd]);await p.waitForTimeout(1200);
   console.log('FS '+fr+'-'+to,await p.evaluate(()=>[...document.querySelectorAll('.fs20-c')].map(c=>c.querySelectorAll('.fs20-leg').length+':'+c.querySelector('.fs20-id b').textContent).join(',')))}
 /* 取消中停 → 恢復 */
 await p.evaluate(k=>{S.view='admin';S.adminTab='status';S.adEditKey=k;render()},key);await p.waitForTimeout(1000);
 await p.evaluate(()=>{const e=document.getElementById('adStopAp');e.value='';e.dispatchEvent(new Event('change',{bubbles:true}));const s=[...document.querySelectorAll('.k28-edit button')].find(x=>/Save|儲存/.test(x.textContent));s.click()});await p.waitForTimeout(1500);
 console.log('CLEARED',JSON.stringify(await p.evaluate(k=>{const b=S.bookings.find(x=>x.pnr==='STPT01');const pf=kgmCrewPlanR121(addDays(todayISO(),3)).flights.find(x=>x.code==='KX50'&&x.fr==='JFK');return {outF:JSON.stringify(b.outF),stop:(S.flightOverrides[k]||{}).stopR1201A||null,notice:b.stopNoticeR1201A||null,last:((b.statusNotifs||[]).slice(-1)[0]||{}).msg}},key)));
 console.log('ERR',JSON.stringify(errs.slice(0,6)));await b.close()})();
