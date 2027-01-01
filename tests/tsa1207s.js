// 1207A 第十輪：松山 KX163 A339R 日／B78X 日的選位頁（座位圖跟當天機型）
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000},timezoneId:'Asia/Taipei'})).newPage();await p.route(/workers\.dev/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
await p.goto('file:///tmp/j/kgm.html',{waitUntil:'domcontentloaded',timeout:240000});await p.waitForTimeout(16000);
for(const D of ['2027-01-12','2027-01-13']){
 const r=await p.evaluate(async D=>{const f=Object.assign({},sortedFlights('TSA','HND',D).filter(x=>x.code==='KX163')[0],{date:D});S.outF=f;S.outC='E-C';S.inbF=null;S.phase='seat';S.seatPhase='out';S.seats={};S.view='booking';
  S.search=Object.assign({},S.search,{type:'OW',dep:D,fr:'TSA',to:'HND',adt:1,chd:0,inf:0,pax:1,cabin:'Economy'});
  S.paxList=[{title:'MR',firstName:'A',lastName:'B',dob:'1990-01-01',nat:'TW',passport:'A1',email:'t@example.com',phone:'0912'}];render();await new Promise(r=>setTimeout(r,800));
  const ids=[...document.querySelectorAll('#app .seat[onclick]')].map(e=>(/'(\d+[A-K])'/.exec(e.getAttribute('onclick'))||[])[1]).filter(Boolean);
  const letters=[...new Set(ids.map(s=>s.replace(/\d+/,'')))].sort().join('');const rows=[...new Set(ids.map(s=>+s.replace(/\D/g,'')))];
  const head=(document.getElementById('app').innerText.match(/(A330-900neo|B787-10|Boeing 787-10|Airbus A330-900neo)[^\n]{0,40}/)||[''])[0];
  let inv=null;try{inv=JSON.stringify(kgmInventory49?kgmInventory49(f,D):null).slice(0,200)}catch(e){inv='ERR '+e.message}
  let acft;try{acft=acftOfFlight('KX163',D)}catch(e){}
  window.scrollTo(0,0);return {acft,letters,seats:ids.length,minRow:Math.min(...rows),maxRow:Math.max(...rows),head,inv}},D);
 console.log(D,JSON.stringify(r));
 await p.screenshot({path:'/tmp/j/tsa_seat_'+D+'.png'});
}
console.log('ERRS',errs);await b.close()})();
