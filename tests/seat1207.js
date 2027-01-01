// 1207A 第六輪：卡等會員選位——方案卡「選位」欄、選位頁規則、確認頁選位費（金／鑽石／銅）
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const out={};
 for(const LV of ['Gold','Diamond','Silver','Bronze']){const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
  await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:240000});await p.waitForTimeout(16000);
  out[LV]=await p.evaluate(async LV=>{const u=S.users[0];u.level=LV;S.user=u;const D=addDays(todayISO(),40);
    S.search=Object.assign({},S.search,{type:'OW',dep:D,fr:'TPE',to:'NRT',adt:1,chd:0,inf:0,pax:1,cabin:'Economy'});S.view='booking';S.phase='sel_out';render();
    /* 找一班方案面板是經濟艙的（有些日子某班的機型沒有經濟艙，面板會改顯示商務艙） */
    let ecoCards=[];for(let i=0;i<8&&!ecoCards.length;i++){const e=[...document.querySelectorAll('#app [onclick]')].find(e=>new RegExp('toggleFarePanel\\('+i+',').test(e.getAttribute('onclick')));if(!e)break;e.click();await new Promise(r=>setTimeout(r,900));
      const cs=[...document.querySelectorAll('#app article.k929-fare')].filter(a=>/經濟艙/.test((a.querySelector('.k929-cab')||{}).textContent||''));if(cs.length)ecoCards=cs;else{e.click();await new Promise(r=>setTimeout(r,300))}}
    const card=ecoCards.slice(0,3).map(a=>{const nm=((a.querySelector('.k929-nm')||{}).textContent||'').split(' ')[0];const row=[...a.querySelectorAll('.k929-fr')].find(r=>/選位/.test(r.textContent));return nm+':'+(row?(row.querySelector('b')||{}).textContent:'?')});
    const f0=FLIGHTS.filter(x=>x.code==='KX181'&&!x.via)[0];const f=Object.assign({},f0,kgmSeasonFlightR48(f0,D),{date:D});S.outF=f;S.outC='E-C';S.inbF=null;S.phase='seat';S.seatPhase='out';S.seats={};
    S.paxList=[{title:'MR',firstName:'A',lastName:'B',dob:'1990-01-01',nat:'TW',passport:'A1',email:'t@example.com',phone:'0912'}];render();
    const s0=[...document.querySelectorAll('#app .seat[onclick]')].find(e=>{const m=/'(\d+)[A-K]'/.exec(e.getAttribute('onclick'));return m&&+m[1]===30&&!/lk|tk/.test(e.className)});if(s0)s0.click();await new Promise(r=>setTimeout(r,500));
    const elite=!!document.querySelector('.k54-elite'),k71t=((document.querySelector('.k71-note')||{}).innerText||''),k71=k71t.indexOf('可以免費選')>=0&&k71t.indexOf('USD')<0;
    /* 1207A 第七輪：座位格、圖例、右側色塊、規則收費表裡的加錢標示（Sky Couch 價錢不算） */
    const appT=document.getElementById('app').innerText.replace(/NT\$1,890 \/ 每組三個相連座位/g,'');const money={seatFee:document.querySelectorAll('#app .seat.has-fee').length,legend:/\[\+價格\]|付費座位/.test(appT),table:/付費 \+50%/.test(appT),usd:/加購：USD/.test(appT)};
    S.phase='confirm';render();const fee=(document.getElementById('app').innerText.match(/附加服務費用（選位）\s*NT\$[\d,]+/)||['無'])[0];
    return {card,elite,k71,money,fee}},LV);out[LV].errs=errs.length;await p.close()}
 console.log(JSON.stringify(out,null,1));await b.close()})();
