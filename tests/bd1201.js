// 1201A：BigDeal 會員出價在後台排最前＋標示；前台儀表卡片重畫後立刻換回（不閃）
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1500,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
 await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>(S.bigDeals||[]).some(x=>x&&x.demoR922&&/open|leading|outbid/.test(x.status)),null,{timeout:150000}).catch(()=>console.log('no open mock'));
 const g=await p.evaluate(()=>{const L=(S.bigDeals||[]).filter(x=>x&&x.demoR922&&/open|leading|outbid/.test(x.status));const z=L[L.length-1];
   const u=S.users.find(x=>x&&x.email)||S.users[0];
   S.bigDeals.push({id:'BDREAL1',pnr:'NEYW95',userId:u.id,who:u.id,code:z.code,fr:z.fr,to:z.to,date:z.date,segKey:z.segKey||'out',cabin:z.cabin,toCabin:z.toCabin,amount:47600,miles:70500,pax:1,status:'open',at:new Date().toISOString()});
   try{window.kgmBigDealRankR929(z.code,z.date,z.fr,z.to,z.toCabin,true)}catch(e){}save();
   S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='auctions';render();return {code:z.code,date:z.date,cab:z.toCabin,u:u.id}});
 console.log('BID',JSON.stringify(g));await p.waitForTimeout(2500);
 console.log('ADMIN',JSON.stringify(await p.evaluate(()=>{const live=document.querySelector('.k40lv-g');const grp=[...document.querySelectorAll('.k920-grp')].find(x=>/BigDeal|商務|豪華/.test(x.innerText)&&x.querySelector('tr'));
   const firstBd=[...document.querySelectorAll('.k920-grp')].find(x=>x.querySelector('tr.k1201-real'));const allBd=[...document.querySelectorAll('.k920-grp')];
   return {liveFirst:live&&live.querySelector('.k40lv-gh').innerText.replace(/\s+/g,' ').slice(0,80),liveOpen:live&&!live.classList.contains('k121c'),liveReal:!!(live&&live.querySelector('tr.real')),
     tblIdx:allBd.indexOf(firstBd),tblHead:firstBd&&firstBd.querySelector('h3').innerText.replace(/\s+/g,' ').slice(0,90),realRow:firstBd&&firstBd.querySelector('tr.k1201-real').innerText.replace(/\s+/g,' ').slice(0,90)}})));
 await p.evaluate(()=>{const e=document.querySelector('tr.k1201-real');if(e)e.scrollIntoView({block:'center'})});await p.screenshot({path:'/tmp/j/bd_admin.png'});
 /* 前台：假一張還沒裝儀表的卡片放進畫面 → 同一個工作結束前就要換成儀表 */
 const fl=await p.evaluate(async()=>{S.view='home';render();const app=document.getElementById('app');const d=document.createElement('div');
   d.innerHTML='<div class="k929bd"><p class="k929bd-note">1 哩 = NT$0.30</p><div class="k929bd-row"><div class="k929bd-cab"><b>商務艙</b><small>起標 NT$65,000（或 217,000 哩）</small></div><div class="k929bd-in"><label>現金<input type="number" id="bd929_t_Business_c"></label><label>里程<input type="number" id="bd929_t_Business_m"></label><button class="btn" onclick="kgmBigDealBidUiR929(\'X\',\'t\',\'Business\')">出價</button></div></div></div>';
   app.appendChild(d);await Promise.resolve();await new Promise(r=>requestAnimationFrame(()=>r()));const ok=!!document.querySelector('.k929bd-in[data-k39g]');const gauges=document.querySelectorAll('.k929bd-in .k39g').length;d.remove();return {decoratedBeforePaint:ok,gauges}});
 console.log('FLICKER',JSON.stringify(fl));
 console.log('ERR',JSON.stringify(errs.slice(0,4)));await b.close()})();
