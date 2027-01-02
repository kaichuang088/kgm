from common import *
import json
# ══ 1101A ═══════════════════════════════════════════════════════════════
#   使用者（1027A 交付後）三輪回饋，逐條見 notes/1101A-pass130-notes.md。
#   比對基準：1027A 最終版 w77（/tmp/j/kgm1026C_w77.html，patches/1026C/build.sh 重建，跟交付檔逐位元相同）。
#   程式內部標記一律 1101A／R1101A。
CUR=open('/tmp/j/kgm1026C_w77.html',encoding='utf-8').read()
def RW(label,old,new,cnt=1):
    n=CUR.count(old);assert n==cnt,(label,n)
    out.append('R(%s,%s,%s,%d);'%(J(label),J(old),J(new),cnt))
def RC(label,layer,old,new,cnt=1):
    i=CUR.index('<script id="'+layer+'"');L=CUR[i:CUR.index('</script>',i)];n=L.count(old);assert n==cnt,(label,n)
    out.append('RL(%s,%s,%s,%s,%d);'%(J(label),J(layer),J(old),J(new),cnt))
def JS(name):return open('js/'+name,encoding='utf-8').read()
out=[]
EMB28=[]   # 1101A：新的長程式接在 1026C ch27.js 後面（最後一個 RW 一次接上）
# ══ A：時刻（js/bt26.js 1101A 版：EARLY27 加 KX262／KX66／KX9、WIN28 非曼谷航線 01:30–03:59 不抵達）══
RW('bt28 window',open('../1026C/js/bt26.js',encoding='utf-8').read(),JS('bt26.js'))

# ══ B1：地勤備勤時段（使用者圖：備勤 13:00–21:00 → 隔天早班 02:45，休息嚴重不足）——1027A 掃描 4 天 850 組有 35 組 <11 小時，全部牽涉備勤：
#   備勤那天顯示的是舊輪班表的時段（DUTY08），不是這個人這週的班別、也沒看前後天 → 改成班別代表時段，再跟前一天下班、隔天上班各隔 ≥11 小時；排不下就這天休息。
RW('gnd28 reserve',"      if(q.reserve)return {off:false,k:d.k,label:z()?'備勤':'Reserve',from:d.from,to:d.to,hours:0,\n        reserveR1008A:true,planR1008A:true,baseR1008A:d.from+'–'+d.to};",
   "      if(q.reserve)return rv28(id,date,d);   /* 1101A：備勤時段照班別＋前後天休息 11 小時 */")
RW('gnd28 reserve fn',"  var duty=function(id,date){\n    var d=DUTY08.apply(this,arguments);",
   "  /* 1101A：備勤（當天工作已排滿、在機場待命）時段：班別代表時段（PREV8），跟前一天實際下班、隔天實際上班各隔 ≥11 小時；排不下＝這天休息 */\n"
   "  var RV28=0;function p28(t){var a=String(t||'').split(':');return (+a[0]||0)*60+(+a[1]||0)}function ad28(d,k){return new Date(Date.parse(d+'T12:00:00Z')+k*864e5).toISOString().slice(0,10)}\n"
   "  function rv28(id,date,d){var bd=null;try{bd=window.kgmGroundBandR1008A(id,date)}catch(_){}var pv=PREV8[(bd&&bd.k)||'early']||PREV8.early,s=p28(pv.from),e=s+480;\n"
   "    if(!RV28){RV28++;try{var pd=window.kgmGroundDutyR99(id,ad28(date,-1)),nd=window.kgmGroundDutyR99(id,ad28(date,1)),pe=null,ns=null;\n"
   "      if(pd&&!pd.off&&pd.from){var a=p28(pd.from),b=p28(pd.to);if(b<=a)b+=1440;pe=b-1440}if(nd&&!nd.off&&nd.from)ns=p28(nd.from)+1440;\n"
   "      if(pe!=null&&s<pe+660){s=pe+660;e=s+480}if(ns!=null&&e>ns-660){e=ns-660;s=e-480}\n"
   "      if((pe!=null&&s<pe+660)||(ns!=null&&e>ns-660))return {off:true,k:'off',label:z()?'休息（與前後班間隔不足 11 小時）':'Rest (11-h gap)',from:'',to:'',hours:0,restR1101A:true}}finally{RV28--}}\n"
   "    return {off:false,k:(bd&&bd.k)||d.k,label:z()?'備勤':'Reserve',from:hm(((s%1440)+1440)%1440),to:hm(((e%1440)+1440)%1440),hours:0,reserveR1008A:true,planR1008A:true,baseR1008A:d.from+'–'+d.to}}\n"
   "  var duty=function(id,date){\n    var d=DUTY08.apply(this,arguments);")

#   B1 續：一般班接一般班也有 <11 小時（中班 18:30 下班 → 隔天補滿 8 小時把起點往前推到 05:20）→ 排某天前先拿前一天的派工（派工排得出來的 4 天內依日期順序），
#   指派工作不早於「前一天下班＋11 小時＋簡報 25 分」、補滿 8 小時的起點不早於「前一天下班＋11 小時」。
RW('gnd28 prev plan',"  if(BUSY8)return null;\n  BUSY8=true;",
   "  if(BUSY8)return null;\n"
   "  try{var pd28=new Date(Date.parse(date+'T12:00:00Z')-864e5).toISOString().slice(0,10),g28=Math.round((Date.parse(pd28+'T00:00:00Z')-Date.parse(T()+'T00:00:00Z'))/864e5);   /* 1101A：前一天的派工（休息 11 小時） */\n"
   "    window.KGM_GPREV_R1101A=(g28>=-2&&g28<=1)?plan8(ap,pd28):(CACHE8[ap+'|'+pd28+'|'+stamp8()]||null)}catch(_){window.KGM_GPREV_R1101A=null}\n"
   "  BUSY8=true;")
RW('gnd28 lb',"  var people=poolOf8(ap).map(function(p){return person8(p,date)});",
   "  var people=poolOf8(ap).map(function(p){return person8(p,date)});\n"
   "  try{var PV28=window.KGM_GPREV_R1101A;if(PV28&&PV28.people)people.forEach(function(P){var q=PV28.people[P.id];if(q&&!q.off&&!q.reserve&&q.to!=null)P.lb28=q.to-1440+660})}catch(_){}   /* 1101A：前一天下班＋11 小時 */")
RW('gnd28 ok8',"function ok8(P,t,maxGap){\n  if(P.off)return false;",
   "function ok8(P,t,maxGap){\n  if(P.off)return false;\n  if(P.lb28!=null&&t.a<P.lb28+25)return false;   /* 1101A：跟前一天下班隔 11 小時（再加簡報＋步行 25 分） */")
RW('gnd28 shift22',"  if(P.win1!=null&&s+SHIFT22>P.win1+60&&l0-SHIFT22<=f0)s=Math.max(l0-SHIFT22,Math.min(f0,P.win1+60-SHIFT22));",
   "  if(P.win1!=null&&s+SHIFT22>P.win1+60&&l0-SHIFT22<=f0)s=Math.max(l0-SHIFT22,Math.min(f0,P.win1+60-SHIFT22));\n"
   "  if(P.lb28!=null&&s<P.lb28&&P.lb28<=f0)s=P.lb28;   /* 1101A：補滿 8 小時的起點不早於前一天下班＋11 小時 */")

# ══ B2：地勤個人行事曆的員工清單（js/gr28.js）——下拉選單換成員工表（搜尋、班別篩選、本週 7 天班別），點一列＝個人行事曆換人 ══
RW('gr28 list',"<label>'+(z()?'選擇員工':'Ground staff')+'<select class=\"inp\" onchange=\"kgmCrPersonR74(this.value)\">'+people74.map(function(p74){return '<option value=\"'+A(p74.empId)+'\" '+(p74.empId===personId74?'selected':'')+'>'+E(p74.empId)+' · '+E(p74.name||'')+(p74.label8?(' · '+E(p74.label8)):'')+'</option>'}).join('')+'</select></label></div>'",
   "<label>'+(z()?'選擇員工':'Ground staff')+'<select class=\"inp\" onchange=\"kgmCrPersonR74(this.value)\">'+people74.map(function(p74){return '<option value=\"'+A(p74.empId)+'\" '+(p74.empId===personId74?'selected':'')+'>'+E(p74.empId)+' · '+E(p74.name||'')+(p74.label8?(' · '+E(p74.label8)):'')+'</option>'}).join('')+'</select></label></div>'+((h.self&&window.kgmGroundRosterListR1101A)?window.kgmGroundRosterListR1101A(ap,date,people74,personId74):'')")
EMB28.append('gr28.js')

# ══ B3：組員名冊加「職位」（使用者圖三）——排班引擎的職級（kgmCrewPoolR121：正機師／副機師／巡航機師、座艙長／副座艙長／空服員）＋教官＋機型 ══
RW('crew28 rank fn',"function natOf196(id){",
   "var RK28={n:-1,p:{},c:{}};function rank28(id,role){try{var P=kgmCrewPoolR121(),n=(P.pilots||[]).length+(P.cabin||[]).length;   /* 1101A：職位（排班引擎職級；飛行員與客艙員編會重複，各查各的） */\n"
   "  if(RK28.n!==n){var mp={},mc={};(P.pilots||[]).forEach(function(c){if(c&&c.empId&&!mp[c.empId])mp[c.empId]=c});(P.cabin||[]).forEach(function(c){if(c&&c.empId&&!mc[c.empId])mc[c.empId]=c});RK28={n:n,p:mp,c:mc}}\n"
   "  var c=(role==='pilot'?RK28.p:RK28.c)[id];if(!c)return '—';var r=z()?(c.rankZH||c.rank):({CP:'Captain',FO:'First Officer',CR:'Cruise Relief',PU:'Purser',DPU:'Deputy Purser',FA:'Flight Attendant'}[c.rank]||c.rank);\n"
   "  return r+(c.triR1009A?(z()?'・教官':' · TRI'):'')+(role==='pilot'&&c.rating?' · '+c.rating:'')}   /* 1120A K8：客艙組員不分機型，不寫機型 */catch(_){return '—'}}\n"
   "function natOf196(id){")
RW('crew28 rank th',"+'<th>'+(z()?'姓名':'Name')+'</th><th>'+(z()?'國籍':'Nat.')+'</th><th>'+(z()?'員編':'ID')+'</th>'",
   "+'<th>'+(z()?'姓名':'Name')+'</th><th>'+(z()?'職位':'Position')+'</th><th>'+(z()?'國籍':'Nat.')+'</th><th>'+(z()?'員編':'ID')+'</th>'")
RW('crew28 rank td',"        +'<td><b>'+E(s.name||s.empId)+'</b></td>'\n        +'<td><span class=\"k22-nt '+E(nt)+'\">'",
   "        +'<td><b>'+E(s.name||s.empId)+'</b></td>'\n        +'<td class=\"k28-pos\">'+E(rank28(s.empId,role))+'</td>'\n        +'<td><span class=\"k22-nt '+E(nt)+'\">'")

# ══ B4：組員頁「有時當掉變成舊版面」（使用者圖四）——新版面板 k196 是畫完之後用計時器插進去、舊段落也要等計時器（sweep196）才收；
#   背景算組員班表時主執行緒忙，計時器延後好幾秒，這段時間看到的就是舊頁。改成 render 一結束就同步掛面板、收舊段落（計時器照舊補一次）。
RW('crew28 sync paint',"    [50,240,650].forEach(function(ms){setTimeout(function(){paint196()},ms)});return r};",
   "    try{if(tab()==='sched'){paint196();tidy196()}}catch(_){}   /* 1101A：同步掛上，不等計時器 */\n    [50,240,650].forEach(function(ms){setTimeout(function(){paint196();try{tidy196()}catch(_){}},ms)});return r};")

# ══ B5：曼谷組員太閒（使用者：「BKK 的組員和機長太閒了，可以砍一點人，至少要跟 TPE 等級一樣」）——tests/util28.js 7 天：
#   曼谷虛擬飛行員每人 0.29 天（台北 0.87）、曼谷虛擬客艙 0.62 天（台北 1.11）→ 泰籍比例（曼谷航段占比 × 0.5）飛行員 ×0.17、客艙 ×0.36（量兩次照總執勤天數調）；減下來的回台北基地。
RW('nat28 fewer th',"else nt=(H(p.empId+'|th22')%1000<Math.round((sh[p.fam]||0)*500))?'TH':surNat22(p.name);",
   "else nt=(H(p.empId+'|th22')%1000<Math.round((sh[p.fam]||0)*(p.role==='pilot'?85:180))+Math.round(((window.KGM_LH22_R1112B||{})[p.fam]||0)*1200))?'TH':surNat22(p.name);   /* 1101A：曼谷組員利用率跟台北一樣（原本 500）；1112B：曼谷長程段全部由曼谷組員飛 → 再加長程段占比×1.2 */")

# ══ C1：季節性 Payload 限座＝鎖經濟艙最後幾排（js/pl28.js）——選位圖、真實訂位自動劃位、模擬旅客座位都不用那幾排 ══
EMB28.append('pl28.js')
EMB28.append('fr28.js')
EMB28.append('dh28.js')
EMB28.append('cs28.js')
EMB28.append('ad28.js')
EMB28.append('grp28.js')
EMB28.append('cr28.js')
RW('pl28 seat row',"      const _xb929=(f.acft===\"A388\"&&cabinName===\"Business\"&&r===0);",
   "      const _xb929=(f.acft===\"A388\"&&cabinName===\"Business\"&&r===0);\n"
   "      const _plRow28=(cabinName===\"Economy\"&&window.kgmPlBlockRowsR1101A)?window.kgmPlBlockRowsR1101A(f,f.date).rows:0;   /* 1101A：Payload 鎖經濟艙最後幾排 */\n"
   "      if(_plRow28&&r===rows-_plRow28)html2+=`<div class=\"k28-pl-div\"><span></span><b>${LANG===\"en\"?\"PAYLOAD LIMIT — last \"+_plRow28+\" rows closed this season\":\"Payload 季節性限座・最後 \"+_plRow28+\" 排不開放\"}</b><span></span></div>`;")
RW('pl28 seat lock',"        if(isOccupied)lk=true;\n        const cabK=cabinName===\"Economy\"?\"econ\"",
   "        if(isOccupied)lk=true;\n        const _plb28=!!(_plRow28&&r>=rows-_plRow28);if(_plb28&&!isSel)lk=true;   /* 1101A */\n        const cabK=cabinName===\"Economy\"?\"econ\"")
RW('pl28 seat title',"        if(_xb929)titleStr+=(LANG===\"en\"?\" [Extended Business seat]\":\" [加長商務艙座位]\");",
   "        if(_xb929)titleStr+=(LANG===\"en\"?\" [Extended Business seat]\":\" [加長商務艙座位]\");\n        if(_plb28)titleStr=(LANG===\"en\"?sid+\" — closed (seasonal payload limit)\":sid+\"・Payload 季節性限座，本排不開放\");")
RW('pl28 seat cls',"${_xb929?\" k929-xbiz\":\"\"}\" onclick=\"toggleSeat('${seatKey}','${sid}',${lk})\"",
   "${_xb929?\" k929-xbiz\":\"\"}${_plb28?\" k28-plblk\":\"\"}\" onclick=\"toggleSeat('${seatKey}','${sid}',${lk})\"")
RW('pl28 auto seat',"  var ids=cabinSeatIds0814(f,c),real=realTakenSeats0814(f,bk.pnr),sim={};",
   "  var ids=cabinSeatIds0814(f,c),real=realTakenSeats0814(f,bk.pnr),sim={};\n"
   "  try{var bl28=window.kgmPlBlockedIdsR1101A?window.kgmPlBlockedIdsR1101A(f,f.date,ids):{};if(Object.keys(bl28).length&&((FARES[c]||AWARD_FARES[c]||{}).cabin||'Economy')==='Economy')ids=ids.filter(function(s){return !bl28[s]})}catch(_){}   /* 1101A：自動劃位不排 Payload 鎖住的後排 */")
RW('pl28 sim seat',"      if(ids18.length){ids18.forEach(function(x){x.k=rnd()+x.mid*0.35+(nr18?x.row/nr18:0)*0.15});",
   "      try{if(nm18==='Economy'&&window.kgmPlBlockRowsR1101A){var pb28=window.kgmPlBlockRowsR1101A(f,date,ty18).rows;if(pb28>0)ids18=ids18.filter(function(x){return x.row<=nr18-pb28})}}catch(_){}   /* 1101A：模擬旅客不坐 Payload 鎖住的後排 */\n"
   "      if(ids18.length){ids18.forEach(function(x){x.k=rnd()+x.mid*0.35+(nr18?x.row/nr18:0)*0.15});")

# ══ C2：Payload 限座表依目的地分組（js/zn27.js 1101A 版）══
RW('zn28 group',open('../1026C/js/zn27.js',encoding='utf-8').read(),JS('zn27.js'))

# ══ C3：航班資料載重平衡（js/pl28.js 後半）——鎖住的排還有旅客 → 建議名單（A 系統配位 → B 經濟基本退選位費＋補償 → C 自選座位補償），旅客在行程管理二選一（里程或機場抵用券）
#   新存檔：機場抵用券 S.vouchersR1101A（kgm28_vouch）——save() 與 S 初始值都加（前後台同步只認這種寫法）。
RW('vouch28 S init','paxCapAdjR1026C:LS.get("kgm27_paxcap",[]),','paxCapAdjR1026C:LS.get("kgm27_paxcap",[]),vouchersR1101A:LS.get("kgm28_vouch",[]),dhMoveR1101A:LS.get("kgm28_dhmove",[]),')
RW('vouch28 save','LS.set("kgm27_paxcap",S.paxCapAdjR1026C||[]);','LS.set("kgm27_paxcap",S.paxCapAdjR1026C||[]);LS.set("kgm28_vouch",S.vouchersR1101A||[]);LS.set("kgm28_dhmove",S.dhMoveR1101A||[]);')

# ══ C4：（測 C3 時查到的 1027A 舊問題）航班資料旅客名單用原始排號（seatSections7：B779 經濟艙 18–47），真實訂位存的是改號後的號碼（1006A：26–55）
#   → 名單核對不到真實旅客的座位，就再配一個並寫回訂位（一人兩個座位）。核對前把改號後的號碼換回原始號碼（訂位一律存內部排號，見 C5）。
RW('seat28 manifest raw',"    rows.slice().sort(function(a,b){return (bz7[b.id]?1:0)-(bz7[a.id]?1:0)}).forEach(function(x){if(x.resShareR928&&x.cabin==='Resident')return;   /* 0928B：Residence 兩位共用同一間套房 */\n      if(x.seat&&",
   "    rows.slice().sort(function(a,b){return (bz7[b.id]?1:0)-(bz7[a.id]?1:0)}).forEach(function(x){if(x.resShareR928&&x.cabin==='Resident')return;   /* 0928B：Residence 兩位共用同一間套房 */\n"
   "      try{if(x.real&&x.seat&&window.kgmRawSeatR1006A&&(byCab[x.cabin]||[]).indexOf(x.seat)<0){var r28=window.kgmRawSeatR1006A(f,x.seat);if(r28!==x.seat&&(byCab[x.cabin]||[]).indexOf(r28)>=0){x.seatShownR1101A=x.seat;x.seat=r28}}}catch(_){}   /* 1101A：真實訂位存改號後的號碼 → 換回原始排號再核對（原本核對不到就重配、寫回訂位變成一人兩個座位） */\n"
   "      if(x.seat&&")
RW('seat28 manual write',"else if(p.real&&p.booking){p.booking.seats=p.booking.seats||{};p.booking.seats[p.segmentKey]={};p.booking.seats[p.segmentKey][seat]=p.name;}",
   "else if(p.real&&p.booking){p.booking.seats=p.booking.seats||{};var sg28=p.booking.seats[p.segmentKey]||{},o28={},hit28=false;Object.keys(sg28).forEach(function(k){if(k==='_auto')return;if(k===p.seat||k===p.seatShownR1101A){o28[seat]=p.name;hit28=true}else o28[k]=sg28[k]});if(!hit28)o28[seat]=p.name;p.booking.seats[p.segmentKey]=o28;}   /* 1101A：只換掉這位旅客原本的座位、而且留在原本的位置（名單照座位順序對應第幾位旅客）；原本整段清空，同一筆訂位其他旅客的座位一起不見；訂位存內部排號 */")

# ══ C5：（測 C3 時查到的 1027A 舊問題）座位號兩套約定互相矛盾——訂票選位（toggleSeat 傳內部排號）、行程卡（r65 kgmSeatShowR65 內部→顯示）、航班資料名單（seatSections7）、
#   模擬旅客都是「訂位存內部排號，畫面才換成改號後」（0823C 註解：座位代號維持原本編號交給 r30 平移，避免移兩次）；只有 1006A 三處反過來用改號後號碼：
#   自動劃位存改號後號碼（行程卡再加 8 排：存 33K 顯示 41K）、選位圖「被其他訂位選走」與「已選」用改號後號碼比對（別人的真實座位標不出來、自己選的位子不亮）。統一回內部排號。
RW('seat28 view sid',"        const _sid6=(cabinName===\"Economy\"&&window.kgmShownSeatR1006A)?window.kgmShownSeatR1006A(f,sid):sid;",
   "        const _sid6=sid;   /* 1101A：訂位存內部排號（訂票選位、行程卡 r65、航班資料名單都這樣）；1006A 這裡用改號後號碼比對 → 別人的真實座位標不出來、自己選的不亮 */")
RW('seat28 auto sh6',"  var sh6=function(sid){return window.kgmShownSeatR1006A?window.kgmShownSeatR1006A(f,sid):sid};/* 1006A：真實訂位用改號後的號碼 */",
   "  var sh6=function(sid){return sid};/* 1101A：訂位存內部排號（1006A 存改號後號碼 → 行程卡 r65 再換一次號，顯示多 8 排） */")

# ══ H1：後台卡頓（使用者 Round 3「後台全部都很卡頓」）——tests/lt15.js：開頁 85 秒起組員背景一天一天算（buildDay121 每天 0.7～1.4 秒），
#   中間每次存進度的指紋 sig25 都呼叫 pool121 → demand121（掃整份機隊排班 0.4～0.7 秒，機隊背景重排時快取一直失效）。
#   ① 指紋：組員名單已經建好就不再重建；② 不在組員班表分頁時，瀏覽器沒空檔最多等 10 秒才算（原本 2.5 秒就硬算）；③ 使用者停手才算：組員班表分頁 4 秒、其他頁 10 秒（原本 2 秒）。算的結果不變。
RW('lag28 sig pool',"    try{if(window.KGM_FULLDONE_1006A)try{pool121()}catch(_){}",
   "    try{if(window.KGM_FULLDONE_1006A&&!POOL121)try{pool121()}catch(_){}   /* 1101A：名單已建好就不再重建（每次 0.8 秒） */")
RW('lag28 idle',"  function idle(f){if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(f,{timeout:2500});else setTimeout(f,60)}\n  function tick(){",
   "  function idle(f){var to=(S.view==='admin'&&S.adminTab==='sched')?2500:10000;   /* 1101A：不在組員班表分頁時多等瀏覽器空檔 */\n    if(window.kgmBgHiddenR1103A&&window.kgmBgHiddenR1103A())return window.kgmBgSoonR1103A(f,0);   /* 1103A：分頁看不見時 requestIdleCallback 幾乎不跑 → Worker 叫醒（rot31.js） */\n    if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(f,{timeout:to});else setTimeout(f,60)}\n  function tick(){")
RW('lag28 input',"    if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<2000)return;   /* 使用者正在操作就先讓開",
   "    if(!(window.kgmBgHiddenR1103A&&window.kgmBgHiddenR1103A())&&Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<((S.view==='admin'&&S.adminTab==='sched')?4000:20000))return;   /* 1104A：使用者選畫面順 → 其他頁改回 20 秒（切到別的分頁時照樣不等） */   /* 1103A：其他頁 20→6 秒（使用者：看其他頁也要繼續跑）；分頁看不見時不等 */   /* 1101B：其他頁 10→20 秒（一天 1～15 秒不能中斷，看頁面時不開始算） */   /* 1101A：使用者停手 4 秒（組員班表分頁）／10 秒（其他頁）才算，一算就卡 1 秒 */   /* 使用者正在操作就先讓開")

# ══ H2：後台卡頓（續）——真人點擊剖析（tests/prof28c.js）：除了組員背景，還有競標模擬資料預補（1025B：使用者 1.5 秒沒操作就補一班，一班 0.1 秒以上、還會牽動 Payload 艙單與組員計畫）、
#   航班資料 DH 背景補算（1026C dhLater929，沒有看使用者是否正在操作）→ 都改成使用者停手 8 秒才做（讀一頁的時間通常超過 1.5 秒，下一次點擊剛好撞上就卡）。
RW('lag28 auc pre',"(function step(dl){if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<1500){setTimeout(function(){idle25(step)},700);return}",
   "(function step(dl){if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<8000){setTimeout(function(){idle25(step)},1500);return}   /* 1101A：1.5→8 秒 */")
RW('lag28 auc q',"if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<1500){setTimeout(function(){I25(step929)},700);return}",
   "if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<8000){setTimeout(function(){I25(step929)},1500);return}   /* 1101A：1.5→8 秒 */")
RW('lag28 dh later',"    setTimeout(function go(){n++;try{if(window.kgmCrewHasDayR121(date)){",
   "    setTimeout(function go(){if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<20000){setTimeout(go,1500);return}   /* 1101A：使用者停手 8 秒才算（一算一天卡 1 秒）；1101B：8→20 秒 */\n      n++;try{if(window.kgmCrewHasDayR121(date)){")

# H3：每次畫面後的全頁掃描（0812A postRenderQ）：先看整頁文字有沒有要換的字，沒有就不逐節點掃（結果相同）
RW('lag28 post click',"      document.querySelectorAll('[onclick]').forEach(function(x){var o=x.getAttribute('onclick')||'',t=(x.textContent||'').trim();if(/milesTab",
   "      var adm28=S.view==='admin',ps28=!adm28||(S.milesPurchaseCases0809D||[]).some(function(c){return c&&c.status==='pending_security'}),bt28=ps28?((document.body&&document.body.textContent)||''):'';   /* 1101A：後台只有真的有「pending_security」的里程購買案件才掃整頁文字；會員頁的選單清理只在前台做（後台每次畫面省 100～300ms） */\n      if(!adm28&&(document.querySelector('[onclick*=\"milesTab\" i],[onclick*=\"flight miles\" i],[onclick*=\"搭機累積里程\"]')||/搭機累積里程|flight miles/i.test(bt28)))document.querySelectorAll('[onclick]').forEach(function(x){var o=x.getAttribute('onclick')||'',t=(x.textContent||'').trim();if(/milesTab")
RW('lag28 post walker',"      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,nodes=[];while((n=walker.nextNode()))nodes.push(n);nodes.forEach(function(x){if(/pending_security/.test(x.nodeValue||''))x.nodeValue=String(x.nodeValue).replace(/pending_security/g,statusNameQ('pending_security'));if(/搭機累積里程/.test(x.nodeValue||''))x.nodeValue=String(x.nodeValue).replace(/搭機累積里程/g,'');});",
   "      if(ps28&&/pending_security|搭機累積里程/.test(bt28)){var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,nodes=[];while((n=walker.nextNode()))nodes.push(n);nodes.forEach(function(x){if(/pending_security/.test(x.nodeValue||''))x.nodeValue=String(x.nodeValue).replace(/pending_security/g,statusNameQ('pending_security'));if(/搭機累積里程/.test(x.nodeValue||''))x.nodeValue=String(x.nodeValue).replace(/搭機累積里程/g,'');});}")
# H4：存檔合併寫入時，機隊輪轉（kgm_tailasg）與組員班表快取（kgm_crewsched）每次都整份重新打包（一次 200～300ms）→ 使用者 3 秒內有操作就延後（最多 20 秒；關頁照樣立即寫）
RW('lag28 flush var',"    var q=_ls0818q;_ls0818q={};\n    for(var k in q){",
   "    var q=_ls0818q,rt28=0,now28=Date.now();_ls0818q={};\n    for(var k in q){if((k==='kgm_tailasg'||k==='kgm_crewsched')&&now28-(window.KGM_LAST_INPUT_R1025B||0)<3000&&now28-(window.__lsDf28||now28)<20000){if(!window.__lsDf28)window.__lsDf28=now28;if(!(k in _ls0818q))_ls0818q[k]=q[k];rt28=1;continue}   /* 1101A：大份快取等使用者停手再打包 */")
RW('lag28 flush retry',"/* 1008A：內容沒變就不重寫 */\n  },500);",
   "/* 1008A：內容沒變就不重寫 */\n    if(rt28)_ls0818flush();else window.__lsDf28=0;\n  },500);")

# G1：我的行程分「即將出發／已完成」（使用者 Round 3 圖三）
RW('trip28 list split',"  var rows=mine().slice().sort(function(a,b){return String(firstDate(a)).localeCompare(String(firstDate(b)))});\n  var cards=rows.map(function(b){",
   "  var all28=mine().slice().sort(function(a,b){return String(firstDate(a)).localeCompare(String(firstDate(b)))});   /* 1101A：分即將出發／已完成 */\n  var td28=(typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10));\n  var last28=function(b){var ss=segs(b),l=ss[ss.length-1]||{};return String(l.date||(l.f||{}).date||firstDate(b)||'')};\n  var up28=all28.filter(function(b){return b.status!=='cancelled'&&last28(b)>=td28}),done28=all28.filter(function(b){return up28.indexOf(b)<0}).sort(function(a,b){return last28(b).localeCompare(last28(a))});\n  var tab28=S.tripsTabR1101A==='done'?'done':'up',rows=tab28==='done'?done28:up28;\n  var tabs28='<div class=\"k60-tabs28\" role=\"tablist\"><button type=\"button\" role=\"tab\" class=\"'+(tab28==='up'?'on':'')+'\" onclick=\"S.tripsTabR1101A=\\'up\\';render()\">'+(z()?'即將出發':'Upcoming')+'<i>'+up28.length+'</i></button><button type=\"button\" role=\"tab\" class=\"'+(tab28==='done'?'on':'')+'\" onclick=\"S.tripsTabR1101A=\\'done\\';render()\">'+(z()?'已完成':'Completed')+'<i>'+done28.length+'</i></button></div>';\n  var cards=rows.map(function(b){")
RW('trip28 list body',"    +(rows.length?('<section class=\"k60-trips\">'+cards+'</section>')\n      :('<div class=\"k60-warn\">'+(z()?'此帳號目前沒有訂位。':'No bookings on this account yet.')+'</div>'))",
   "    +(all28.length?tabs28:'')+(rows.length?('<section class=\"k60-trips\">'+cards+'</section>')\n      :('<div class=\"k60-warn\">'+(!all28.length?(z()?'此帳號目前沒有訂位。':'No bookings on this account yet.'):tab28==='up'?(z()?'目前沒有即將出發的行程。':'No upcoming trips.'):(z()?'還沒有已完成的行程。':'No completed trips yet.'))+'</div>'))")

# G2：辦理登機——美國航線起飛前 24 小時、其他 48 小時開放（以出發地當地時間算）；行程卡按鈕未開放／已截止時灰色
RW('ci28 window',"function ciWindow60(s){\n  var t=depMs60(s);if(!isFinite(t))return {open:true,why:''};\n  var h=(t-Date.now())/3600000;\n  if(h>CI_OPEN_H)return {open:false,early:true,hours:Math.ceil(h-CI_OPEN_H),\n    why:(z()?('尚未開放，起飛前 '+CI_OPEN_H+' 小時開放'):('Opens '+CI_OPEN_H+'h before departure'))};",
   "function ciWindow60(s){\n  var c28=window.kgmCiOpenR1101A?window.kgmCiOpenR1101A(s):null,OH=c28?c28.openH:CI_OPEN_H;   /* 1101A：美國航線 24 小時；起飛時間用出發地當地時間 */\n  var t=c28&&isFinite(c28.ms)?c28.ms:depMs60(s);if(!isFinite(t))return {open:true,why:''};\n  var h=(t-Date.now())/3600000;\n  if(h>OH)return {open:false,early:true,hours:Math.ceil(h-OH),openAt:t-OH*3600000,\n    why:(z()?('尚未開放，起飛前 '+OH+' 小時開放'+(OH===24?'（美國航線）':'')):('Opens '+OH+'h before departure'+(OH===24?' (US routes)':'')))};")
RW('ci28 hub text',"'每一個實際飛行的航段都要各自辦理報到；開放時間為該航段起飛前 48 小時，截止於起飛前 90 分鐘。'",
   "'每一個實際飛行的航段都要各自辦理報到；開放時間為該航段起飛前 48 小時（美國航線 24 小時），截止於起飛前 90 分鐘。'")
RW('ci28 card btn',"           +'<button class=\"k56-ci\" type=\"button\" onclick=\"'+op('checkin')+'\">'\n             +(Z()?'辦理登機':'Check in')+'</button>'",
   "           +(function(){var w28=window.kgmCiStateR1101A?window.kgmCiStateR1101A(b,s):null;   /* 1101A：還沒開放／已截止＝灰色 */\n             return '<button class=\"k56-ci'+(w28&&!w28.open?' k28-ci-off':'')+'\" type=\"button\"'+(w28&&!w28.open?' aria-disabled=\"true\" title=\"'+E(w28.why)+'\"':'')+' onclick=\"'+op('checkin')+'\">'\n             +(Z()?'辦理登機':'Check in')+'</button>'+(w28&&!w28.open?'<small class=\"k28-ci-why\">'+E(w28.short)+'</small>':'')})()")

# G1b：我的行程清單改成「左邊大勾勾選一筆 → 右下角『進入行程』」（使用者 Round 3 追加，一次選一個）
RW('trip28 card pick',"    return '<button class=\"k60-trip'+(cancelled?' off':'')+'\" onclick=\"kgmOpenTripR60(\\''+A(b.pnr)+'\\')\">'",
   "    var pk28=S.tripPickR1101A===b.pnr;   /* 1101A：點卡片＝勾選（一次一筆），右下角按鈕才進入 */\n    return '<button type=\"button\" role=\"radio\" aria-checked=\"'+(pk28?'true':'false')+'\" data-pnr28=\"'+E(b.pnr)+'\" data-route28=\"'+E(route)+'\" class=\"k60-trip k28-pick'+(cancelled?' off':'')+(pk28?' sel':'')+'\" onclick=\"kgmTripPickR1101A(\\''+A(b.pnr)+'\\')\">'\n      +'<span class=\"k28-chk\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"/></svg></span>'")
RW('trip28 card go',"      +'<span class=\"k60-trip-go\">›</span></button>';",
   "      +'</button>';")
RW('trip28 list foot',"    +'<button class=\"k60-btn ghost\" style=\"margin-top:18px\" onclick=\"S.tripsListR60=false;S.mgForceForm=true;S.view=\\'manage\\';render()\">'",
   "    +(rows.length?(function(){var sb=rows.filter(function(b){return b.pnr===S.tripPickR1101A})[0];return '<div class=\"k28-pickbar\"><span class=\"k28-pickinfo\">'+(sb?((z()?'已選 ':'Selected ')+'<b>'+E(sb.pnr)+'</b>'):(z()?'請在左邊勾選一筆行程':'Tick a trip on the left'))+'</span><button type=\"button\" class=\"k28-pickgo\"'+(sb?'':' disabled')+' onclick=\"kgmTripGoR1101A()\">'+(z()?'進入行程':'Open trip')+'<span aria-hidden=\"true\">›</span></button></div>'})():'')\n    +'<button class=\"k60-btn ghost\" style=\"margin-top:18px\" onclick=\"S.tripsListR60=false;S.mgForceForm=true;S.view=\\'manage\\';render()\">'")

RW('trip28 intro',"'這裡列出此帳號名下的所有訂位。點選任何一筆即可進入行程管理，辦理報到、選位、改票與退票。'",
   "'這裡列出此帳號的訂位，以及您用訂位代號查詢過的行程。在左邊勾選一筆，再按右下角「進入行程」，即可辦理報到、選位、改票與退票。'")   # 1102A：只列自己的＋查詢過的
RW('trip28 intro en',"'Every booking on this account. Open one to check in, choose seats, change or refund it.'",
   "'Every booking on this account. Tick one, then press Open trip to check in, choose seats, change or refund it.'")

# G3：附加服務頁（訂票第 4 步 r7 bookingReview7）：抵達隔天要寫 +1（使用者 Round 3 圖二 KX47 01:05→05:00）；版面改成網站的綠／金（樣式只套這一頁 .r28-addons）
RW('addon28 dd',"<div class=\"time\">'+e7(f.arr||'—')+'</div>",
   "<div class=\"time\">'+e7(f.arr||'—')+(+f.dd?'<sup class=\"r28-dd\">'+(f.dd>0?'+':'')+(+f.dd)+'</sup>':'')+'</div>")
RW('addon28 shell',"return '<main class=\"r7-shell\"><h1 class=\"r7-page-title\">'+(z7()?'附加服務'",
   "return '<main class=\"r7-shell r28-addons\"><h1 class=\"r7-page-title\">'+(z7()?'附加服務'")
RW('addon28 pax line',"'+e7(p.kgmId||S.user&&S.user.id||'')+' · '+e7(p.email||'')+' · '+e7((p.countryCode||'')+(p.phone||''))+'",
   "'+e7([p.kgmId||S.user&&S.user.id||'',p.email||'',(p.countryCode||'')+(p.phone||'')].filter(Boolean).join(' · '))+'")

# G4：DH 調位行程：座位現場劃位（行程卡不顯示預排座位）、線上報到關閉（灰色＋機場櫃檯）；改日期只能後台 AI（dh_change，pl28 下面 dh28）
RW('dh28 seat',"  var seat=seatOf(b,key),meal=mealOf(b,key);",
   "  var seat=b.dhR929?(Z()?'機場櫃檯劃位':'Assigned at the airport'):seatOf(b,key),meal=mealOf(b,key);   /* 1101A：DH 座位現場指派 */")
RW('dh28 rule',"'座位由公司指派（機長、副機長、教官商務艙；巡航機師、座艙長、副座艙長豪華經濟艙；其他組員經濟艙。商務艙客滿時副機長改坐豪華經濟艙，豪華經濟艙客滿時副座艙長改坐經濟艙），<b>無法自行選位</b>。'",
   "'艙等由公司指派（機長、副機長、教官商務艙；巡航機師、座艙長、副座艙長豪華經濟艙；其他組員經濟艙。商務艙客滿時副機長改坐豪華經濟艙，豪華經濟艙客滿時副座艙長改坐經濟艙）；<b>座位於機場櫃檯報到時劃位</b>，不開放線上報到與自行選位。'")
RW('dh28 rule2',"'調位屬於執勤安排，不能改票、退票或里程升等；班表異動時系統會自動更新。'",
   "'調位屬於執勤安排，不能改票、退票或里程升等；要改日期或班次請洽組員派遣（由後台處理），訂位會自動更新。'")

# G4b：DH 改日期／改班只能後台 AI（dh_change）：紀錄 S.dhMoveR1101A（kgm28_dhmove），航班資料 DH 名單與 DH 訂位都照它搬；PNR 不變
RW('dh28 list move',"    return (o[key]||[]).filter(function(p){return p&&p.empId&&!p.surfaceR928})\n  }\n  function dhBooking929(p,f,date){",
   "    var l28=(o[key]||[]).filter(function(p){return p&&p.empId&&!p.surfaceR928});return window.kgmDhMoveListR1101A?window.kgmDhMoveListR1101A(l28,f,date):l28   /* 1101A：後台 AI 改過日期／班次的 DH */\n  }\n  function dhBooking929(p,f,date){")
RW('dh28 keep pnr',"    if(!b){b=(S.bookings||[]).filter(function(x){return dhOwn7(x,p.empId,date,f.code)})[0]||null;if(b)b.pnr=pnr}",
   "    if(!b){b=(S.bookings||[]).filter(function(x){return dhOwn7(x,p.empId,date,f.code)})[0]||null;if(b&&!b.dhMovedR1101A)b.pnr=pnr}   /* 1101A：改過日期的 DH 訂位 PNR 不變 */")
RW('dh28 tool',"    crew_swap_approve:{tab:'sched',zh:'核准換班',run:function(){",
   "    dh_change:{tab:'sched',zh:'改組員 DH 調位的日期或班次（text 放原話，例如「8K3X 改晚一天回來」「K12345 11/3 KX65 的 DH 改到 11/4」「8K3X 改搭 KX67」）：同一段航線找新的一天／班次，訂位（PNR 不變）、航班資料 DH 名單、組員通知一起更新；座位一律機場櫃檯劃位',run:function(a){return window.kgmDhChangeR1101A(a)}},   /* 1101A */\n    crew_swap_approve:{tab:'sched',zh:'核准換班',run:function(){")
RW('dh28 router',"  function plan(text){\n    var t=norm(text),acts=[];",
   "  function plan(text){\n    var t=norm(text),acts=[];\n    if(/\\bDH\\b|調位/i.test(t)&&/改|換|延|提前|晚一天|早一天|隔天|前一天|move|change/i.test(t)&&!/列出|查詢|哪些|規則/.test(t))return [{tool:'dh_change',args:{text:t}}];   /* 1101A：DH 改日期／改班 */")

# G5：Residence 現金競標不再保留「未得標備選座位」（使用者 Round 2：備選 Seats 可以不用賣、有 workload 的問題）：
#     出價不必帶座位、表單拿掉座位欄、模擬出價不再逐筆配備選座位；未得標改訂替代艙等時再照一般方式選位。舊出價已有的座位照舊顯示。
RW('res28 no seat req',"  if(!o.backupSeat)return {ok:false,why:z()?'請先選擇未得標時使用的備選座位。':'Choose a backup seat first.'};\n",
   "  /* 1101A：不再要求備選座位 */\n")
RW('res28 fix noop',"window.kgmResSeatFixR1006A=function(){\n  var n=0,g={},ver=(S.bookings||[]).length;",
   "window.kgmResSeatFixR1006A=function(){\n  if(!window.KGM_RES_BACKUP_R1101A)return 0;   /* 1101A：不再配備選座位（省掉每次開競標頁的座位計算） */\n  var n=0,g={},ver=(S.bookings||[]).length;")
RW('res28 form seat',"      +'<label>'+(z()?'未得標時的備選座位':'Backup seat')\n        +'<input id=\"r89seat\" class=\"inp\" placeholder=\"'+(z()?'留空系統自動指派':'Leave blank to auto-assign')+'\"></label>'\n",
   "")
RW('res28 submit a',"      backupSeat:window.kgmResAltSeatR182(alt),\n","      backupSeat:'',   /* 1101A：不保留備選座位 */\n")
RW('res28 submit b',"      backupSeat:seat||defaultSeat89(alt),confirmed:true,","      backupSeat:seat||'',confirmed:true,   /* 1101A：不再自動配備選座位 */")
RW('res28 list',"<small>'+(z()?'備選座位 ':'Backup seat ')+E(x.backupSeat||'—')+' · '+E(x.alt||'—')+'</small>",
   "<small>'+(x.backupSeat?((z()?'備選座位 ':'Backup seat ')+E(x.backupSeat)+' · '):'')+(z()?'未得標改訂 ':'Fallback ')+E(x.alt||'—')+'</small>")

# G6：多航段搜尋：新增的航段目的地還沒選時，下拉選單顯示「請選擇目的地」（原本畫面顯示第一個城市、資料卻是空的，路線摘要變成「…」）；版面在 fr28（.mc-search）
# 1101B：使用者「多航段搜尋航點格式不對」→ 出發地／目的地改用主搜尋表單同一個機場選擇器（代碼＋城市＋英文、可搜尋），不再是下拉選單；
#        選擇器的鍵用 mc<i>fr／mc<i>to，讀寫 S.search.segs[i]（r158 pickerHTML158／kgmApPickR158 加這一支）
RW('mc29 fr picker','<select id="mc-seg-${i}-fr" class="inp" onchange="S.search.segs[${i}].fr=this.value">${cityOpts(seg.fr)}</select>',
   '<div class="k29-mcap" id="mc-seg-${i}-fr">${apPickerHTML("mc"+i+"fr")}</div>')
RW('mc28 to placeholder','<select id="mc-seg-${i}-to" class="inp" onchange="S.search.segs[${i}].to=this.value">${cityOpts(seg.to)}</select>',
   '<div class="k29-mcap" id="mc-seg-${i}-to">${apPickerHTML("mc"+i+"to")}</div>')
RW('mc29 cur',"var cur=(which==='fr')?s.fr:s.to;",
   "var cur=(which==='fr')?s.fr:s.to;\n  var mc29=/^mc(\\d+)(fr|to)$/.exec(String(which||''));   /* 1101B：多航段的航點 */\n  if(mc29){var sg29=(s.segs||[])[+mc29[1]]||{};cur=sg29[mc29[2]]||'';s={fr:mc29[2]==='to'?sg29.fr:sg29.to,to:mc29[2]==='fr'?sg29.to:sg29.fr}}")
RW('mc29 pick',"S.search[which]=a;",
   "var mc29=/^mc(\\d+)(fr|to)$/.exec(String(which||''));   /* 1101B：多航段 */\n    if(mc29){var sg29=(S.search.segs||[])[+mc29[1]];if(sg29)sg29[mc29[2]]=a}else\n    S.search[which]=a;")
RW('mc29 label',"+E(cur||'')+'<span style=\"font-family:system-ui,sans-serif;font-size:13.5px;font-weight:400;'",
   "+(cur?E(cur):'<span class=\"k29-ph\">'+(z()?'請選擇':'Select')+'</span>')+'<span style=\"font-family:system-ui,sans-serif;font-size:13.5px;font-weight:400;'")

# F：案件與寵物（js/cs28.js）
RW('cs28 ct7',"group_account:['團體帳號綁定','Group account']};","group_account:['團體帳號綁定','Group account'],pet:['寵物同行申請','Pet travel application'],seat_dup:['座位重複／超賣（機上）','Duplicate seat / oversold (on board)'],onboard_service:['機上服務事件','In-flight service incident'],medical:['旅客受傷／身體不適','Injury / medical']};   /* 1101A；1115A D9 機上類型 */")
RW('cs28 menu','{zh:"特殊醫療",en:"Medical Needs",nav:"prep",tab:"special"}]}\n    ]},',
   '{zh:"特殊醫療",en:"Medical Needs",nav:"prep",tab:"special"},{zh:"寵物同行",en:"Travel with Pets",nav:"pet28"}]},\n      {zh:"旅客服務",en:"Customer Care",items:[{zh:"寵物同行申請",en:"Pet Application",nav:"pet28"},{zh:"建立客服案件",en:"Contact Us · New Case",nav:"case28"},{zh:"案件進度查詢",en:"Case Status",nav:"case_lookup_0831B"}]}   /* 1101B：使用者「上排像是寵物還有其他的要加入到上排，指的是這裡」＝飛行準備選單 */\n    ]},')
RW('cs28 cat filter',"  var zh=ZJ(),all=caseRowsJ(),F=S.case7F||{},q=String(S.caseFilter0831B||'').toUpperCase();",
   "  var zh=ZJ(),all0=caseRowsJ(),cat28=S.case28Cat==='refund'?'refund':'other',isR28=function(r){return window.kgmCaseIsRefundR1101A?window.kgmCaseIsRefundR1101A(r):false};   /* 1101A：退票退費（需 CEO）／其他 兩個分頁 */\n  var all=all0.filter(function(r){return isR28(r)===(cat28==='refund')}),F=S.case7F||{},q=String(S.caseFilter0831B||'').toUpperCase();\n  var cnt28=function(rf){return all0.filter(function(r){return isR28(r)===rf&&!closed7(r)}).length},ceo28=function(rf){return all0.filter(function(r){return isR28(r)===rf&&/ceo_review|needs_more_info/.test(r.status)}).length};\n  var catBar28='<div class=\"k28-cat\" role=\"tablist\"><button type=\"button\" class=\"'+(cat28==='refund'?'on':'')+'\" onclick=\"S.case28Cat=\\'refund\\';S.case7Sel=null;render()\">'+(zh?'退票退費':'Refunds')+'<b>'+cnt28(true)+'</b><small>'+(zh?'需執行長核准・待 CEO '+ceo28(true):'CEO approval')+'</small></button><button type=\"button\" class=\"'+(cat28==='other'?'on':'')+'\" onclick=\"S.case28Cat=\\'other\\';S.case7Sel=null;render()\">'+(zh?'其他案件':'Other cases')+'<b>'+cnt28(false)+'</b><small>'+(zh?'行李、客訴、寵物、團體異動…・待 CEO '+ceo28(false):'Bags, complaints, pets…')+'</small></button></div>';")
RW('cs28 cat bar',"    +'<div class=\"k7c-kpi\">'+kpi.map(","    +catBar28+'<div class=\"k7c-kpi\">'+kpi.map(")
RW('cs28 ceo acts',"  if(staff&&!cl){\n    acts='<div class=\"k7c-act\">",
   "  if(staff&&!cl&&raw.status==='ceo_review'&&window.kgmCase28CeoActsR1101A){acts=window.kgmCase28CeoActsR1101A(r)}   /* 1101A：送 CEO 最後審核的案件 */\n  else if(staff&&!cl){\n    acts='<div class=\"k7c-act\">")
RW('cs28 to ceo btn',"      +'<div class=\"k7c-btns\"><button class=\"btn btn-g\" onclick=\"kgmCase7Update(\\''+AJ(r.no)+'\\')\">'+(zh?'儲存並更新':'Save update')+'</button></div></div>';",
   "      +'<div class=\"k7c-btns\"><button class=\"btn\" onclick=\"kgmCase28ToCeo(\\''+AJ(r.no)+'\\')\">'+(window.kgmCaseNeedsDecisionR1108A&&window.kgmCaseNeedsDecisionR1108A(raw,r)?(zh?'初審同意，送 CEO 核准':'Agree — send to CEO'):(zh?'送 CEO 最後審核':'Assign to CEO'))+'</button>'+(window.kgmCaseNeedsDecisionR1108A&&window.kgmCaseNeedsDecisionR1108A(raw,r)?'<button class=\"btn j-reject\" onclick=\"kgmCase28DenyR1108A(\\''+AJ(r.no)+'\\')\">'+(zh?'不同意（結案）':'Deny & close')+'</button>':'')+'<button class=\"btn btn-g\" onclick=\"kgmCase7Update(\\''+AJ(r.no)+'\\')\">'+(zh?'儲存並更新':'Save update')+'</button></div></div>';")   # 1108A N10：寵物／退款案件客服可「不同意」
RW('cs28 files',"    +bag+(r.source==='profile'?profileBlockR913(r):'')","    +bag+(window.kgmCaseFilesHtmlR1101A?window.kgmCaseFilesHtmlR1101A(raw):'')+(r.source==='profile'?profileBlockR913(r):'')")
RW('cs28 flight',"  if(raw.segment&&raw.segment.code)x.flight=raw.segment.code+' '+(raw.segment.fr||'')+'→'+(raw.segment.to||'')+' '+String(raw.segment.date||'').slice(5);",
   "  if(raw.segment&&raw.segment.code)x.flight=window.kgmCaseFlightR1101A?window.kgmCaseFlightR1101A(raw.segment.code,raw.segment.fr,raw.segment.to,raw.segment.date):(raw.segment.code+' '+(raw.segment.fr||'')+'→'+(raw.segment.to||'')+' '+String(raw.segment.date||'').slice(5));   /* 1101A：夥伴營運寫 CX531 (KX9921) TPE-HKG */")
RW('cs28 src label',"  rows.forEach(function(r){try{case7Label(r)}catch(_){}});",
   "  rows.forEach(function(r){try{case7Label(r)}catch(_){}});\n  rows.forEach(function(r){try{if(r.raw&&r.raw.by&&r.raw.by.role==='passenger')r.sourceLabel=ZJ()?'旅客線上建立':'Passenger (online)'}catch(_){}});   /* 1101A */")
RW('cs28 pet tag',"+(window.kgmSsrBadgeR1010A?window.kgmSsrBadgeR1010A(x):'')+(x.dhR929?' <span class=\"k929-dh\"",
   "+(window.kgmSsrBadgeR1010A?window.kgmSsrBadgeR1010A(x):'')+(window.kgmPetTagR1101A&&x.pnr?window.kgmPetTagR1101A(x.pnr,k):'')+(x.dhR929?' <span class=\"k929-dh\"")

RW('cs28 ai pet',"    [/寵物|狗|貓|動物|pet/i,function(){return '寵物（犬、貓）可以，需於起飛前申請：'+pol('寵物 受理',300)}],",
   "    [/寵物|狗|貓|動物|服務犬|導盲犬|pet/i,function(){return window.kgmPetAiR1101A?window.kgmPetAiR1101A(String(window.__k23q||'')):('寵物（犬、貓）可以，需於起飛前申請：'+pol('寵物 受理',300))}],   /* 1101A：KGM-PET-022＋直接開申請頁 */")

# F2：《動物運送規定》KGM-PET-009 改版 Rev. B（pet_doc.py；PDF 同一份 pol/pet28_pdf.py）：網站內嵌條文換成新版（份數不變）
import json, pet_doc, grp_doc28
RW('pet28 policy doc',"window.kgmPolicyDocR914=function(id){",
   "/* 1101A：《動物運送規定》KGM-PET-009 Rev. B（patches/1101A/pet_doc.py，PDF 同一份）、《團體訂位規章》KGM-GRP-021 Rev. C（grp_doc28.py；1101B 改版） */\nwindow.KGM_POLICY_DOCS_R914[\"KGM-PET-009\"]="+json.dumps(pet_doc.doc(),ensure_ascii=False)+";\nwindow.KGM_POLICY_DOCS_R914[\"KGM-GRP-021\"]="+json.dumps(grp_doc28.doc(),ensure_ascii=False)+";\nwindow.kgmPolicyDocR914=function(id){")

# H5：通知管理「航班旅客」分航段（js/ad28.js）
RW('nt28 code',"value=\"${S.anFltCode||''}\" oninput=\"S.anFltCode=this.value.toUpperCase()\">","value=\"${S.anFltCode||''}\" oninput=\"S.anFltCode=this.value.toUpperCase()\" onchange=\"render()\">")
RW('nt28 date',"value=\"${S.anFltDate||''}\" oninput=\"S.anFltDate=this.value\">","value=\"${S.anFltDate||''}\" oninput=\"S.anFltDate=this.value\" onchange=\"render()\">")
RW('nt28 legs',"<div style=\"font-size:11px;color:var(--sub);margin-bottom:6px\">${(function(){var n=countPaxOnFlight(","${window.kgmNtLegsR1101A?window.kgmNtLegsR1101A():''}<div style=\"font-size:11px;color:var(--sub);margin-bottom:6px\">${(function(){var n=countPaxOnFlight(")

# H4：換機身清單：飛機在 TPE、航班從外站出發 → 算從 TPE 空機調過去來不來得及（js/ad28.js kgmFerryR1101A），不再一律「不在 BOS」
RW('ferry28 var',"    return T.map(function(t){var st='ok',why='';","    return T.map(function(t){var st='ok',why='',ferry=null;")
RW('ferry28 away',"if(at!==f0&&!(at==='TPE'&&f0==='TSA')&&!(at==='TSA'&&f0==='TPE')){st='away';why=(z()?'不在 ':'Not at ')+f0+(z()?'（在 '+at+'）':' (at '+at+')')}",
   "if(at!==f0&&!(at==='TPE'&&f0==='TSA')&&!(at==='TSA'&&f0==='TPE')){var fy=null;try{fy=window.kgmFerryR1101A?window.kgmFerryR1101A(t,at,f0,legs,win,span,routeOf):null}catch(_){}   /* 1101A：在 TPE 的飛機算空機調派 */\n            if(fy&&fy.ok){st='ok';why=fy.why;ferry=fy}else{st='away';why=(fy&&fy.why)||((z()?'不在 ':'Not at ')+f0+(z()?'（在 '+at+'）':' (at '+at+')'))}}")
RW('ferry28 ret',"      return {tail:t,st:st,why:why,legs:n,cur:t===mv.tail}});","      if(st==='ok'&&!ferry&&t!==mv.tail&&mv.tail&&window.kgmRotMoveR1103A){try{var r31=window.kgmRotMoveR1103A([{code:code,date:date,route:fr+'→'+to}],t,{dry:1});if(r31&&!r31.ok&&r31.kind!=='none'){st=r31.kind==='mx'?'mx':(r31.kind==='away'?'away':'busy');why=r31.why}}catch(_){}}   /* 1103A：跟換過去實際用的同一套檢查（rot31.js；要空機調派的照 1101A 算法） */\n      return {tail:t,st:st,why:why,legs:n,cur:t===mv.tail,ferry:ferry}});")
RW('ferry28 label',"(x.st==='ok'?((z()?'當天 ':'')+x.legs+(z()?' 段':' legs')):E(x.why))","(x.st==='ok'?(x.ferry?E(x.why):((z()?'當天 ':'')+x.legs+(z()?' 段':' legs'))):E(x.why))")

# H3：航班狀態「轉降」→ 航班動態該日追加續航段（例：KX37 轉降 KIX → 當日加一段 KX37 KIX→TPE），編輯面板加續航時刻與版面（js/ad28.js）
RW('dv28 find',"    out.sort(function(a,b){return mn(a.legs[0].f.dep)-mn(b.legs[0].f.dep)||String(a.legs[0].f.code).localeCompare(String(b.legs[0].f.code))});\n    return out;\n  }\n  /* 依航班號：查詢那天經停點起飛的第二段",
   "    try{if(window.kgmDivertFindR1101A)window.kgmDivertFindR1101A(byNo,kx,D,S.stFr,S.stTo).forEach(push)}catch(_){}   /* 1101A：轉降後的續航段（只在那一天） */\n    try{if(!byNo&&window.kgmStopLegFindR1201A)window.kgmStopLegFindR1201A(D,S.stFr,S.stTo).forEach(push)}catch(_){}   /* 1201A 第二輪：依航線查單段（JFK→KIX、KIX→TPE） */\n    try{if(window.kgmStopSplitR1201A)out=window.kgmStopSplitR1201A(out)}catch(_){}   /* 1201A S2：時刻異動改經停 → 那一天拆兩段 */\n    out.sort(function(a,b){return mn(a.legs[0].f.dep)-mn(b.legs[0].f.dep)||String(a.legs[0].f.code).localeCompare(String(b.legs[0].f.code))});\n    return out;\n  }\n  /* 依航班號：查詢那天經停點起飛的第二段")
RW('dv28 info',"    var f=l.f,d=l.d,ov=ovOf(f,d),dep=ov.dep||f.dep,","    var f=l.f,d=l.d,ov=f.divertContR1101A?{}:(f.stopOvR1201A||ovOf(f,d)),dep=ov.dep||f.dep,")   # 1201A S2：拆出來的兩段各用自己的時刻
RW('dv28 label',"(mini?'<span class=\"fb19-st '+x.st[2]+'\">'+E(Z?x.st[0]:x.st[1])+'</span>':(Z?'直飛':'Nonstop'))",
   "(mini?'<span class=\"fb19-st '+x.st[2]+'\">'+E(Z?x.st[0]:x.st[1])+'</span>':(x.f.divertContR1101A?(Z?'轉降續航（原 '+E(x.f.divertFromR1101A)+'→'+E(x.f.to)+'）':'Diversion continuation'):(Z?'直飛':'Nonstop')))")
RW('dv28 fields','<input id="adDivertTo" class="inp" placeholder="如 KIX" value="${(S.flightOverrides?.[editKey]||{}).divertTo||""}"></div>',
   '<input id="adDivertTo" class="inp" placeholder="如 KIX" value="${(S.flightOverrides?.[editKey]||{}).divertTo||""}"></div>${window.kgmDivertFieldsR1101A?window.kgmDivertFieldsR1101A(editKey):""}${window.kgmStopFieldsR1201A?window.kgmStopFieldsR1201A(editKey):""}')   # 1201A S2 中停航點
RW('dv28 panel','<div style="border:1px solid var(--border);border-radius:8px;padding:14px;background:#fafaf9;margin-bottom:10px">\n      <h4 style="font-size:13px;color:var(--g);margin-bottom:10px">Edit: ${editKey}</h4>',
   '<div class="k28-edit" style="border:1px solid var(--border);border-radius:8px;padding:14px;background:#fafaf9;margin-bottom:10px">\n      <h4 style="font-size:13px;color:var(--g);margin-bottom:10px">${window.kgmEditHeadR1101A?window.kgmEditHeadR1101A(editKey):("Edit: "+editKey)}</h4>')

# H1：航班調整（季節班表卡）起飛／抵達時間加 −／＋（每次 5 分鐘；起飛改了抵達跟著移，航程不變；只改輸入框、不重畫整頁）
RW('fa28 dep',"      +'<label>'+(zh?'起飛時間':'Departure')+'<input id=\"k57dep_'+sea+'\" class=\"inp\" value=\"'+E7(rec.dep||f.dep)+'\" placeholder=\"HH:MM\"></label>'",
   "      +'<label>'+(zh?'起飛時間':'Departure')+'<span class=\"k28pm\"><button type=\"button\" title=\"−5\" onclick=\"kgmTimeStepR1101A(\\'k57dep_'+sea+'\\',-5,\\'k57arr_'+sea+'\\')\">−</button><input id=\"k57dep_'+sea+'\" class=\"inp\" value=\"'+E7(rec.dep||f.dep)+'\" placeholder=\"HH:MM\"><button type=\"button\" title=\"+5\" onclick=\"kgmTimeStepR1101A(\\'k57dep_'+sea+'\\',5,\\'k57arr_'+sea+'\\')\">＋</button></span><small>'+(zh?'每按一次 5 分鐘，抵達跟著移':'5 min per click; arrival moves too')+'</small></label>'")
RW('fa28 arr',"<input id=\"k57arr_'+sea+'\" class=\"inp\" value=\"'+E7(rec.arr||f.arr)+'\" placeholder=\"HH:MM\">",
   "<span class=\"k28pm\"><button type=\"button\" title=\"−5\" onclick=\"kgmTimeStepR1101A(\\'k57arr_'+sea+'\\',-5)\">−</button><input id=\"k57arr_'+sea+'\" class=\"inp\" value=\"'+E7(rec.arr||f.arr)+'\" placeholder=\"HH:MM\"><button type=\"button\" title=\"+5\" onclick=\"kgmTimeStepR1101A(\\'k57arr_'+sea+'\\',5)\">＋</button></span>")

RW('fa28 eff',"      +' <span>'+E7(rng.label)+'</span></p>'","      +' <span>'+E7(rng.label)+'</span></p>'+(window.kgmEffNoteR1101A?window.kgmEffNoteR1101A(f,rec,rng):'')   /* 1101A：存的時刻跟實際生效（夜間時段／輪擋規則調整後）不同時寫出來 */")

# H6：請假管理、訊息中心正式化（js/ad28.js：頁首、統計、假別規定表；聊天的 CEO 稽核收進可展開區塊）
RW('lv28 head','    body=`<div class="adm-sec">${_S("請假管理（依臺灣勞基法）","Leave Management (Taiwan Labor Standards Act)")}</div>',
   '    body=`${window.kgmLeaveHeadR1101A?window.kgmLeaveHeadR1101A():\'<div class="adm-sec">\'+_S("請假管理（依臺灣勞基法）","Leave Management (Taiwan Labor Standards Act)")+\'</div>\'}')
RW('lv28 rules','    <div class="adm-card" style="background:#f4f7f5"><div style="font-size:11.5px;color:#556;line-height:1.7"><b>特休：</b>滿半年3天・1年7天・2年10天・3年14天・5年15天・10年起每年+1天（上限30天）。機師滿3月起、最高42天。<b> 病假：</b>每年≤30天半薪。<b> 事假：</b>每年≤14天不支薪。<b> 生理假：</b>每月1天，全年前3天不併病假。</div></div>',
   '    ${window.kgmLeaveRulesR1101A?window.kgmLeaveRulesR1101A():\'\'}')
RW('ch28 head','    body=`<div class="adm-sec">員工聊天 v2（分串對話・已讀・未讀通知）</div>\n    ${_ceoHTML}\n    <div class="adm-card" style="padding:0;overflow:hidden">',
   '    body=`${window.kgmChatHeadR1101A?window.kgmChatHeadR1101A():\'<div class="adm-sec">員工訊息</div>\'}\n    ${_ceoHTML?\'<details class="k28-audit"><summary>\'+(LANG==="en"?"CEO audit · view a full conversation between two staff":"CEO 稽核：查看兩位員工的完整對話")+\'</summary>\'+_ceoHTML+\'</details>\':\'\'}\n    <div class="adm-card k28-chat" style="padding:0;overflow:hidden">')

# D：團體訂位（js/grp28.js）＋原程式三處：會員欄位鎖定不套用到團體表單、尾款重開匯出、名單多一欄 KGM 會員卡號
RW('grp28 lock',"function lockMember49(){try{if(!(S.view==='booking'&&S.phase==='pax'&&S.user))return;",
   "function lockMember49(){try{if(!(S.view==='booking'&&S.phase==='pax'&&S.user))return;if(window.kgmGrpOnR1025B&&window.kgmGrpOnR1025B())return;   /* 1101A：團體資料頁（團名、領隊）不是會員本人資料，不能鎖 */")
RW('grp28 rebal',"function rebal(g,b,why){","window.kgmGrpRebalR1101A=function(g,b,why){return rebal(g,b,why)};   /* 1101A：選位費加進尾款（js/grp28.js） */\nfunction rebal(g,b,why){")
RW('grp28 names td',"<td><input id=\"k25gNP'+i+'\" class=\"inp\" value=\"'+E(r.passport||'')+'\"></td>'",
   "<td><input id=\"k25gNP'+i+'\" class=\"inp\" value=\"'+E(r.passport||'')+'\" placeholder=\"'+(i?'':'A12345678')+'\"></td><td><input id=\"k25gNN'+i+'\" class=\"inp\" value=\"'+E(r.nat||'')+'\" maxlength=\"2\" style=\"width:58px;text-transform:uppercase\" placeholder=\"'+(i?'':'TW')+'\"></td><td><input id=\"k25gNM'+i+'\" class=\"inp\" value=\"'+E(r.member||'')+'\" placeholder=\"'+(i?(z()?'選填':'optional'):'KGM100000')+'\"></td>'")   # 1108A：護照範例、國籍欄（使用者 G4）
RW('grp28 names th',"<th>'+(z()?'護照號碼':'Passport')+'</th><th>'+(z()?'艙等':'Cabin')+'</th>","<th>'+(z()?'護照號碼':'Passport')+'</th><th>'+(z()?'國籍':'Nationality')+'</th><th>'+(z()?'KGM 會員卡號（選填；里程進該會員，不填進訂購者）':'KGM member no.')+'</th><th>'+(z()?'艙等':'Cabin')+'</th>")

# E：包機／自創航班報價流程（js/cr28.js）＋原程式：狀態名稱、開票等到起飛前 14 天
RW('cr28 stz',"cancelled:['已撤回／取消','Cancelled','#6B6F6C','#F1F2F1']};",
   "cancelled:['已撤回／取消','Cancelled','#6B6F6C','#F1F2F1'],quoted:['已報價・待回覆','Quoted','#7A5A12','#FFF4E0'],rejected:['已拒絕報價','Quote declined','#6B6F6C','#F1F2F1'],expired:['報價逾期','Quote expired','#6B6F6C','#F1F2F1']};   /* 1101A */")
RW('cr28 ticket hold',"function maybeTicket(g,force){\n  if(g.kind!=='v25'||g.status==='ticketed'||g.status==='cancelled')return false;",
   "function maybeTicket(g,force){\n  if(g.kind!=='v25'||g.status==='ticketed'||g.status==='cancelled')return false;\n  if(!force&&g.ticketFromR1101A&&T()<g.ticketFromR1101A)return false;   /* 1101A：包機／自創航班名單到起飛前 14 天都能改，那天才開票 */\n  if(window.kgmGrpMovedTbaR1101A&&window.kgmGrpMovedTbaR1101A(g))return false;   /* 1101A：分艙拆出的旅客姓名還沒填 */")
RW('grp28 mix steps',"[z()?'名單':'Names',namesDone(g)>=g.pax]","[z()?'名單':'Names',namesDone(g)>=g.pax&&!(window.kgmGrpMovedTbaR1101A&&window.kgmGrpMovedTbaR1101A(g))]")
RW('grp28 mix moved ed',"var mv=(g.moved||[]).length?","var mv=window.kgmGrpMovedEdR1101A?window.kgmGrpMovedEdR1101A(g):(g.moved||[]).length?")

# Z：寄信清單（後台「寄信事件」）：包機／自創航班報價
RW('mail28 charter quoted',"  {ev:'group.charter_approved',who:'ext',zh:'包機／自創航班核准・班號與訂金請款',en:'Charter approved',when:'團體業務核准：寫明班號、時刻、機型、報價與訂金期限（核准後 7 天）'},",
   "  {ev:'group.charter_quoted',who:'ext',zh:'包機／自創航班報價（不二價）',en:'Charter quote',when:'團體業務在後台案件給報價：寫明金額、回覆期限（7 天；離申請期限不到 7 天就到期限前 3 天）；旅客在前台案件接受或拒絕'},\n"
   "  {ev:'group.charter_approved',who:'ext',zh:'包機／自創航班成立・班號與全額請款',en:'Charter confirmed',when:'旅客接受報價：建立航班與團體訂位，寫明班號與時刻；當下付清全額，名單起飛前 14 天前可改、之後自動開票'},")

# Z：稽核 R182 跟著 1101A 規則（Residence 競標不再保留備選座位 → 送出時不帶 backupSeat 才對）
RW('res28 audit r182',"  if(!(o.submitPasses&&o.submitPasses.backupSeat&&o.submitPasses.confirmed))\n    bad.push('送出現金出價仍然沒有帶 backupSeat／confirmed');",
   "  if(!(o.submitPasses&&o.submitPasses.confirmed))\n    bad.push('送出現金出價沒有帶 confirmed');\n  if(o.submitPasses&&o.submitPasses.backupSeat)\n    bad.push('1101A 起競標不保留備選座位，送出仍帶 backupSeat');   /* 1101A：使用者「Residence 備選座位不賣」 */")

# R2-A：後台卡頓——cabinInventory54 每問一次就把全部訂位重跑 segs7（每段還查季節時刻）；排組員 DH 一班要問幾百次（開頁 2 分鐘後 33 秒裡 12.6 秒在這裡）。
#   每筆訂位的實體航段清單記在訂位上（不可列舉、不存檔），航班／日期／艙等（outF/inbF/mcFlights/outC/inbC）一變就重算；座位、狀態、單段升等照舊每次即時讀。
RW('lag29 inv segs',"(window.segs7(b,true)||[]).forEach(function(s){var sf=s.f||{};if(sf.code!==f.code",
   "(window.kgmSegsMemoR1101B?window.kgmSegsMemoR1101B(b):(window.segs7(b,true)||[])).forEach(function(s){var sf=s.f||{};if(sf.code!==f.code")

# R2-A：背景計算讓出主執行緒（使用者：「非常嚴重的卡頓，確保都有解決」；clk28 1101A p50 0.74 秒、p90 2.9 秒、最長 7.5 秒；1027A p50 2.7 秒、最長 12.5 秒）
#   開頁後機隊整年重排：每一段（準備每段 0.4～2 秒、最後組合 3.2 秒、拆機收尾 3.2 秒）原本不管使用者有沒有在操作 → 每段開始前先確認使用者停手 1.5 秒（最後組合與拆機收尾 3 秒）
RW('lag29 fleet gate',"function next6(f){setTimeout(function(){try{f()}catch(e){try{console.warn('r72 final prep',e)}catch(_){}finish6()}},0)}",
   "function gate6(ms,fn){var go=function(){var w=!(window.kgmBgHiddenR1103A&&window.kgmBgHiddenR1103A())&&(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<ms||(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<30000&&(Date.now()-(gate6.end||0)<1.5*(gate6.dur||0)||Date.now()-(window.KGM_BG_LAST_R1101B||0)<2500)));if(w){(window.kgmBgSoonR1103A||setTimeout)(go,400);return}var t=Date.now();try{fn()}finally{gate6.dur=Date.now()-t;gate6.end=window.KGM_BG_LAST_R1101B=Date.now()}};(window.kgmBgSoonR1103A||setTimeout)(go,0)}   /* 1103A：分頁看不見時不等使用者、由 Worker 叫醒（rot31.js） */   /* 1101B：使用者停手才做下一段；使用者 30 秒內有操作時做完一段讓出 1.5 倍時間（沒人操作照原本速度，整年重排不會變晚） */\n"
   "    function next6(f){gate6(f===finish6?3000:1500,function(){try{f()}catch(e){try{console.warn('r72 final prep',e)}catch(_){}finish6()}})}")
RW('lag29 split gate',"      setTimeout(function(){\n        var t15=Date.now();","      gate6(3000,function(){\n        var t15=Date.now();")
#   組員排班背景：算一天 1～2.6 秒 → 開始算之前再確認使用者停手 1.5 秒（瀏覽器空檔回呼可能逾時觸發）；不在組員班表分頁時，兩天之間至少讓出「上一天花的時間 × 3」（佔主執行緒 ≤ 25%）；進度存檔 5 天一次 → 20 天一次（一次 2～3 秒）
RW('lag29 r135 wait',"setTimeout(function(){try{if(typeof window.kgmRebuild135==='function')window.kgmRebuild135()}catch(_){}},72000);",
   "setTimeout(function w135(){if(!window.KGM_FULLDONE_1006A){setTimeout(w135,5000);return}try{if(typeof window.kgmRebuild135==='function')window.kgmRebuild135()}catch(_){}},72000);   /* 1101B：分段整年重排還沒做完就等（原本 72 秒一到就同步整年重排一次，卡 22 秒；做完後 KGM_ROT_SUM_R72 已設，這裡不會再重排） */")
RW('lag29 crew pool',"    BUSY25=true;\n    idle(function(){",
   "    BUSY25=true;\n    if(!POOL121){idle(function(){if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<1500||(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<60000&&Date.now()-(window.KGM_BG_LAST_R1101B||0)<2500)){BUSY25=false;setTimeout(tick,1500);return}try{pool121()}catch(_){}window.KGM_BG_LAST_R1101B=Date.now();BUSY25=false;setTimeout(tick,Math.max(900,Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<60000?6000:0))});return}   /* 1101B：組員名單（約 3 秒）第一次另外算一段，不跟第一天（1～4 秒）擠在同一段 */\n    idle(function(){")
RW('lag29 crew gate',"    idle(function(){try{window.kgmCrewStepR121(1,target())}catch(_){}BUSY25=false;",
   "    idle(function(){if(!(window.kgmBgHiddenR1103A&&window.kgmBgHiddenR1103A())&&(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<1500||(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<60000&&Date.now()-(window.KGM_BG_LAST_R1101B||0)<2500))){BUSY25=false;(window.kgmBgSoonR1103A||setTimeout)(tick,1500);return}var t29=Date.now();try{window.kgmCrewStepR121(1,target())}catch(_){}window.__crewMs29=Date.now()-t29;window.KGM_BG_LAST_R1101B=Date.now();BUSY25=false;")
RW('lag29 crew pace',"      setTimeout(tick,pace27())});","      (window.kgmBgSoonR1103A||setTimeout)(tick,Math.max(pace27(),pace27()<100||Date.now()-(window.KGM_LAST_INPUT_R1025B||0)>60000?0:8*(window.__crewMs29||0)))});   /* 1104A：改回 8 倍（使用者：卡頓要解決） */   /* 1103A：8→3 倍（使用者：看其他頁也要繼續跑）；分頁看不見時 Worker 叫醒 */   /* 1101B：不在組員班表分頁、使用者 60 秒內有操作時佔主執行緒 ≤ 11%（一天 1～4 秒不能中斷，算一天休息 8 倍時間，撞到點擊的機率約 1/9）；沒人操作照原本 0.9 秒 */")
#   競標預補：一班最多 1.5 秒（結算要 Payload 艙單），補完一班花超過 0.3 秒就休息 5 倍時間
RW('lag29 auc pace',"      window.KGM_AUC_DEFER_SAVE_R1025B=0;flush25(!Q.length);if(Q.length)idle25(step)})();",
   "      window.KGM_AUC_DEFER_SAVE_R1025B=0;flush25(!Q.length);var dt29=Date.now()-t;if(Q.length){if(dt29>300&&Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<60000)setTimeout(function(){idle25(step)},5*dt29);else idle25(step)}})();   /* 1101B：一班超過 0.3 秒就休息 5 倍時間 */")
RW('lag29 crew save',"days27(SAVEDCUR27,CURSOR121)>=5))save25();","days27(SAVEDCUR27,CURSOR121)>=20))save25();   /* 1101B：5→20 天存一次（一次 2～3 秒） */")
#   DH 騰位掃描：一班 0.1～0.6 秒，原本不看使用者 → 停手 5 秒才掃下一班
RW('lag29 dh gate',"      var i=0,w15=0;(function step(){if(i>=list.length)return;if(busy7()){setTimeout(step,15000);return}",
   "      var i=0,w15=0;(function step(){if(i>=list.length)return;if(busy7()){setTimeout(step,15000);return}if(Date.now()-(window.KGM_LAST_INPUT_R1025B||0)<5000){setTimeout(step,2000);return}   /* 1101B：使用者停手才掃 */")

# 1102A：拿掉 1101B 的機隊整年結果讀回（lag29 fleet cache）：KGM_ROT_FINAL_R913 在整年重排做完後也一直是 false，從來沒存成功過＝死碼

# R2-A 附帶：KX30 溫哥華→多倫多時刻被兩層來回改（r77 定值 22:25 寫進航班表、r179 中停 75 分改回 21:00，各自計時重跑）→ 網站顯示的時刻看什麼時候看（21:30–05:10／22:25–06:05），
#   機隊整年重排讀到的航班表也不一定 → 定值改成 r179 定案的值（夏 21:00–04:10⁺¹、冬 21:30–04:25⁺¹、營運日 1·3·5·7），兩層一致就不再來回改
RW('kx30 fixed',"'KX30|YVR|YYZ':{summer:['22:25','05:35',1,[1,3,5,7],'B789'],winter:['00:05','07:00',0,[1,2,4,6],'B789']},",
   "'KX30|YVR|YYZ':{summer:['21:00','04:10',1,[1,3,4,5,7],'B789'],winter:['21:30','04:25',1,[1,3,4,5,7],'B789']},   /* 1121A P3：加週四（每週 5 班）／1101B：跟 r179 中停 75 分定案的值一致（原本兩層來回改） */\n      ")
RW('kx30 fixed thru',"'KX30|TPE|YYZ':{summer:['23:50','05:35',1,[1,3,5,7],'B789'],winter:['23:50','07:00',1,[1,3,5,7],'B789']},",
   "'KX30|TPE|YYZ':{summer:['23:50','04:10',1,[1,3,4,5,7],'B789'],winter:['23:35','04:25',1,[1,3,4,5,7],'B789']},")   # 1121A P3 加週四

# R2-D：團體（使用者：「圖一不要顯示 但是整體應該還是要比單獨訂便宜很多」「改票一律都是以整筆訂位而非單次費用 手續費與現在一樣」）
RW('grp29 mul q',"mul:0.93,","mul:0.72,")
RW('grp29 mul u',"mul:1.08,","mul:0.85,")
RW('grp29 chg txt',"改票每人 NT$","改票每筆訂位 NT$",cnt=7)
RW('grp29 chg card','"Per passenger · counter same fee":"每位旅客 · 櫃檯同價"','"Per booking · counter same fee":"每筆訂位 · 櫃檯同價"')
RW('grp29 chg fee',"    fee=changeFeeOf(s.cls);\n    if(fee<0){changeable=false;fee=0}\n    fee=fee*pax;",
   "    fee=changeFeeOf(s.cls);\n    if(fee<0){changeable=false;fee=0}\n    if(!(window.kgmIsGrpCodeR1026C&&window.kgmIsGrpCodeR1026C(s.cls)))fee=fee*pax;   /* 1101B：團體改票以整筆訂位收一次 */")

# R2-F／1102A：Residence 開放中的出價依第二志願艙與人數保留座位、不指定座位號（js/gr28.js kgmResHoldNR1102A；1101B 的每艙固定 1 席已拿掉）
RW('res29 hold1',"  Object.keys(S.seatHoldsR4||{}).forEach(function(k){var hold=S.seatHoldsR4[k];",
   "  try{if(window.kgmResHold1R1101B)window.kgmResHold1R1101B(f,date,cabin,slots,used)}catch(_){}   /* 1102A：開放中的 Residence 出價依第二志願艙與人數保留（不指定座位號） */\n  Object.keys(S.seatHoldsR4||{}).forEach(function(k){var hold=S.seatHoldsR4[k];")

# R2-E：定位管理顯示寵物（js/cs28.js）——定位管理實際的畫面是 0819J 票務中心（.j-dossier），表頭加「寵物同行」、完整行程下面加寵物表
RW('pet29 booking cell',"<div><small>'+(ZJ()?'狀態':'Status')+'</small><b>'+EJ(b.status||'confirmed')+'</b></div><div><small>'+(ZJ()?'訂購時間（訂購地當地）'",
   "<div><small>'+(ZJ()?'狀態':'Status')+'</small><b>'+EJ(b.status||'confirmed')+'</b></div>'+(window.kgmPetBookingCellR1101B?window.kgmPetBookingCellR1101B(b):'')+'<div><small>'+(ZJ()?'訂購時間（訂購地當地）'")
RW('pet29 booking detail',"'+EJ(s.acft||s.f&&s.f.acft||'—')+'</span></div></article>'}).join('')+'</div><h3>'+(ZJ()?'票價、付款與服務'",
   "'+EJ(s.acft||s.f&&s.f.acft||'—')+'</span></div></article>'}).join('')+'</div>'+(window.kgmPetBookingDetailR1101B?window.kgmPetBookingDetailR1101B(b):'')+'<h3>'+(ZJ()?'票價、付款與服務'")

# R2-C：航班預估時刻跟路線圖同一套（使用者：「圖四這種直接改延遲抵達並同步更新航班動態啊」「圖四寫預計晚快一小時 圖五寫提早到？？？」）
#   圖四「多飛約 55 分」是跟大圓直飛比（班表本來就含繞道）；EST（predict7）只算當天高空風、沒算「繞道比班表還多的時間」（kgmWarDelayR1025B.min，48 小時延遲抵達通知用的那個）。
#   → predict7 抵達加上 min；晚 15 分以上＝延誤（延遲抵達）＋原因；航班資料、航班動態、通知都讀 predict7 這一份。路線圖文字改成「比直飛多 X 分（班表已含）・預計準時／晚到 N 分」。
RW('war29 sig',"sg27=[f.dep,f.arr,ov27.status||'',ov27.dep||'',ov27.arr||'',ov27.reason||''].join('|');",
   "wm29=(function(){try{var w=window.kgmWarDelayR1025B&&window.kgmWarDelayR1025B(f,date);return w&&w.min||0}catch(_){return 0}})(),sg27=[f.dep,f.arr,ov27.status||'',ov27.dep||'',ov27.arr||'',ov27.reason||'','w29:'+wm29].join('|');   /* 1101B：繞道比班表多的時間（kgmWarDelayR1025B.min） */")
RW('war29 arr',"arr=dep+(wd27?wd27.diff:0)+Math.max(0,b.impact-2)+(H(k+'FLOW')%7)-3,",
   "arr=dep+(wd27?wd27.diff:0)+wm29+Math.max(0,b.impact-2)+(H(k+'FLOW')%7)-3,")
RW('war29 status',"p.sigR1026C=sg27;p.windR1026C=wd27;try{",
   "p.sigR1026C=sg27;p.windR1026C=wd27;p.warMinR1101B=wm29;try{if(wm29>0&&p.arrDelta>=15&&p.depDelta<15&&!/^(Diverted|Cancelled)$/.test(p.status)){p.status='Delayed';p.arrLateR1101B=1;p.reasonR1026C=(z()?'避開關閉空域繞道，預計晚到 '+p.arrDelta+' 分（準時起飛）':'Closed-airspace detour — arriving about '+p.arrDelta+' min late')}}catch(_){}try{")
RW('war29 legend',"(wd?((z()?'・多飛約 ':' · about ')+'<b>'+Math.round(wd.raw)+(z()?' 分鐘':' min')+'</b>'):'')",
   "(wd?((z()?'・比直飛多約 ':' · about ')+Math.round(wd.raw)+(z()?' 分鐘（班表已含 '+Math.min(Math.round(wd.raw),Math.round(wd.slack||0))+' 分）':' min more than direct (schedule allows '+Math.min(Math.round(wd.raw),Math.round(wd.slack||0))+')')+'・'+(wd.min>0?'<b>'+(z()?'繞道預計晚到 '+wd.min+' 分':'detour adds '+wd.min+' min')+'</b>':(z()?'繞道不影響抵達時間':'detour does not delay arrival'))+(z()?'（當天預估時刻見上方 EST）':' (see EST above for today)')):'')")

# R2-C：後台航班狀態頁（js/ad28.js kgmAdStNoteR1101B／kgmAdStExtraR1101B）：狀態下面寫預估時刻與原因、轉降寫續航、續航那天的航線多一列
RW('st29 note','<td style="padding:7px 10px"><span style="font-weight:700;color:${stColors[st]||"#888"}">&bull; ${st}</span></td>',
   '<td style="padding:7px 10px"><span style="font-weight:700;color:${stColors[st]||"#888"}">&bull; ${st}</span>${window.kgmAdStNoteR1101B?window.kgmAdStNoteR1101B(f,qdate,ov,st):""}</td>')
RW('st29 extra','&#10003; Arrived</button>\n            </div></td>\n          </tr>`;}).join("")}\n        </tbody>',
   '&#10003; Arrived</button>\n            </div></td>\n          </tr>`;}).join("")}${window.kgmAdStExtraR1101B?window.kgmAdStExtraR1101B(S.adSearchFr||"TPE",S.adSearchTo||"NRT",qdate):""}\n        </tbody>')
RW('st29 show','${srchF.length?`<div style="border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-bottom:12px">',
   '${(srchF.length||(window.kgmAdStExtraR1101B&&window.kgmAdStExtraR1101B(S.adSearchFr||"TPE",S.adSearchTo||"NRT",qdate)))?`<div style="border:1px solid var(--border);border-radius:8px;overflow:hidden;margin-bottom:12px">')

# R2-C：前台航班動態——48 小時內繞道晚到（geo26 job 寫的 S.flightOverrides，warDelayR1025B）狀態寫「延遲抵達」（原本寫「時間更改」）
RW('st29 front label',"    var m=ST20[s];if(m){m=m.slice();","    var m=ST20[s];if(s==='Time Change'&&ov&&ov.warDelayR1025B)m=['延遲抵達','Late arrival','warn'];   /* 1101B */\n    if(m){m=m.slice();")

# R2-C：48 小時延遲抵達通知（geo26 job）的新抵達時間改用 predict7 的預估抵達（繞道＋當天高空風／天候），跟航班資料 EST、後台航班狀態同一個數字（原本只加繞道分鐘 → 前台 19:35、EST 19:44 兩個數字）
RW('war29 job',"var w=window.kgmWarDelayR1025B(f,d);if(!w||w.min<15)return;",
   "var w=window.kgmWarDelayR1025B(f,d);if(!w||w.min<15)return;var pr29=null;try{pr29=window.kgmOpsPredR1026C?window.kgmOpsPredR1026C(f,d):null}catch(_){}if(pr29&&pr29.arrDelta!=null){if(pr29.arrDelta<15)return;w=Object.assign({},w,{min:pr29.arrDelta,routeMinR1101B:w.min})}   /* 1101B：晚幾分＝預測（EST）的抵達差 */")

# ══ 1102A ══
# B：航班預估（predict7）——使用者：「出發時間 EST 一定要是原本的出發時間不能提早或延後，除非人工調整；人工調整了出發時間，延後時間系統會自動調整根據該日飛行狀況，auto fill in 但人工也要可以調整」
#    ① 出發 EST＝班表出發（拿掉每班每天亂數 −4～+15 分）；② 人工改了出發（航班狀態頁 New Dep）→ 抵達＝新出發＋當天預估飛行時間（高空風、繞道、目的地天候），人工填了抵達就用人工的
RW('est30 dep',"dep=(H(k+'DEP')%13)-4+a.impact,","dep=0,   /* 1102A：出發 EST＝班表出發（只有人工改才動） */")
RW('est30 manual',"if(ov27.dep&&ov27.status==='Delayed'){p.estDep=ov27.dep;if(ov27.arr)p.estArr=ov27.arr;p.depDelta=mins(ov27.dep)+(+ov27.depDD||0)*1440-mins(f.dep)}",
   "if(ov27.dep&&ov27.status!=='Cancelled'){var md30=mins(ov27.dep)+(+ov27.depDD||0)*1440-mins(f.dep);if(md30){p.estDep=ov27.dep;p.depDelta=md30;p.arrDelta+=md30;p.estArr=clock(mins(f.arr)+p.arrDelta)}   /* 1102A：人工改出發 → 抵達跟著移（加當天飛行狀況） */\n        if(ov27.arr&&!ov27.warDelayR1025B){var ad30=mins(ov27.arr)-mins(f.arr);if(ad30>720)ad30-=1440;if(ad30<-720)ad30+=1440;p.estArr=ov27.arr;p.arrDelta=ad30}}   /* 人工填的抵達優先 */")
# 前台航班動態（fb20b info20）：起飛前 48 小時內（到落地後一天）把預估抵達發佈出去；狀態寫延遲抵達／提早抵達
RW('est30 front',"dd2=addDays(d,dOff);\n    var sk=aoff20(f,d,f.dep,f.arr),",
   "dd2=addDays(d,dOff);\n    var pe30=null;try{if(!ov.arr&&!f.partner&&!f.divertContR1101A&&window.kgmOpsPredR1026C){var h30=(utc20(d,f.dep,f.fr)-Date.now())/36e5;if(d<=addDays(todayISO(),1)&&h30>-30){   /* 1108A：只發布到隔天（使用者：今天 11/4 只能 publish 到 11/5） */   /* 1103A：48 小時→7 天（後台看得到 EST 的都發佈） */ var pp30=window.kgmOpsPredR1026C(f,d);if(pp30&&pp30.estArr){pe30=pp30;if(pp30.estDep&&!ov.dep)dep=pp30.estDep;arr=pp30.estArr}}}}catch(_){}   /* 1102A：航班資料的預估（EST）發佈到旅客航班動態（起飛前 48 小時起） */\n    var sk=aoff20(f,d,f.dep,f.arr),")
RW('est30 front st',"ty:ty,st:st20(f,d,ov,depEp),can:can};",
   "ty:ty,st:(function(s){if(pe30&&!ov.status&&s&&/^(ok|warn)$/.test(s[2])){if(pe30.arrDelta>=5)return ['預計延遲 '+pe30.arrDelta+' 分抵達','Late arrival +'+pe30.arrDelta+' min','warn'];if(pe30.arrDelta<=-5)return ['預計提早 '+(-pe30.arrDelta)+' 分抵達','Early arrival '+(-pe30.arrDelta)+' min','ok']}return s}   /* 1103A：差 5 分以上就寫（使用者：後台寫早 10 分，前台也要改） */)(st20(f,d,ov,depEp)),can:can,estR1102A:!!pe30};")
# 後台航班狀態編輯：改出發 → 抵達自動帶入（當天預估飛行時間），可以再改
RW('est30 form',"<input id=\"adNewDep\" class=\"inp\" placeholder=\"HH:MM\" value=\"${(S.flightOverrides?.[editKey]||{}).dep||\"\"}\"></div>",
   "<input id=\"adNewDep\" class=\"inp\" placeholder=\"HH:MM\" value=\"${(S.flightOverrides?.[editKey]||{}).dep||\"\"}\" oninput=\"window.kgmEstFillR1102A&&kgmEstFillR1102A()\"><small style=\"display:block;font-size:10.5px;color:var(--sub);margin-top:2px\">${LANG===\"en\"?\"Arrival fills in from today's flying conditions; you can still edit it\":\"填出發後，抵達依當天飛行狀況自動帶入，可再修改\"}</small></div>")

# L：機隊排班頁——整年重排還沒做完時，「無機可派」清單是半成品（使用者截圖：12/2 起 227 段 B78X，等系統跑完就沒了）→ 重排完成前改寫「重排中」不列清單
RW('cov30 wait',"dow.KGM_COVER_CACHE_R914,v=c&&c.v;if(!v||(!v.missing&&!v.notPlanned))return '';",
   "dow.KGM_COVER_CACHE_R914,v=c&&c.v;if(!v||(!v.missing&&!v.notPlanned))return '';\n    if(!window.KGM_FULLDONE_1006A)return '<div class=\"k72-miss1008B\" style=\"margin-top:10px;padding:12px 14px;border:1px solid #e6dcc4;border-radius:12px;background:#fffbf2;font-size:12.5px;color:#6b5320\">'+((typeof LANG==='undefined'||LANG!=='en')?'整年機隊重排中（開頁後約 1 分鐘）：現在看到的是開頁前 60 天的初排，「無機可派」要等重排做完才準，完成後自動更新。':'Full-year fleet replan in progress (about a minute after opening); the unassigned list is shown once it finishes.')+'</div>';   /* 1102A */")

# B2：航班狀態編輯面板開著（S.adEditKey）時，背景排班跑完不要整頁重畫（會把還沒存的出發／抵達欄位洗掉）；其他分頁重畫也改走 kgmSafeRenderR1026C（正在輸入就延後）
RW('est30 norender',"if(!_t||SCHEDTABS_R920F.indexOf(_t)>=0)render();",
   "if((!_t||SCHEDTABS_R920F.indexOf(_t)>=0)&&!(_t==='status'&&S.adEditKey))(window.kgmSafeRenderR1026C||render)();   /* 1102A */")

# C：後台側欄「訂位與客服」加「寵物同行」分頁（pets30；頁面在 cs28.js kgmPetDeskPageR1102A）——使用者：「圖二那裡要多寵物喔」
RW('pet30 side',"['groups23','團體訂位'],['cases0831B','案件處理中心']","['groups23','團體訂位'],['pets30','寵物同行'],['cases0831B','案件處理中心']",2)
RW('pet30 body',"else if(tab==='groups23')body=","else if(tab==='pets30')body=(typeof window.kgmPetDeskPageR1102A==='function'?window.kgmPetDeskPageR1102A():'');   /* 1102A：寵物同行 */else if(tab==='groups23')body=")
RW('pet30 perm',"bookings:'use',groups23:'use',","bookings:'use',groups23:'use',pets30:'use',")
RW('pet30 perm svc',"service:{cardverify:'use',groups23:'use',","service:{cardverify:'use',groups23:'use',pets30:'use',")
RW('pet30 role',"if(r==='service')return ['bookings','groups23','cases0831B',","if(r==='service')return ['bookings','groups23','pets30','cases0831B',")
RW('pet30 role gnd',"if(r==='ground')return ['flightdata','groundops','groundroster12','mgr12','bookings','cases0831B',","if(r==='ground')return ['flightdata','groundops','groundroster12','mgr12','bookings','pets30','cases0831B',")
RW('pet30 order',"var ORDER7=['status','flightdata','groundops','bookings','groups23',","var ORDER7=['status','flightdata','groundops','bookings','groups23','pets30',")

# E：我的行程（r60 listPage60）——使用者：「我的行程還是不好看線要統一對齊，然後只列出有查詢過的行程和自己的行程」「圖五怎麼兒童不算旅客」
#   ① 清單來源：原本「沒有 userId 的訂位全部算自己的」→ 組員 DH 訂位（877 筆）全部混進來；改成只列自己的（userId）＋登入後用訂位代號查過的（S.tripLookR1102A，存 kgm30_triplook）
#   ② 卡片改成固定欄寬的格線（勾勾／訂位代號／航線／出發／旅客／狀態），分隔線與各欄每一列對齊；旅客寫總數＋成人／兒童／嬰兒
RW('trip30 mine',"  return all.filter(function(b){return !b.userId||b.userId===S.user.id});",
   "  var lk30=((S.tripLookR1102A||{})[S.user.id])||[];return all.filter(function(b){return (b.userId===S.user.id||lk30.indexOf(b.pnr)>=0)&&!(window.kgmGrpHideR1108A&&window.kgmGrpHideR1108A(b))});   /* 1102A：只列自己的＋查詢過的（組員 DH 等沒有會員的訂位不算） */   /* 1108A：團體開票前的整團／改艙訂位不列（使用者 G1） */")
RW('trip30 S init','paxCapAdjR1026C:LS.get("kgm27_paxcap",[]),','paxCapAdjR1026C:LS.get("kgm27_paxcap",[]),crewFixR1201A:LS.get("kgm1201_crewfix",null),certLogR1207A:LS.get("kgm1207_certlog",[]),crewWishR1115A:LS.get("kgm40_crewwish",{}),petCiR1118A:LS.get("kgm118_petci",{}),eqvPoolR198:LS.get("kgm120_eqvpool",{}),weekOpsR1120A:LS.get("kgm120_weekops",{}),simDayR1120A:LS.get("kgm120_simday",{}),disrR1115A:LS.get("kgm40_disr",{}),tripLookR1102A:LS.get("kgm30_triplook",{}),crewSwapR1108A:LS.get("kgm38_cswap",{recs:{}}),cardXferR1103A:LS.get("kgm31_xfer",[]),cardPostR1103A:LS.get("kgm31_cpost",{}),badgeR1103A:LS.get("kgm31_badge",{}),invR1103A:LS.get("kgm31_inv",{}),')   # 1103A：KGM Cards 機場接送、帳單入帳紀錄（kc31.js）
RW('trip30 save','LS.set("kgm27_paxcap",S.paxCapAdjR1026C||[]);','LS.set("kgm27_paxcap",S.paxCapAdjR1026C||[]);LS.set("kgm1201_crewfix",S.crewFixR1201A||null);LS.set("kgm1207_certlog",S.certLogR1207A||[]);LS.set("kgm40_crewwish",S.crewWishR1115A||{});LS.set("kgm118_petci",S.petCiR1118A||{});LS.set("kgm120_eqvpool",S.eqvPoolR198||{});LS.set("kgm120_weekops",S.weekOpsR1120A||{});LS.set("kgm120_simday",S.simDayR1120A||{});LS.set("kgm40_disr",S.disrR1115A||{});LS.set("kgm30_triplook",S.tripLookR1102A||{});LS.set("kgm38_cswap",S.crewSwapR1108A||{recs:{}});LS.set("kgm31_xfer",S.cardXferR1103A||[]);LS.set("kgm31_cpost",S.cardPostR1103A||{});LS.set("kgm31_badge",S.badgeR1103A||{});LS.set("kgm31_inv",S.invR1103A||{});')
RW('trip30 card',"""    var pax=(b.paxList||[]).length||1;""",
   """    var pl30=b.paxList||[],pax=pl30.length||1,pc30={ADT:0,CHD:0,INF:0};pl30.forEach(function(p){var t=String(p.passengerType||'ADT').toUpperCase();pc30[pc30[t]!=null?t:'ADT']++});   /* 1102A：旅客＝成人＋兒童＋嬰兒 */
    var pxs30=[pc30.ADT?(z()?'成人 ':'Adult ')+pc30.ADT:'',pc30.CHD?(z()?'兒童 ':'Child ')+pc30.CHD:'',pc30.INF?(z()?'嬰兒 ':'Infant ')+pc30.INF:''].filter(Boolean).join(z()?'・':' · ');
    var dt30=String(firstDate(b)||''),wk30='';try{wk30=dt30?'日一二三四五六'.charAt(new Date(dt30+'T00:00:00Z').getUTCDay()):''}catch(_){}""")
RW('trip30 card body',"""      +'<span class="k60-trip-main"><b>'+E(route)+'</b>'
        +'<small>'+E(firstDate(b))+'　·　'+E(ss.map(function(s){return (s.f||s).code}).join(' / '))
        +'　·　'+pax+(z()?' 位乘客':' pax')+'</small>'
        +'<em>'+(cancelled?(z()?'已取消':'Cancelled'):E(window.kgmStaffStatusR1006A(b)||(z()?'已確認':'Confirmed')))+'　·　'+E(String(ss.length))+(z()?' 個航段':' sector(s)')+'</em></span>'""",
   """      +'<span class="k60-trip-main"><b>'+E(route)+'</b><small>'+E(ss.map(function(s){return (s.f||s).code}).join(' / '))+'　·　'+E(String(ss.length))+(z()?' 個航段':' sector(s)')+'</small></span>'
      +'<span class="k30-tc"><small>'+(z()?'出發':'Departs')+'</small><b>'+E(dt30.slice(5).replace('-','/'))+(z()&&wk30?'（'+wk30+'）':'')+'</b><i>'+E(dt30.slice(0,4))+'</i></span>'
      +'<span class="k30-tc"><small>'+(z()?'旅客':'Passengers')+'</small><b>'+pax+(z()?' 位':'')+'</b><i>'+E(pxs30)+'</i></span>'
      +'<span class="k30-tst"><em>'+(cancelled?(z()?'已取消':'Cancelled'):E(window.kgmStaffStatusR1006A(b)||(z()?'已確認':'Confirmed')))+'</em></span>'""")
# （說明文字：改在上面 1101A 的 trip28 intro 那一條，gen 的比對基準是 1027A 原檔）

# F：航班資料路線圖——使用者：「航班資料路線圖不太可能是直的吧 也不可能每天都一樣吧」
#   原本沒有繞道的航線畫大圓（地圖以航線中點為中心的正射投影，大圓剛好是一條直線），而且每天同一條。
#   改成每天依高空風選的航路（flex track）：東向順著噴射氣流、西向避開，偏離大圓的距離與方向依日期＋航線決定（同一天前後台看到同一條）；
#   經過關閉空域就縮小偏移、仍碰到就退回大圓；有繞道（A* 避戰航路）的照舊畫繞道。大圓改成虛線當參考。kgmFlexTrackR1102A(fr,to,date)＝航點與里程。
RW('map30 flex fn',"  function render(o){\n    load();",
   """  /* 1102A：每天的風選航路（flex track） */
  function flex30(A,B,d,fr,to){var D=hav(A,B);if(D<250||!d)return null;var h=2166136261,s=fr+'>'+to+'|'+d;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
    var r1=(h%997)/997,r2=((h>>>11)%991)/991,r3=((h>>>21)%983)/983,ua=unit(A),ub=unit(B),n=[ua[1]*ub[2]-ua[2]*ub[1],ua[2]*ub[0]-ua[0]*ub[2],ua[0]*ub[1]-ua[1]*ub[0]],nl=Math.sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2])||1;n=[n[0]/nl,n[1]/nl,n[2]/nl];
    var mid=gcPts(A,B,D/2)[1]||A,ml=mid[0],east=(((B[1]-A[1])%360)+540)%360-180>0,pole=ml>=0?1:-1,jet=Math.abs(ml)>38?-pole:pole,side=(east?jet:-jet);   /* 東向：往噴射氣流（中緯度 30–40 度）；西向：避開 */
    if(r3<0.18)side=-side;   /* 有些天風場不同，反過來 */
    var amp=Math.min(D<1500?90:650,D*(0.018+0.05*r1))*(r3<0.18?0.55:1),sgn=(n[2]>=0?1:-1)*side,sk=0.6+0.8*r2;
    function mk(a){var g=gcPts(A,B,30),N=g.length-1;return g.map(function(p,i){var t=i/N,off=a*Math.pow(Math.sin(Math.PI*t),sk)*sgn/6371,u=unit(p),c=Math.cos(off),sn=Math.sin(off),x=u[0]*c+n[0]*sn,y=u[1]*c+n[1]*sn,q=u[2]*c+n[2]*sn;return [deg(Math.atan2(q,Math.sqrt(x*x+y*y))),deg(Math.atan2(y,x))]})}
    for(var k=0;k<3;k++){var a=amp*[1,0.5,0.25][k],pts=mk(a),bad=false;for(var j=1;j<pts.length-1&&!bad;j++)if(cellZone(pts[j][0],pts[j][1],A,B))bad=true;
      if(!bad){var km=0;for(var j2=0;j2<pts.length-1;j2++)km+=hav(pts[j2],pts[j2+1]);return {pts:pts,km:Math.round(km),d0:Math.round(D),off:Math.round(a)}}}
    return null}
  window.kgmFlexTrackR1102A=function(fr,to,d){try{load();var A=geo(fr),B=geo(to);if(!A||!B||window.kgmWarRouteR1025B(fr,to))return null;return flex30(A,B,d,fr,to)}catch(_){return null}};
  function render(o){
    load();""")
RW('map30 flex act',"var war=window.kgmWarRouteR1025B(o.fr,o.to),direct=gcPts(A,B,30),act=war?poly([A].concat(war.wp,[B]),30):direct;",
   "var war=window.kgmWarRouteR1025B(o.fr,o.to),direct=gcPts(A,B,30),fx30=war?null:flex30(A,B,o.date,o.fr,o.to),act=war?poly([A].concat(war.wp,[B]),30):(fx30?fx30.pts:direct);   /* 1102A：沒有繞道 → 當天的風選航路 */")
RW('map30 flex dash',"    if(war){ctx.beginPath();lines(ctx,P,direct);ctx.setLineDash([7*px,6*px]);",
   "    if(war||fx30){ctx.beginPath();lines(ctx,P,direct);ctx.setLineDash([7*px,6*px]);")
RW('map30 flex key',"    var key=[f.fr,f.to,W,H,dpr,z()?'z':'e',prog!=null?Math.round(prog*40):'-',sig()].join('|');",
   "    var key=[f.fr,f.to,date||'',W,H,dpr,z()?'z':'e',prog!=null?Math.round(prog*40):'-',sig()].join('|');   /* 1102A：每天航路不同 */")
RW('map30 flex date',"var u=render({w:Math.round(W*dpr),h:Math.round(H*dpr),fr:f.fr,to:f.to,",
   "var u=render({date:date,w:Math.round(W*dpr),h:Math.round(H*dpr),fr:f.fr,to:f.to,")
RW('map30 flex legend',"    if(w){h+='<span class=\"lg gc\">'",
   "    var fx30=w?null:window.kgmFlexTrackR1102A(f.fr,f.to,date);if(fx30)h+='<span class=\"lg gc\">'+(z()?'大圓直飛（參考）':'Great circle (reference)')+'</span>';\n    if(w){h+='<span class=\"lg gc\">'")
RW('map30 flex info',"      :(z()?'航路不經過關閉空域，照大圓航線飛行':'Track does not cross closed airspace');",
   "      :(fx30?(z()?('今天依高空風選的航路（每天不同）：最遠偏離大圓約 '+fx30.off+' 公里，航路比大圓多 '+Math.max(0,fx30.km-fx30.d0)+' 公里；不經過關閉空域'):('Today\\'s wind-optimised track, up to '+fx30.off+' km off the great circle (+'+Math.max(0,fx30.km-fx30.d0)+' km)')):(z()?'航路不經過關閉空域，照大圓航線飛行':'Track does not cross closed airspace'));")

RW('map30 flex ret',"    return {legend:h,info:info,war:w,delay:wd,cap:pc}};","    return {legend:h,info:info,war:w,delay:wd,cap:pc,fx:fx30}};")
RW('map30 flex head',"(z()?'這條航線不經過關閉空域，照大圓航線飛。':'This route does not cross closed airspace.')",
   "(L.fx?(z()?'這條航線不經過關閉空域；金色線是今天依高空風選的航路（每天不同），白色虛線是大圓直飛參考。':'No closed airspace on this route; gold = today\\'s wind-optimised track, dashed = great circle.'):(z()?'這條航線不經過關閉空域，照大圓航線飛。':'This route does not cross closed airspace.'))")
RW('map30 flex dist',"<div class=\"r7-route-legend\"><div><small>DISTANCE</small><b>'+d.toLocaleString()+' km</b></div>",
   "<div class=\"r7-route-legend\"><div><small>DISTANCE</small><b>'+(function(){try{var x30=window.kgmFlexTrackR1102A&&window.kgmFlexTrackR1102A(f.fr,f.to,date);if(x30)return (d+Math.max(0,x30.km-x30.d0)).toLocaleString()}catch(_){}return d.toLocaleString()})()+' km</b></div>")   # 1102A：今天的航路長度＝原本的距離＋今天航路比大圓多的公里數（跟路線圖說明同一個數）

# K：我的團體訂位——包機／自創航班卡片的「CHR… · 自創航班 · TPE→PHX 2027-07-29 · 192 位」一行字改成對齊的資訊格（案件／類型／航段＋城市／日期＋星期／人數）；報價區塊在 cr28.js
RW('grp30 facts',"'</div><div class=\"k27cr-m\">'+E(r.id)+' · '+kindName(r.kind)+' · '+E(r.fr)+'→'+E(r.to)+' '+E(r.date)+(r.retDate?(z()?'，回程 ':' · return ')+E(r.retDate):'')+' · '+r.pax+(z()?' 位':' pax')+'</div>'",
   "'</div>'+(function(){var cy=function(a){try{return (z()?CITY_ZH:(typeof CITY_EN!=='undefined'?CITY_EN:CITY_ZH))[a]||a}catch(_){return a}},wk=function(d){try{return z()?'（'+'日一二三四五六'.charAt(new Date(d+'T00:00:00Z').getUTCDay())+'）':''}catch(_){return ''}};   /* 1102A：資訊格 */\n"
   "      return '<div class=\"k30cr-facts\"><div><small>'+(z()?'申請編號':'Request')+'</small><b class=\"mono\">'+E(r.id)+'</b></div><div><small>'+(z()?'類型':'Type')+'</small><b>'+kindName(r.kind)+'</b></div><div><small>'+(z()?'航段':'Route')+'</small><b>'+E(r.fr)+' → '+E(r.to)+'</b><i>'+E(cy(r.fr))+' → '+E(cy(r.to))+'</i></div><div><small>'+(z()?'去程日期':'Date')+'</small><b>'+E(r.date)+wk(r.date)+'</b>'+(r.retDate?'<i>'+(z()?'回程 ':'Return ')+E(r.retDate)+wk(r.retDate)+'</i>':'')+'</div><div><small>'+(z()?'旅客':'Pax')+'</small><b>'+(r.paxRet&&r.paxRet!==r.pax?r.pax+'／'+r.paxRet:r.pax)+(z()?' 位':'')+'</b>'+(r.paxRet&&r.paxRet!==r.pax?'<i>'+(z()?'去程／回程':'out / return')+'</i>':'')+'</div></div>'})()")   # 1103A：去回程人數不同

# I：員工票——使用者：「員工票如果原本艙等沒辦法上次等可以要自動發出通知改成次等然後+/-差價在薪資裡面喔」
#   原本起飛前 48 小時定案只試首選、次選，兩個都沒位就一直候補到機場。改成：都沒位就自動往下一個艙等找（商務→豪經→經濟），
#   報價依該航段原本的員工票價比例換算（跟首選／次選同一套份額），價差照原本的方式進薪資（降艙＝退回、正數），並發通知「原艙等沒有空位，已改為○○艙」。
#   人工在定位管理指定艙等（choices）時不自動降艙。
RW('stx30 down fn',"function settleStaffCabins0911(b,choices,opts){",
   "/* 1102A：首選、次選都沒位 → 自動降到下一個有位的艙等 */\n"
   "var CAB30=['First','Business','Premium','Economy'];\n"
   "function pub30(f,cab){var L=[];try{Object.keys(FARES).forEach(function(c){if((FARES[c]||{}).cabin!==cab)return;try{var q=+owPrice(f,c,1);if(isFinite(q)&&q>0)L.push(q)}catch(_){}})}catch(_){}return L.length?Math.min.apply(null,L):0}\n"
   "function stxDown1102A(b,entry,s,need,prefs){try{var low=Math.max.apply(null,prefs.map(function(c){return CAB30.indexOf(c)}));if(low<0)return null;var paid=entry.paidCabin||prefs[0];\n"
   "  for(var k=low+1;k<CAB30.length;k++){var cab=CAB30[k],inv=window.kgmCabinInventory54(s.f,s.date,cab,b.pnr);if(!inv||inv.left<need||!(inv.capacity>0))continue;\n"
   "    var code=Object.keys(FARES).find(function(x){return /^[EPBF]-/.test(x)&&FARES[x].cabin===cab});if(!code)continue;\n"
   "    var f0=pub30(s.f,paid),f1=pub30(s.f,cab),zed=String(((b.stx||b.staffTix||{}).plan)||'').toUpperCase()==='ZED',rt=zed?1:(f0>0?f1/f0:0);if(!(rt>0))continue;   /* 員工票價＝公告價 × 方案比例 → 用兩艙公告價的比例換算（ZED 不分艙等） */\n"
   "    var q=Math.round(Number(entry.cabinQuotes[paid]||0)*rt),tx=Math.round(Number((entry.cabinTaxes||{})[paid]||0)*rt);\n"
   "    entry.cabinQuotes[cab]=q;entry.cabinTaxes=entry.cabinTaxes||{};entry.cabinTaxes[cab]=tx;entry.downgradedR1102A={from:prefs[prefs.length-1],paid:paid,to:cab,at:new Date().toISOString()};\n"
   "    return {entry:entry,segment:s,cabin:cab,code:code,seats:inv.seats.slice(0,need),physical:inv.segments||null,diff:Math.round(q-Number(entry.cabinQuotes[paid]||0)+tx-Number((entry.cabinTaxes||{})[paid]||0))}}}catch(_){}return null}\n"
   "function settleStaffCabins0911(b,choices,opts){")
RW('stx30 down use',"if(!chosen){failure.push({key:entry.key,code:entry.code,date:entry.date});",
   "if(!chosen&&!requested)chosen=stxDown1102A(b,entry,s,need,prefs);   /* 1102A：自動降艙 */\n    if(!chosen){failure.push({key:entry.key,code:entry.code,date:entry.date});")
RW('stx30 down notif',"if(r.ok&&r.changed){done++;_pushBkNotif(b,'員工票艙等已確認：'+due.filter(function(x){return x.assignedCabin}).map(function(x){return x.code+' '+x.assignedCabin}).join('、')+'。艙等價差已登錄薪資。');",
   "if(r.ok&&r.changed){done++;var dn30=due.filter(function(x){return x.assignedCabin&&x.downgradedR1102A&&x.downgradedR1102A.to===x.assignedCabin});var CZ30={First:'頭等艙',Business:'商務艙',Premium:'豪華經濟艙',Economy:'經濟艙'};\n"
   "      _pushBkNotif(b,'員工票艙等已確認：'+due.filter(function(x){return x.assignedCabin}).map(function(x){return x.code+' '+x.assignedCabin}).join('、')+'。艙等價差已登錄薪資。'+(dn30.length?'（'+dn30.map(function(x){var d=-(+x.payrollAdjustment||0);return x.code+' 原艙等沒有空位，已自動改為'+(CZ30[x.assignedCabin]||x.assignedCabin)+'，價差 NT$'+Math.abs(d).toLocaleString()+(d>=0?' 退回薪資':' 由薪資扣除')}).join('；')+'）':''));   /* 1102A */\n"
   "      try{if(dn30.length&&typeof notifyStaff==='function')notifyStaff((b.stx||b.staffTix||{}).empId,'員工票自動改艙（'+b.pnr+'）：'+dn30.map(function(x){var d=-(+x.payrollAdjustment||0);return x.code+' '+x.date+' '+(CZ30[x.downgradedR1102A.paid]||x.downgradedR1102A.paid)+' 沒有空位 → '+(CZ30[x.assignedCabin]||x.assignedCabin)+'，薪資 '+(d>=0?'+':'−')+'NT$'+Math.abs(d).toLocaleString()}).join('；'))}catch(_){}")

RW('stx30 down mail',"      +(anySecond?'\\n部分旅客以「次選艙等」成行，價差已登錄薪資（多退少補）。':'')",
   "      +((due||[]).some(function(e){return e&&e.downgradedR1102A&&e.downgradedR1102A.to===e.assignedCabin})?'\\n首選與次選艙等都沒有空位，已自動改為下一個有空位的艙等，價差已登錄薪資（多退少補）。':(anySecond?'\\n部分旅客以「次選艙等」成行，價差已登錄薪資（多退少補）。':''))")   # 1102A

# 測員工票時順便查到的兩個舊問題（都在這輪有動到的功能上）：
#   ① 員工票候補結果信的「薪資調整合計」讀不存在的欄位（payrollDiff／diff），從來不顯示 → 改讀 payrollAdjustment（正數＝退回薪資）
#   ② Residence 里程出價沒有選備選方案時，未得標通知寫「（未得標處理：undefined）」
RW('stx30 mail payroll',"var diff=+e.payrollDiff||+e.diff||0;payroll+=diff;","var diff=+e.payrollDiff||+e.diff||(e.payrollAdjustment!=null?-(+e.payrollAdjustment||0):0);payroll+=diff;   /* 1102A：原本欄位不存在，合計永遠不顯示 */")
RW('res30 fbname',"function fbName(k){var a=FALLBACK_R161.filter(function(x){return x.k===k})[0];return a?(z()?a.zh:a.en):k}",
   "function fbName(k){var a=FALLBACK_R161.filter(function(x){return x.k===k})[0];return a?(z()?a.zh:a.en):(k&&k!=='none'?k:(z()?'沒有選擇備選方案':'no fallback chosen'))}   /* 1102A：原本寫 undefined */")

# H1：曼谷組員 DH 可搭聯盟航空（使用者：「曼谷組員 DH 聯盟航空」）——曼谷基地組員找不到 KGM 直飛（只剩經台北轉、或完全沒有）時，
#   改找寰宇一家夥伴營運的班次（直飛，或夥伴＋夥伴／KGM 一次轉機、轉機 ≥ 90 分），一樣是落地後 60 分鐘以上才報到、36 小時內最晚落地的那一班。
#   班表寫 KGM 共掛班號＋（營運航空 班號），例：KX9843（Cathay Pacific CX750）。實測 64 天曼谷組員 365 段 DH 全部有 KGM 直飛，這條規則只在 KGM 那班沒飛時才用到。
RW('dh30 alliance',"  var rf1004B=(typeof nextDepUTC==='number'&&isFinite(nextDepUTC))?realDhR1004B(fr,to,date,nextDepUTC):null;",
   "  var rf1004B=(typeof nextDepUTC==='number'&&isFinite(nextDepUTC))?realDhR1004B(fr,to,date,nextDepUTC):null;\n"
   "  try{if(typeof nextDepUTC==='number'&&isFinite(nextDepUTC)&&(!rf1004B||rf1004B.viaR1004B==='TPE')&&window.kgmBkkCrewR1102A&&window.kgmBkkCrewR1102A(empId)){var al30=window.kgmAllianceDhR1102A(fr,to,date,nextDepUTC);if(al30){rf1004B=al30;window.KGM_DH_ALLIANCE_N_R1102A=(window.KGM_DH_ALLIANCE_N_R1102A||0)+1}}}catch(_){}   /* 1102A：曼谷組員可搭聯盟航空 */")
RW('dh30 alliance fn',"window.kgmRealDhR1004B=realDhR1004B;",
   "window.kgmRealDhR1004B=realDhR1004B;\n"
   "/* 1102A：曼谷基地組員（kgmCrewPoolR121 的 base）＋聯盟航空（夥伴營運、oneworld）調位班次 */\n"
   "var BKK30=null;window.kgmBkkCrewR1102A=function(id){try{if(!BKK30){BKK30={};var P=window.kgmCrewPoolR121?window.kgmCrewPoolR121():null;(function w(x,dp){if(dp>3||!x)return;if(Array.isArray(x)){x.forEach(function(c){if(c&&c.empId){if(c.base==='BKK')BKK30[c.empId]=1}else w(c,dp+1)})}else if(typeof x==='object')Object.keys(x).forEach(function(k){w(x[k],dp+1)})})(P,0);setTimeout(function(){BKK30=null},600000)}return !!BKK30[id]}catch(_){return false}};\n"
   "window.kgmAllianceDhR1102A=function(fr,to,date,nextDepUTC){var best=null,WIN=36*60;function tz(ap){try{if(typeof TZ!=='undefined'&&TZ[ap]!=null)return +TZ[ap]}catch(_){}return 8}\n"
   "  var pool=[];[D(date,-1),date].forEach(function(fd){(FLIGHTS||[]).forEach(function(f){if(!f||!(f.partner||f.operator)||f.oneworld===false||!/^\\d\\d:\\d\\d$/.test(String(f.dep||''))||!/^\\d\\d:\\d\\d$/.test(String(f.arr||'')))return;var ok=false;try{ok=flyOn(f,new Date(fd+'T12:00:00'))}catch(_){}if(!ok)return;\n"
   "    var dep=Date.parse(fd+'T'+f.dep+':00Z')/60000-tz(f.fr)*60,arr=Date.parse(D(fd,+f.dd||0)+'T'+f.arr+':00Z')/60000-tz(f.to)*60;pool.push({f:f,fd:fd,dep:dep,arr:arr,p:1})})});\n"
   "  var kgm=[];[D(date,-1),date].forEach(function(fd){var fs=[];try{fs=(window.kgmFlightsOnR121?window.kgmFlightsOnR121(fd):[])||[]}catch(_){}fs.forEach(function(f){if(f&&!f.partner&&/^\\d\\d:\\d\\d$/.test(String(f.dep||''))&&/^\\d\\d:\\d\\d$/.test(String(f.arr||''))){var dep=Date.parse(fd+'T'+f.dep+':00Z')/60000-tz(f.fr)*60,arr=Date.parse(D(fd,+f.dd||0)+'T'+f.arr+':00Z')/60000-tz(f.to)*60;kgm.push({f:f,fd:fd,dep:dep,arr:arr,p:0})}})});\n"
   "  function nm(x){return x.p?((x.f.operator||'')+' '+(x.f.operatorFlight||'')).trim():''}\n"
   "  function take(c){if(c.arrUTC>nextDepUTC-60||c.arrUTC<nextDepUTC-WIN)return;if(!best||c.arrUTC>best.arrUTC)best=c}\n"
   "  pool.forEach(function(a){if(a.f.fr!==fr)return;if(a.f.to===to){take({code:a.f.code,date:a.fd,dep:a.f.dep,arr:a.f.arr,dd:+a.f.dd||0,depUTC:a.dep,arrUTC:a.arr,op:nm(a),allianceR1102A:true,legs:[{d:a.fd,fr:fr,to:to,code:a.f.code,op:nm(a)}]});return}\n"
   "    pool.concat(kgm).forEach(function(b){if(b.f.fr!==a.f.to||b.f.to!==to||b.dep<a.arr+90||b.dep>a.arr+12*60)return;var dd=Math.round((Date.parse(new Date((b.arr+tz(to)*60)*60000).toISOString().slice(0,10))-Date.parse(a.fd))/86400000);\n"
   "      take({code:a.f.code+'/'+b.f.code,date:a.fd,dep:a.f.dep,arr:b.f.arr,dd:dd,depUTC:a.dep,arrUTC:b.arr,op:[nm(a),nm(b)].filter(Boolean).join('／'),viaR1004B:a.f.to,allianceR1102A:true,legs:[{d:a.fd,fr:fr,to:a.f.to,code:a.f.code,op:nm(a)},{d:b.fd,fr:b.f.fr,to:to,code:b.f.code,op:nm(b)}]})})});\n"
   "  kgm.forEach(function(a){if(a.f.fr!==fr)return;pool.forEach(function(b){if(b.f.fr!==a.f.to||b.f.to!==to||b.dep<a.arr+90||b.dep>a.arr+12*60)return;var dd=Math.round((Date.parse(new Date((b.arr+tz(to)*60)*60000).toISOString().slice(0,10))-Date.parse(a.fd))/86400000);\n"
   "      take({code:a.f.code+'/'+b.f.code,date:a.fd,dep:a.f.dep,arr:b.f.arr,dd:dd,depUTC:a.dep,arrUTC:b.arr,op:nm(b),viaR1004B:a.f.to,allianceR1102A:true,legs:[{d:a.fd,fr:fr,to:a.f.to,code:a.f.code},{d:b.fd,fr:b.f.fr,to:to,code:b.f.code,op:nm(b)}]})})});\n"
   "  return best};")

# H2：空機調派寫進排班——換機身存檔時，選的那架要從 TPE 空機過去 → 空機段寫進換機身紀錄（ferryR1102A），applyPick 每次套用都放進那架的輪轉；組員在 ad28.js
RW('fy30 calc',"      if(el&&type&&fam(type)===fam(before))el.value='';\n      var r=o.apply(this,arguments),msg='';",
   "      if(el&&type&&fam(type)===fam(before))el.value='';\n      var fy30=null;try{if(k&&f&&tail){fy30=(availTails(type||fam(before),k.code,k.date,f.fr,f.to).filter(function(x){return x.tail===tail})[0]||{}).ferry||null;if(fy30&&!fy30.ok)fy30=null}}catch(_){}   /* 1102A：要空機調派 */\n      var FY30=fy30?{id:k.code+'|'+k.date,to:fy30.to,depAbs:fy30.depAbs,arrAbs:fy30.arrAbs,block:fy30.block,at:new Date().toISOString()}:null;\n      var r=o.apply(this,arguments),msg='';")
RW('fy30 pk',"var pk={code:k.code,date:k.date,tail:tail,legs:specsFor(k.code,k.date,f.fr,f.to,res),at:new Date().toISOString(),by:(S.adminUser||{}).empId||''};",
   "var pk={code:k.code,date:k.date,tail:tail,legs:specsFor(k.code,k.date,f.fr,f.to,res),at:new Date().toISOString(),by:(S.adminUser||{}).empId||'',ferryR1102A:FY30};")
RW('fy30 pk2',"var pk2={code:k.code,date:k.date,tail:tail,legs:specsFor(k.code,k.date,f.fr,f.to,null),at:new Date().toISOString(),by:(S.adminUser||{}).empId||''};",
   "var pk2={code:k.code,date:k.date,tail:tail,legs:specsFor(k.code,k.date,f.fr,f.to,null),at:new Date().toISOString(),by:(S.adminUser||{}).empId||'',ferryR1102A:FY30};")
RW('fy30 apply',"  function applyPick(pk){\n    var got=pk.legs.map(findLeg).filter(Boolean);if(!got.length)return 0;",
   "  function applyPick(pk){\n    try{if(pk&&pk.ferryR1102A&&window.kgmFerryRowR1102A)window.kgmFerryRowR1102A(pk.tail,pk)}catch(_){}   /* 1102A：空機調派段放進那架的輪轉 */\n    if(window.kgmRotMoveR1103A){var r31=window.kgmRotMoveR1103A(pk.legs,pk.tail,{mark:'byR1023A'});if(r31.ok)delete pk.skipR1103A;else pk.skipR1103A=r31.why;return r31.ok?(r31.n||0):0}   /* 1103A：統一規則（rot31.js）：整趟搬、UTC 比時間、接點要接得上；不過就不動 */\n    var got=pk.legs.map(findLeg).filter(Boolean);if(!got.length)return 0;")

# H4：前台第一次搜尋——sortedFlights 的快取上限 180 筆，但一次搜尋（含轉機）會查 ~1,860 個「航線＋日期」→ 查到一半就被清掉、一直重算。
#   上限改 8,000 筆（每筆是那條航線那天的幾個班次，約幾 MB；換季／改時刻照原本的鍵（customFlights、flightDateOverride、flightOverrides 數量）失效）。
RW('srch30 cache',"if(cacheJ.size>180)cacheJ.clear();","if(cacheJ.size>8000)cacheJ.clear();   /* 1102A：原本 180，一次搜尋就超過、一直清掉重算 */")

# R2（使用者：「沒改的就把它改完吧」）前台第一次搜尋：訂票頁七天價格列每一天都查「之後 3 天內出發」的轉機（findConnectionsFull(...,3)），
#   再把兩段都當成那一天報價 → 一次搜尋做 7 次大範圍轉機搜尋（TPE→LAX 約 0.8 秒），而且晚 1～3 天出發的轉機被算成當天的價格。
#   改成只查當天出發（第二段可以隔天，原本的轉機規則），第二段用它自己的日期報價。
# ══ 1103A ══
# J：機隊輪轉統一規則（rot31.js）：機隊排班頁「＋」／換機身／可選機身清單都走 kgmRotMoveR1103A；逐月排班格子依 UTC 真實先後排
RW('rot31 curtail',"function curDate69(){return S._fsDate||T()}","function curDate69(){return S._fsDate||T()}\nwindow.kgmFsTailR1103A=function(){return curTail69()};   /* 1103A：rot31 的「＋」要知道目前選的是哪一架 */")
RW('rot31 cal sort',"    var d=D(start,k),rows=(byDate[d]||[]).map(function(x){return liveRow(x,d)}).sort(function(a,b){\n      return String(a.dep).localeCompare(String(b.dep))});",
   "    var d=D(start,k),rows=(byDate[d]||[]).map(function(x){return liveRow(x,d)}).sort(function(a,b){\n      if(window.kgmRotSpanR1103A)return window.kgmRotSpanR1103A(a)[0]-window.kgmRotSpanR1103A(b)[0];   /* 1103A：依真實（UTC）先後排，不用當地時刻字串 */\n      return String(a.dep).localeCompare(String(b.dep))});")
RW('bg31 crew tick',"setInterval(tick,3000);\n})();\n\nvar MOVE121","setInterval(tick,3000);window.kgmCrewTickR1103A=tick;   /* 1103A：分頁看不見時由 rot31.js 的 Worker 每 3 秒叫一次 */\n})();\n\nvar MOVE121")
# A：自創航班申請（cf31.js）：機型選單依兩端機場／航程／人數重產；去程／回程人數分開，報價每段用那一段的人數
RW('cf31 quote',"if(r.kind==='custom'){var p=seatPrice(f,'Economy');lines.push({cab:'Economy',n:r.pax,p:p});sum=r.pax*p}",
   "if(r.kind==='custom'){var p=seatPrice(f,'Economy'),n31=(r.paxRet&&f&&f.fr===r.to&&f.to===r.fr)?r.paxRet:r.pax;lines.push({cab:'Economy',n:n31,p:p});sum=n31*p}   /* 1103A：回程用回程人數 */")
RW('cf31 admin pax',"<div class=\"k27cd-n\"><b>'+r.pax+'</b><small>'+(z()?'位':'pax')+'</small></div></div>'",
   "<div class=\"k27cd-n\"><b>'+(r.paxRet&&r.paxRet!==r.pax?r.pax+'／'+r.paxRet:r.pax)+'</b><small>'+(r.paxRet&&r.paxRet!==r.pax?(z()?'去／回 位':'out / ret'):(z()?'位':'pax'))+'</small></div></div>'")
EMB28.append('cf31.js')
EMB28.append('ui31.js')
# I：地勤報到——Residence（或模擬名單）旅客的艙等／票價要跟航班資料名單同一份（名單寫 Resident / R，報到卻當成經濟基本 2 件）
RW('ci31 call',"onchange=\"toggleOpsR7(\\''+A(k)+'\\',\\''+A(x.id)+'\\',\\'physical\\',this.checked,\\''+A(x.tier||'Bronze')+'\\')\"",
   "onchange=\"toggleOpsR7(\\''+A(k)+'\\',\\''+A(x.id)+'\\',\\'physical\\',this.checked,\\''+A(x.tier||'Bronze')+'\\',\\''+A(x.cabin||'')+'\\',\\''+A(x.fare||'')+'\\')\"")
RW('ci31 open',"S.checkin49={key:key,id:id,pnr:pnr,code:p[0],date:p[1],fr:p[2],to:p[3],step:1,bags:0,weights:'',extra:0,memberTier:memberTier||'Bronze'};render();return}",
   "S.checkin49={key:key,id:id,pnr:pnr,code:p[0],date:p[1],fr:p[2],to:p[3],step:1,bags:0,weights:'',extra:0,memberTier:memberTier||'Bronze',cabR1103A:String(arguments[5]||''),fareR1103A:String(arguments[6]||'')};render();return}   /* 1103A：帶名單上的艙等／票價 */")
RW('ci31 wiz',"var clsNow=(segNow&&segNow.cls)||(b&&b.outC)||'',famNow=family49(clsNow)||'Basic',cabNow=((FARES[clsNow]||{}).cabin)||cab||'Economy',longNow=false;",
   "var clsNow=((c.fareR1103A&&FARES[c.fareR1103A])?c.fareR1103A:'')||(segNow&&segNow.cls)||(b&&b.outC)||'',famNow=family49(clsNow)||(((FARES[clsNow]||{}).cabin==='Resident')?'':'Basic'),cabNow=((FARES[clsNow]||{}).cabin)||c.cabR1103A||cab||'Economy',longNow=false;   /* 1103A：名單上的艙等優先（Residence 得標、模擬名單） */")
RW('ci31 calc',"var cls=(s&&s.cls)||(b&&b.outC)||'',fam=family49(cls)||'Basic',cab=((FARES[cls]||{}).cabin)||'Economy',isLong=false;",
   "var cls=((c.fareR1103A&&FARES[c.fareR1103A])?c.fareR1103A:'')||(s&&s.cls)||(b&&b.outC)||'',fam=family49(cls)||'Basic',cab=((FARES[cls]||{}).cabin)||c.cabR1103A||'Economy',isLong=false;   /* 1103A：名單上的艙等優先 */",2)
RW('ci31 tier',"/silver|gold|diamond|black/i.test(tier)?1:0","(/diamond|black/i.test(tier)?2:(/silver|gold/i.test(tier)?1:0))   /* 1103A：尊爵卡 +2 件（規章 FFP 表：銀 +1、金 +1、尊爵 +2） */",3)
RW('ci31 print',"+(d.paymentSent?bagSent23(d):'')+'<button class=\"btn btn-g\" onclick=\"S.checkin49=null;render()\">'",
   "+(d.paymentSent?bagSent23(d):'')+(window.kgmCiPrintR1103A?window.kgmCiPrintR1103A(d):'')+'<button class=\"btn btn-g\" onclick=\"S.checkin49=null;render()\">'")   # 1103A：報到完成 → 列印（ci31.js）
RW('ci31 wizexp',"function checkinWizard49(){","window.kgmCiWizHtmlR1103A=function(){return checkinWizard49()};   /* 1103A：報到視窗單獨重畫（ci31.js） */\nfunction checkinWizard49(){")
EMB28.append('ci31.js')
# F：行李改運——還沒報到的旅客不知道每件多重 → 不逐件列，上方寫「未報到 N 位、預估 X 件」；已報到的用櫃檯輸入的實際重量（可以有小數）
RW('bm31 bags',"function bags(f,date,m){var out=[],kg=window.kgmBagKgR1023A||function(){return 20};\n  (m||[]).forEach(function(x){if(!x||x.dhR929)return;var n=(+x.freeBags||0)+(+x.extraBags||0);\n    for(var i=0;i<n;i++){if(window.kgmBagOutR1023A(f.code,date,f.fr,x.id,i))continue;\n      out.push({pid:x.id,i:i,kg:kg(x.id,i),",
   "function bags(f,date,m){var out=[],kg=window.kgmBagKgR1023A||function(){return 20},CK=(S.r49&&S.r49.checkins)||{},k0=f.code+'|'+date+'|'+f.fr+'|'+f.to;bags.pendN=0;bags.pend=0;bags.pendKg=0;\n  (m||[]).forEach(function(x){if(!x||x.dhR929)return;var n=(+x.freeBags||0)+(+x.extraBags||0),ci=CK[k0+'|'+x.id],ws=null;\n    if(ci&&ci.bags!==undefined&&ci.bags!==''){n=+ci.bags||0;ws=String(ci.weights||'').split(/[^0-9.]+/).map(parseFloat).filter(function(v){return isFinite(v)&&v>0})}\n    if(!ci&&!x.physical){if(n){bags.pendN++;bags.pend+=n;for(var j=0;j<n;j++)bags.pendKg+=kg(x.id,j)}return}   /* 1103A：還沒報到 → 不知道每件多重，不逐件列（使用者：「還沒報到怎麼會知道每個人行李重量」） */\n    for(var i=0;i<n;i++){if(window.kgmBagOutR1023A(f.code,date,f.fr,x.id,i))continue;\n      var h31=0;for(var q=0,s31=String(x.id)+'#'+i;q<s31.length;q++)h31=(h31*31+s31.charCodeAt(q))>>>0;\n      out.push({pid:x.id,i:i,kg:(ws&&ws[i]!=null)?Math.round(ws[i]*10)/10:Math.round((kg(x.id,i)-0.5+(h31%10)/10)*10)/10,")   # 已報到：櫃檯輸入的重量；沒輸入（模擬旅客自動報到）就到 0.1 kg
RW('bm31 head',"+'<div><small>'+(z()?'本班托運行李':'Bags on board')+'</small><b>'+L.length+'</b><span>'+N(L.reduce(function(s,b){return s+b.kg},0))+' kg</span></div>'",
   "+'<div><small>'+(z()?'已報到托運行李':'Checked bags')+'</small><b>'+L.length+'</b><span>'+N(Math.round(L.reduce(function(s,b){return s+b.kg},0)*10)/10)+' kg'+(bags.pendN?(z()?'　｜　未報到 '+bags.pendN+' 位，預估 '+bags.pend+' 件約 '+N(Math.round(bags.pendKg))+' kg（報到後才有實際重量，不能改運）':' · '+bags.pendN+' pax not checked in (~'+bags.pend+' bags)'):'')+'</span></div>'")
EMB28.append('rot31.js')

# K：員工票狀態——Payload 只能上 N 人時，各艙燈號／「給員工票的座位」不能還寫座位數（使用者：「你都說可上０人後面為啥還有」）
RW('stx31 cells',"var n=Math.max(0,+((p.after||{})[c])||0),k=lt6(n);tot[k]++;\n      return '<td class=\"k6ss-c\"><span class=\"k6ss-p '+k+'\" title=\"'+ltTxt6(k)+'\"><i></i><b>'+n+'</b><small>'+(z()?'席':'')+'</small></span></td>';",
   "var s31=Math.max(0,+((p.after||{})[c])||0),pc31=p.payload?Math.max(0,Math.floor(Math.max(0,+p.payload.after||0)/(p.payload.kg||107))):Infinity,n=Math.min(s31,pc31),k=lt6(n);tot[k]++;   /* 1103A：Payload 上限（整班共用）也要算進每艙可上人數 */\n      return '<td class=\"k6ss-c\"><span class=\"k6ss-p '+k+'\" title=\"'+ltTxt6(k)+'\"><i></i><b>'+n+'</b><small>'+(z()?'席':'')+'</small></span>'+(n<s31?'<small class=\"k31-plcap\">'+(z()?'空位 '+s31+'・Payload 限 '+pc31+' 人':s31+' seats · payload '+pc31)+'</small>':'')+(function(){var b39=Math.max(0,+((p.left||{})[c])||0);return b39>s31?'<small class=\"k39-pre\">'+(z()?'候補前 '+b39+' 席・候補上 '+(b39-s31)+' 人後':b39+' before standby')+'</small>':''})()+'</td>';")   # 1108B B12：格子是「候補上之後」剩幾席，寫清楚候補前幾席
RW('stx31 strip',"+'<span><i>'+(z()?'給員工票的座位':'Seats for staff')+'</i><b>'+plan.forStaffTotal+'</b><em>'+(z()?'扣除 ①②':'after ①②')+'</em></span>'",
   "+(function(){var pc=plan.payload?Math.max(0,Math.floor(Math.max(0,+plan.payload.left0||0)/(plan.payload.kg||107))):Infinity,v=Math.min(plan.forStaffTotal,pc);return '<span><i>'+(z()?'給員工票的座位':'Seats for staff')+'</i><b>'+v+'</b><em>'+(v<plan.forStaffTotal?(z()?'空位 '+plan.forStaffTotal+'，Payload 只夠 '+pc+' 人':plan.forStaffTotal+' seats, payload '+pc):(z()?'扣除 ①②':'after ①②'))+'</em></span>'})()")   # 1103A：同上，候補名單頁上方
RW('stx31 wl',"var pl=window.kgmPayloadR1023A(code,date,fr,to);if(!pl)return '';var kg=+window.KGM_STAFF_KG_R1023A||107,n=Math.floor(pl.left/kg);",
   "var pl=window.kgmPayloadR1023A(code,date,fr,to);if(!pl)return '';var kg=+window.KGM_STAFF_KG_R1023A||107,n=Math.max(0,Math.floor(((p&&p.payload&&isFinite(+p.payload.after))?+p.payload.after:pl.left)/kg));   /* 1103A：座位數是扣掉已候補上的員工票後的，Payload 也要扣（同一個基準） */")

RW('stx31 css',"+'.k6ss-c{text-align:center;width:13%}","+'.k31-plcap{display:block;margin-top:4px;font-size:10.5px;line-height:1.3;color:#9b2d17;font-weight:700}.k6ss-c{text-align:center;width:13%}")
# K：超賣／撞位處理（ov31.js，座位圖分頁上方）：航班資料層內部的寫入／通知函式開給它用（不另寫一套）
RW('ov31 kit',"window.kgmFdFilterR929=function(q){S.fdQR929=String(q||'');fdApply929()};",
   "window.kgmFdFilterR929=function(q){S.fdQR929=String(q||'');fdApply929()};\n  window.kgmFdKitR1103A={applyRow:applyRow929,tell:tell929,cabZh:cabZh929,seatsFlat:seatsFlat7,type:type7,fromKey:upgradeFlightFromKey7,fare:curFare929,low:lowFare929,upFare:upgradeFare7};   /* 1103A：ov31.js 超賣處理用 */")
EMB28.append('ov31.js')
# L：KGM Cards（kc31.js）——上排「KGM Cards」只給綁定 KGM Cards 的會員；帳單、哩程回饋、機場接送、權益
RW('kc31 menu','{zh:"哩程補登",en:"Retro Claim",nav:"profile"}]}\n    ]}\n  };',
   '{zh:"哩程補登",en:"Retro Claim",nav:"profile"},{zh:"信用卡綁定",en:"Saved Cards",nav:"profile",tab:"cards"},{zh:"BigDeal 競標升等",en:"BigDeal",nav:"bigdeal31"},{zh:"我的徽章",en:"My Badges",nav:"badge31"},{zh:"我的票夾",en:"My Wallet",nav:"inv31"}]}\n    ]},\n    ...((window.kgmHasCardR1103A&&window.kgmHasCardR1103A())?{cards31:{zh:"KGM Cards",en:"KGM Cards",cols:[   /* 1103A：綁定 KGM Cards 的會員才有（kc31.js） */\n      {zh:"我的卡片",en:"My Card",items:[{zh:"帳單與消費",en:"Statement",nav:"card31"},{zh:"機場接送",en:"Airport Transfer",nav:"card31x"}]},\n      {zh:"卡片權益",en:"Benefits",items:[{zh:"卡別與權益",en:"Card Benefits",nav:"card31p"}]}\n    ]}}:{})\n  };')
EMB28.append('kc31.js')
# B：會籍積分（tp31.js）——卡等只看會籍積分＋自營航班會籍積分（KGM-FFP-011 Rev. D）；會員頁面板、卡級效期、AI 回答、權益說明、規章
RW('tp31 eval',"window.kgmTierEvalR1006A=function(u){\n  var f=flownStats(u||{}),best='Bronze';",
   "window.kgmTierEvalR1006A=function(u){\n  if(window.kgmTpEvalR1103A){var e31=window.kgmTpEvalR1103A(u||{}),f31=flownStats(u||{});return {tier:e31.tier,miles:f31.miles,sectors:f31.sectors,tp:e31.tp,own:e31.own}}   /* 1103A：卡等改看會籍積分（tp31.js） */\n  var f=flownStats(u||{}),best='Bronze';")
RW('tp31 panel',"function qualPanel(){\n  var u=me()||{};","function qualPanel(){\n  if(window.kgmTpPanelR1103A)return window.kgmTpPanelR1103A(me()||{});   /* 1103A：會籍積分面板（華航式：兩個環形量表） */\n  var u=me()||{};")
RW('tp31 valid',"<small>'+(Z()?'卡級效期':'VALIDITY')+'</small><b>'+(Z()?'永久':'Lifetime')+'</b>",
   "<small>'+(Z()?'卡級效期':'VALIDITY')+'</small><b>'+(window.kgmTierValidR1103A?window.kgmTierValidR1103A(u):(Z()?'永久':'Lifetime'))+'</b>")
RW('tp31 renew',"<div><small>'+(Z()?'續卡資格計算':'RENEWAL')+'</small><b>'+(Z()?'永久':'Lifetime')+'</b></div></section>';",
   "<div><small>'+(Z()?'會籍積分（'+todayISO().slice(0,4)+'）':'TIER POINTS')+'</small><b>'+(window.kgmTpOfR1103A?window.kgmTpOfR1103A(u).tp:0).toLocaleString()+' <em>'+(Z()?'分':'pts')+'</em></b><span>'+(Z()?'自營航班 ':'On KGM ')+(window.kgmTpOfR1103A?window.kgmTpOfR1103A(u).own:0).toLocaleString()+(Z()?' 分':' pts')+'</span></div></section>';")
RW('tp31 ai1','["Bronze","0–9,999 資格哩程"','["Bronze","加入即享"')
RW('tp31 ai2','["Silver","10,000 資格哩程或 12 航段"','["Silver","會籍積分 240 分（自營 120 分）"')
RW('tp31 ai3','["Gold","20,000 資格哩程或 24 航段"','["Gold","會籍積分 480 分（自營 240 分）"')
RW('tp31 ai4','["Diamond","40,000 資格哩程或 48 航段"','["Diamond","會籍積分 960 分（自營 480 分）"')
RW('tp31 ai5',"會員等級：Bronze(免費)→Silver(10,000 資格哩程或 12 航段)→Gold(20,000 或 24 航段)→Black/Diamond(40,000 或 48 航段)。資格以每年 1/1–12/31 實際搭乘 KGM 航班計算（購買、受讓的里程不列入），只升不降。",
   "會員等級看會籍積分：Bronze(免費)→Silver(240 分，其中 KGM 自營航班 120 分)→Gold(480／240)→Black/Diamond(960／480)。每年 1/1–12/31 累計；每航段＝距離基數 10～60 分 × 艙等票價比率，KGM Cards Star G／M 簽帳也送。哩程與航段數不再作為門檻；2027 年底前只升不降（KGM-FFP-011 Rev. D）。")
RW('tp31 ai6',"Tiers: Bronze (free) → Silver (10,000 qualifying miles or 12 sectors) → Gold (20,000 or 24) → Black/Diamond (40,000 or 48). Counted per calendar year on KGM flights actually flown; purchased or transferred miles do not qualify. Never downgrades.",
   "Tiers run on tier points: Bronze (free) → Silver (240, of which 120 on KGM-operated flights) → Gold (480/240) → Black/Diamond (960/480), per calendar year. Each segment earns a distance base of 10–60 × the cabin/fare rate; KGM Cards Star G/M spend also earns. Miles and sectors no longer qualify; no downgrades until the end of 2027 (KGM-FFP-011 Rev. D).")
RW('tp31 req1','每年 1/1–12/31 搭乘 KGM 累積 10,000 資格哩程，或 12 個航段（擇一）','每年 1/1–12/31 累積會籍積分 240 分，其中 KGM 自營航班會籍積分至少 120 分',2)
RW('tp31 req2','每年 1/1–12/31 搭乘 KGM 累積 20,000 資格哩程，或 24 個航段（擇一）','每年 1/1–12/31 累積會籍積分 480 分，其中 KGM 自營航班會籍積分至少 240 分',2)
RW('tp31 req3','每年 1/1–12/31 搭乘 KGM 累積 40,000 資格哩程，或 48 個航段（擇一）','每年 1/1–12/31 累積會籍積分 960 分，其中 KGM 自營航班會籍積分至少 480 分',2)
RW('tp31 req4','資格哩程僅計本人實際搭乘 KGM 航班；購買、受讓、酬賓及員工票不列入','會籍積分依航段距離與艙等票價計算，KGM Cards Star G／M 簽帳也累積；購買、受讓的哩程與酬賓、員工票不列入',6)
RW('tp31 mt1','次年度再達成 Silver 門檻（10,000 資格哩程或 12 個航段）','次年度再達成 Silver 門檻（240 分，自營 120 分）',2)
RW('tp31 mt2','次年度再達成 Gold 門檻（20,000 資格哩程或 24 個航段）','次年度再達成 Gold 門檻（480 分，自營 240 分）',2)
RW('tp31 mt3','次年度再達成 Black 門檻（40,000 資格哩程或 48 個航段）','次年度再達成 Black 門檻（960 分，自營 480 分）',2)
EMB28.append('tp31.js')
import ffp_doc31, crd_doc31
for _i,(_a,_b) in enumerate(ffp_doc31.PAIRS):
  RW('ffp31 %d'%_i,_a.replace('"','\\"'),_b.replace('"','\\"'))
RW('ffp31 ver','"KGM-FFP-011":{"t":"KGM Explorer 會員及哩程計畫條款","en":"KGM Explorer Membership and Mileage Programme",'+ffp_doc31.VER_OLD,
   '"KGM-FFP-011":{"t":"KGM Explorer 會員及哩程計畫條款","en":"KGM Explorer Membership and Mileage Programme",'+ffp_doc31.VER_NEW)
RW('crd31 doc','window.KGM_POLICY_DOCS_R914["KGM-CRD-020"]='+json.dumps(crd_doc31.old_doc(),ensure_ascii=False)+';',
   'window.KGM_POLICY_DOCS_R914["KGM-CRD-020"]='+json.dumps(crd_doc31.doc(),ensure_ascii=False)+';')   # 1103A：CRD-020 Rev. B（crd_doc31.py，PDF 同一份）

# G：BigDeal 前台頁、徽章、驚喜包、票夾、後台競標管理整理（bd31.js）
RW('bd31 win',"var WIN={Premium:'P-A',Business:'B-K',First:'F-X',Resident:'R-R'};","var WIN={Premium:'P-A',Business:'B-K',First:'F-X',Resident:'R-R'};window.KGM_BD_WIN_R1103A=WIN;   /* 1103A：升等券升艙用同一份艙等代號（bd31.js） */")
RW('bd31 auc',"        if(S.adminTab==='auctions'){\n          var body=auctionPage920();","        if(S.adminTab==='auctions'){\n          var body=window.kgmAucPageR1103A?window.kgmAucPageR1103A(auctionPage920):auctionPage920();   /* 1103A：頂部總覽、分類切換、每組預設收起（bd31.js） */")
RW('bd31 inv',"function cabinInventory54(f,date,cabin,excludePnr){","window.kgmCabInvR1103A=function(){return cabinInventory54.apply(this,arguments)};   /* 1103A：升等券查上一艙空位（bd31.js），跟訂位庫存同一份 */\nfunction cabinInventory54(f,date,cabin,excludePnr){")
EMB28.append('bd31.js')
# H：團體航點（grp31.js）——團體模式的航點選單多一區（HKT、CXR、日本／中國 A21N 可起降機場），沒有定期航班的航線走自創航班
RW('grp31 regions',"function regions158(){\n  try{\n    if(typeof REGIONS==='function')return REGIONS();","function regions158(){var R31=regions158_0();try{if(window.kgmGrpRegionsR1103A)return window.kgmGrpRegionsR1103A(R31)}catch(_){}return R31}   /* 1103A：團體模式加團體專屬航點（grp31.js） */\nfunction regions158_0(){\n  try{\n    if(typeof REGIONS==='function')return REGIONS();")
EMB28.append('grp31.js')
# C：團體票只剩 G（ga31.js）——新方案 G（E-G／P-G／B-G），舊 Q／U 訂位照原規則；帳號申請表＋後台審核＋試用期
RW('g31 plan',"free:6,upg:true}};","free:6,upg:true},\n           G:{k:'G',zh:'團體票',en:'Group fare',mul:0.72,chg:1400,ref:2600,names:28,bal:21,free:3,upg:false}};   /* 1103A：團體只賣 G（訂金、名單、尾款同優惠方案；開票後不能改期、不退票價：ga31.js changeFeeOf／refundPolicyOf） */")
RW('g31 codes',"GC[cab]={};['Q','U'].forEach(function(k){var code=pre+'-'+k,P=PLANS[k],base=FARES[k==='Q'?bq:bu]||{};",
   "GC[cab]={};['Q','U','G'].forEach(function(k){var code=pre+'-'+k,P=PLANS[k],base=FARES[k==='U'?bu:bq]||{};   /* 1103A：加 G */")
RW('g31 soldout',"if(f&&f.groupPlanR1026C==='Q'&&r&&r.ok===false)","if(f&&/^[QG]$/.test(f.groupPlanR1026C||'')&&r&&r.ok===false)")
RW('g31 charter code',"gc=window.kgmGrpCodeR1025B(cab,r.plan==='Q'?'Q':'U')","gc=window.kgmGrpCodeR1025B(cab,r.plan==='G'?'G':(r.plan==='Q'?'Q':'U'))")
RW('g31 charter txt',"名單與尾款期限依'+(r.plan==='Q'?'團體優惠':'團體彈性')+'方案。","名單與尾款期限依'+(r.plan==='G'?'團體票 G':(r.plan==='Q'?'團體優惠':'團體彈性'))+'方案。")
RW('g31 hero',"'<ul><li><b>Q</b><span>'+(z()?'團體優惠：名單 28 天、尾款 21 天前，±3 位免手續費':'Group Saver')+'</span></li><li><b>U</b><span>'+(z()?'團體彈性：名單 14 天、尾款 7 天前，±6 位免手續費':'Group Flex')+'</span></li>",
   "'<ul><li><b>G</b><span>'+(z()?'團體票：名單 28 天、尾款 21 天前，±3 位免手續費；開票後不能改期、不退票價':'Group fare (G)')+'</span></li><li><b>'+(z()?'混艙':'Mix')+'</b><span>'+(z()?'經濟、豪經、商務可混搭，退改規則一致':'Mixed cabins, one set of rules')+'</span></li>")
RW('g31 charter plan',"var plan='<label><span>'+(z()?'團體方案（改退費、名單與尾款期限）':'Group plan')+'</span><select id=\"k27c-plan\"><option value=\"U\">'+(z()?'團體彈性 U（名單 14 天、尾款 7 天前）':'Group Flex (U)')+'</option><option value=\"Q\"'+(dv('k27c-plan')==='Q'?' selected':'')+'>'+(z()?'團體優惠 Q（名單 28 天、尾款 21 天前）':'Group Saver (Q)')+'</option></select></label>';",
   "var plan='<label><span>'+(z()?'團體票種':'Group fare')+'</span><select id=\"k27c-plan\"><option value=\"G\" selected>'+(z()?'團體票 G（名單 28 天、尾款 21 天前；開票後不能改期、不退票價）':'Group fare (G)')+'</option></select></label>';   /* 1103A：只剩 G */")
EMB28.append('ga31.js')
# 1103A：前台 AI 客服不再自己開通團體帳號（1026C 舊流程「AI 核對＝審核、直接開通一年」繞過人工審核）→ 引導到申請表；萬一舊對話還停在確認步驟，也只建立「審核中」
RW('ga31 ai start',"c.grp25={step:'type',data:{}};return (z()?'團體訂位（10–99 位）要先綁定團體帳號，我需要核對幾項基本資料：類型、名稱、統一編號、（旅行社）執照號碼、聯絡人與電話。\\n\\n':'')+ask('type',c.grp25.data)}",
   "return window.kgmGaAiMsgR1103A?window.kgmGaAiMsgR1103A():''}   /* 1103A：改由團體訂位頁申請表＋後台人工審核（ga31.js） */")
RW('ga31 ai restart',"if(c&&c.messages&&!c.grp25&&TRIG.test(t)&&!acct()&&S.user)c.grp25={step:'type',data:{}}","/* 1103A：不再開 AI 收資料流程 */")
RW('ga31 ai confirm',"var r=bind(d);c.grp25=null;","var r=bind(d);c.grp25=null;if(r&&window.kgmGaAiMsgR1103A)return window.kgmGaAiMsgR1103A();")
RW('ga31 bind pending',"var rec={status:'active',type:d.type,","var rec={status:'pending',type:d.type,")
RW('ga31 bind noapprove',"caseNo:no,boundAt:now,boundBy:'AI',from:T(),to:AD(T(),365),approvedAt:now,approvedBy:'AI'};","caseNo:no,boundAt:now,boundBy:'AI'};   /* 1103A：只建立申請，開放期間由後台人工審核後設定 */")
RW('ga31 bind case',"S.staffCasesR1007A.unshift({caseNo:no,pnr:'',type:'group_account',status:'resolved',","S.staffCasesR1007A.unshift({caseNo:no,pnr:'',type:'group_account',status:'processing',")
RW('ga31 bind progress',"{at:now,status:'resolved',label:z()?'AI 審核通過（統編檢查碼、執照、聯絡資料），開通團體帳號一年':'Verified and approved by AI (one year)',by:'AI'}",
   "{at:now,status:'processing',label:z()?'AI 客服初步核對完成，轉 KGM 團體業務人工審核（公司登記、執照、負責人與聯絡人國籍）':'Forwarded to the group desk for review',by:'AI'}")
RW('ga31 bind mail',"'您的團體帳號已由 AI 客服審核開通（'+d.company+'），開放期間 '+rec.from+' ～ '+rec.to+'；期間內可在首頁訂票卡的「團體訂位」分頁訂位。':'Your group account is active.'",
   "'已收到您的團體帳號申請（'+d.company+'），KGM 團體業務會人工審核，通常 3 個工作天內以 email 通知結果。':'We received your group account application and will email you the result.'),subject:'[KGM Airways] '+(z()?'團體帳號申請已收到 · 案件 '+no:'Group account application received · '+no")
RW('ga31 mail cat',"{ev:'group.account_bound',who:'ext',zh:'團體帳號已綁定（案件號）',en:'Group account activated',when:'AI 客服審核通過或團體業務人工新增帳號，寫明可訂團體票的開放期間'}",
   "{ev:'group.account_bound',who:'ext',zh:'團體帳號審核結果／開放期間（案件號）',en:'Group account review result',when:'團體業務人工審核核准（寫明開放期間）、開放期間更新、人工新增帳號；申請未通過（附原因）與 AI 客服受理申請也用這個事件，主旨另寫'}")
# 1103A：G 的票價卡／退改判斷文字跟規則一致（原本沿用 Q 的「NT$1,400／NT$2,600」，但 G 開票後不改不退）；行李、票價家族跟 Q 一樣（G 沿用 Q 的票價與期限）
RW('g31 chg txt',"chgZH:'NT$'+P.chg.toLocaleString(),chgEN:'NT$'+P.chg.toLocaleString(),refZH:'NT$'+P.ref.toLocaleString(),refEN:'NT$'+P.ref.toLocaleString(),",
   "chgZH:k==='G'?'開票後不可改票':'NT$'+P.chg.toLocaleString(),chgEN:k==='G'?'No changes after ticketing':'NT$'+P.chg.toLocaleString(),refZH:k==='G'?'不可退票（未使用之代收稅費可申請退還）':'NT$'+P.ref.toLocaleString(),refEN:k==='G'?'Non-refundable (unused taxes refundable on request)':'NT$'+P.ref.toLocaleString(),")
RW('g31 fam',"familyR48:k==='Q'?'Basic':'Value'","familyR48:k==='U'?'Value':'Basic'")
RW('g31 bag',"if(cab==='Economy')o.bag=k==='Q'?","if(k==='G'){try{var mv31=(FARES[bu]||{}).mile;if(mv31!=null)o.mile=Math.round(mv31/2)}catch(_){}}   /* 1103A：G 哩程累積＝同艙超值票的 50%（會籍積分同，tp31） */\n        if(cab==='Economy')o.bag=k!=='U'?")
RW('g31 ref alert',"alert(LANG===\"en\"?\"This fare is non-refundable. You can still change the flight for a fee.\":\n      \"此票種不可退票。您仍可以付費改票。\");",
   "alert(/不可改票/.test((FARES[fareCode]||{}).chgZH||'')?(LANG===\"en\"?\"This group fare (G) can be neither refunded nor changed after ticketing. To reclaim unused taxes, please open a case.\":\"團體票（G 艙）開票後不可退票、也不可改票；未使用之代收稅費請以「建立案件」申請退還。\"):(LANG===\"en\"?\"This fare is non-refundable. You can still change the flight for a fee.\":\n      \"此票種不可退票。您仍可以付費改票。\"));   /* 1103A */")
RW('ga31 hero pending',"'AI 客服已核對您的資料，KGM 團體業務核准並設定開放期間後會寄信通知您。'","'KGM 團體業務人工審核中（公司登記、旅行業執照、負責人與聯絡人國籍），通常 3 個工作天內以 email 通知結果；審核通過前不能訂團體票。'")
# ══ 1104A ══
# 團體票全部「未提供」（使用者：「把團體票全部都售完的事情解決」）：團體模式的可賣代號清單（grp25_27 vcWrap）只放 Q／U，1103A 加的 G 沒放進去 → grp28 篩成只剩 G 時一個都沒有
RW('g32 vc',"out.push(GC[cb].Q,GC[cb].U)","out.push(GC[cb].Q,GC[cb].U);if(GC[cb].G)out.push(GC[cb].G)")
# 旅行社／團體帳號在「行程管理」多一項「我的團體訂位」（使用者：圖二要多一個我的旅行團或團體訂購）；只有帳號申請過（審核中／已開通／被退回）的會員看得到
RW('g32 menu','{zh:"退票申請",en:"Refund Request",nav:"manage"}]},',
   '{zh:"退票申請",en:"Refund Request",nav:"manage"},...((function(){try{var g=S.user&&S.user.groupAccountR1025B;return !!(g&&g.status&&g.status!=="revoked")}catch(_){return false}})()?[{zh:"我的團體訂位",en:"My Group Bookings",nav:"group23"}]:[])]},   /* 1104A */')
# 團體資料頁填的名單帶進團體（grp28.js kgmGrpDraftNamesR1104A）；搜尋頁「去程起」也要看 G
RW('g32 draft names',"due:{balance:du.balance,names:du.names},names:[],history:[],","due:{balance:du.balance,names:du.names},names:(window.kgmGrpDraftNamesR1104A?window.kgmGrpDraftNamesR1104A(d,pc):[]),history:[],")
RW('g32 cc',"if(g)return [g.Q,g.U].concat(r)","if(g)return [g.Q,g.U].concat(g.G?[g.G]:[]).concat(r)")
# ══ 1108A ══
# 酬賓機票（使用者：「現在酬賓機票無法使用喔 全部都售完」）：每班每艙酬賓配額只有 v0805 表的 1/3（經濟 4～12、商務 1～2），再被載客率、未售座位、連假減半壓到 0～2 席 → 兩人以上幾乎全部「售完」。
#   酬賓配額改成原表的 2/3（×2）；載客率、未售座位比例、連假／春節減半、2/2–2/15 封鎖期照舊。AWARD_AVAIL 表本身不動（哩程升等等其他地方讀的照舊）。
RW('aw38 quota',"  var q=awardQuota(tp,cabin);","  var q=awardQuota(tp,cabin)*2;   /* 1108A：酬賓配額 ×2（原表 1/3 → 2/3） */")
# 訂票頁「航班詳情」視窗（使用者：「航班資料頁面圖一移除準點和預估時間」）：拿掉上方狀態膠囊（準點／延誤）與「預估時刻」整段；其他（航段、客艙配置…）不動
RW('fd38 chip',"    +(est?'<span class=\"r31-chip '+(est.depDelay>=15?'warn':'ok')+'\">'+E(est.status)+'</span>':'')\n","    /* 1108A：狀態膠囊（準點／延誤）拿掉 */\n")
RW('fd38 live',"  var live='';\n  if(est){\n    /* weather removed at the customer's request","  var live='';\n  if(false&&est){   /* 1108A：預估時刻整段拿掉（使用者） */\n    /* weather removed at the customer's request")
# 航班證明：實際抵達後才可下載（使用者）——原本「當天的班」不管飛到哪都可以下載（qdate<=todayISO()），舊航班動態頁與 fb20b 兩處都拿掉；取消的照舊可下載
RW('st38 cert',"var can=(ov.status==='Cancelled')||(Date.now()>=arrEp+3600000)||(d<=todayISO());","var can=(ov.status==='Cancelled')||(Date.now()>=arrEp);   /* 1108A：實際抵達後才可下載（原本當天的班都可以） */")
RW('st38 cert txt',"(Z?'抵達 1 小時後可列印航班證明':'Certificate available 1h after arrival')","(Z?'航班抵達後可下載航班證明':'Certificate available after arrival')")
RW('st38 cert old',"const _canCert=(ov.status===\"Cancelled\")||(Date.now()>=_arrEp+3600000)||(qdate<=todayISO());","const _canCert=(ov.status===\"Cancelled\")||(Date.now()>=_arrEp);   /* 1108A：實際抵達後才可下載 */")
# 登機門公布時間文字：起飛前 12 小時 → 起飛前一天 23:00
RW('st38 gate txt1',"登機門將於起飛前 12 小時公布","登機門將於起飛前一天 23:00 公布",cnt=2)
RW('st38 gate txt2',"Gate is published 12 hours before departure","Gate is published at 23:00 the day before departure",cnt=2)
RW('st38 gate txt3',"登機門於起飛前 12 小時對旅客公布","登機門於起飛前一天 23:00 對旅客公布",cnt=2)
RW('st38 gate txt4',"Gates are published to guests 12 hours before departure","Gates are published to guests at 23:00 the day before departure")
RW('st38 gate txt5',"Gates publish 12 hours before departure","Gates publish at 23:00 the day before departure")
RW('st38 gate txt6',"登機門在起飛前 12 小時才會公布","登機門在起飛前一天 23:00 才會公布")
EMB28.append('st38.js')
# 團體名單（使用者 G4／G5）：Excel 貼上格式加國籍、會員卡號＋範例；名單頁說明加範例列。存名單的草稿／國籍／生日格式在 js/grp38.js
RW('g38 paste fmt',"'每行一位：姓/名, 性別, 生日, 護照號碼':'LAST/FIRST, M/F, YYYY-MM-DD, passport'","'每行一位：姓/名, 性別, 生日, 護照號碼, 國籍, KGM 會員卡號（選填）　例：WANG/DAMING, M, 1990-05-20, A12345678, TW, KGM100000':'LAST/FIRST, M/F, YYYY-MM-DD, passport, nationality, KGM member no. (optional) — e.g. WANG/DAMING, M, 1990-05-20, A12345678, TW, KGM100000'")
RW('g38 names hint',"'姓名照護照英文拼音（姓、名分開），可以分次填、每次按「儲存名單」。期限 '","'姓名照護照英文拼音（姓、名分開）、性別、生日（YYYY-MM-DD）、護照號碼、國籍（兩碼，例 TW）；KGM 會員卡號選填。範例：WANG／DAMING／M／1990-05-20／A12345678／TW／KGM100000。可以分次填、每次按「儲存名單」；格式有錯時已輸入的內容會保留。期限 '")
EMB28.append('grp38.js')
# N12：換機型換機長（js/cx38.js）；班表格子寫「換機型改派，照常計薪」
RW('cx38 cell',"      }\n      h+='</div>';\n    });\n    h+='</div>';\n  });\n  return h+'</div>';\n}","      }\n      if(x.paidSwapR1108A&&x.paidSwapR1108A.length)h+='<i class=\"k196-dh\" style=\"color:#8a5a12\">'+(z()?'換機型改派：':'Aircraft change: ')+E(x.paidSwapR1108A.join('・'))+'</i>';   /* 1108A N12 */\n      h+='</div>';\n    });\n    h+='</div>';\n  });\n  return h+'</div>';\n}")
EMB28.append('cx38.js')
EMB28.append('pdf38.js')   # N7：航班作業報告（航線圖、高階會員基本資料、依職位版本）
# N11（使用者：「圖一是啥意思」，班表卡 DH 那一行被截成「18:45–20…」）：DH 行與 DH 訂位代號可換行不截字；代號標成「DH 員工票 PNR」（4 碼英數＝1007A 使用者指定，不改）
RW('cab38 dh pnr',"return 'DH PNR '+E(r.pnr)","return (z()?'DH 員工票 PNR ':'DH staff ticket PNR ')+E(r.pnr)")
# N11（使用者：「只有飛行員才要分機型組員不用」）：排班引擎原本客艙組員也依機型族分桶（A320／A330／A350／B777／B787／A380 各一批），改成客艙組員一桶（CABIN），只有機師依機型族；稽核的機型檢定只查機師
RW('cab38 pool',"POOL121={pilots:pilots,cabin:cabin,byType:byType};POOLSTAMP=stamp;","cabin.forEach(function(p){if(p.fam!=='CABIN'){p.famR1108A=p.fam;p.fam='CABIN'}});   /* 1108A：客艙組員不分機型（國籍／基地分配之後才併） */\n  POOL121={pilots:pilots,cabin:cabin,byType:byType};POOLSTAMP=stamp;")
RW('cab38 choose',"var baseKey=fam121(f.type)+'|'+role,list=[]","var baseKey=(role==='cabin'?'CABIN':fam121(f.type))+'|'+role,list=[]")
RW('cab38 sorted',"var remaining=sortedB22(fam121(f.type)+'|'+role);","var remaining=sortedB22((role==='cabin'?'CABIN':fam121(f.type))+'|'+role);")
RW('cab38 turn',"(function(){var _tk=fam121(f.type)+'|'+p.role+'|'+f.to;","(function(){var _tk=(p.role==='cabin'?'CABIN':fam121(f.type))+'|'+p.role+'|'+f.to;")
RW('cab38 need',"var k=fam+'|cabin|'+f.fr;nextNeed[k]=","var k='CABIN|cabin|'+f.fr;nextNeed[k]=")
RW('cab38 stby',"var p=(buckets[fam121(f.type)+'|'+role]||[]).find(","var p=(buckets[(role==='cabin'?'CABIN':fam121(f.type))+'|'+role]||[]).find(")
RW('cab38 audit',"var badRating=f.pilots.concat(f.cabin).filter(function(p){","var badRating=f.pilots.filter(function(p){   /* 1108A：機型檢定只看機師 */")
# N9：航班資料座位圖標寵物座位（🐾）、座位圖下方寵物表（js/cs28.js kgmPetSeatR1108A／kgmPetPanelR1108A）
RW('pet38 seat',"+(sel?'selected ':'')+(s.resident?'resident':'')+'\" title=\"'+E(p?p.name:s.id)+'\"","+(sel?'selected ':'')+(s.resident?'resident':'')+((p&&window.kgmPetSeatR1108A&&window.kgmPetSeatR1108A(k,p,s.id))?' pet38':'')+((p&&window.kgmKidSeatR1121A)?window.kgmKidSeatR1121A(k,p,'c'):'')+'\" title=\"'+E(p?p.name+((window.kgmPetSeatR1108A&&window.kgmPetSeatR1108A(k,p,s.id))?(z()?'・🐾 寵物同行':' · 🐾 pet'):'')+(window.kgmKidSeatR1121A?window.kgmKidSeatR1121A(k,p,'t'):''):s.id)+'\"")   # 1121A R2：兒童／嬰兒也標（ad120 kgmKidSeatR1121A）
RW('pet38 bind',"  function seatMap7(f,date,m){var k=opKey(f,date),t=type7(f,date),by={};","  function seatMap7(f,date,m){var k=opKey(f,date),t=type7(f,date),by={};try{window.kgmPetBindR1108A&&window.kgmPetBindR1108A(k,m)}catch(_){}   /* 1108A：模擬寵物申請綁到這班的模擬旅客 */")
RW('pet38 panel',"+seatMap7(f,date,m)+'</section></div>'","+seatMap7(f,date,m)+(window.kgmPetPanelR1108A?window.kgmPetPanelR1108A(f,date):'')+'</section></div>'")
# G2：尾款到期自動扣款（js/grp38.js）——文字跟著改
RW('g38 ap pay note',"(z()?'（10%）；尾款 ':'; balance ')+'<b>'+M(tot-dep,cur)+'</b>'+(z()?' 最晚 '+du.balance+' 前付清，付款連結訂位後立即寄出。':' due '+du.balance))","(z()?'（10%）；尾款 ':'; balance ')+'<b>'+M(tot-dep,cur)+'</b>'+(z()?' 於 '+du.balance+' 自動扣款（可選另一張卡，見下方）；也可以提前用付款連結付清。':' is charged automatically on '+du.balance))")
RW('g38 ap body',"'付款連結也已寄到 '+E(g.contact&&g.contact.email||'')+'；未付清前每 7 天、期限前 3 天與 1 天提醒，逾期自動取消並釋出座位（訂金不退）。'","'付款連結也已寄到 '+E(g.contact&&g.contact.email||'')+'；設定了扣款卡的，期限當天自動扣款；沒有扣款卡又未付清的，每 7 天、期限前 3 天與 1 天提醒，逾期自動取消並釋出座位（訂金不退）。'")
RW('g38 ap remind',"(z()?'團體尾款 '+M(g.balance.amount,g.curr)+' 請於 '+g.due.balance+' 前付清（還有 '+left+' 天）。':'Balance due '+g.due.balance)","(z()?'團體尾款 '+M(g.balance.amount,g.curr)+(g.autoPayR1108A?' 將於 '+g.due.balance+' 自動以 •••• '+(g.autoPayR1108A.last4||'')+' 扣款（還有 '+left+' 天）；要換卡請到「我的團體訂位」。':' 請於 '+g.due.balance+' 前付清（還有 '+left+' 天）。'):'Balance due '+g.due.balance)")
RW('g38 mt mine','return b.status==="confirmed"&&(!S.user||b.userId===S.user.id);','return b.status==="confirmed"&&(S.user&&b.userId===S.user.id)&&!(window.kgmGrpHideR1108A&&window.kgmGrpHideR1108A(b));   /* 1108A：團體開票前的整團訂位不列（G1） */   /* 0101A：沒登入不列任何訂位（原本列出這個瀏覽器裡全部訂位）；要看行程用訂位代號＋姓名查 */')
RW('g38 trip6',"    var b=findTripBooking6();\n","    var b=findTripBooking6();\n    if(b&&window.kgmGrpHideR1108A&&window.kgmGrpHideR1108A(b))b=null;   /* 1108A：團體開票前不畫行程管理（G1） */\n")
# G1a（使用者圖一：團體訂位票價寫「Economy Basic」）：G 艙的 familyR48 是 Basic（行李、選位規則沿用），顯示名稱改成「團體票 G」——票價名稱的幾個出口都改
RW('g38 fare nm',"FARE_NM=function(k){var f=FARES[k]||AWARD_FARES[k];if(f&&/^(E|P|B|F|R)-/.test(k)){var fam=f.familyR48||f.tierEN||'',","FARE_NM=function(k){var f=FARES[k]||AWARD_FARES[k];if(f&&f.groupPlanR1026C==='G')return k+' '+(LANG==='en'?'Group fare G':'團體票 G');   /* 1108A */if(f&&/^(E|P|B|F|R)-/.test(k)){var fam=f.familyR48||f.tierEN||'',")
RW('g38 brand6',"    var fam=fi.familyR48||fi.family||'';\n    var cab=fi.cabin||'Economy';\n    return cab+' '+(fam||'Standard');","    var fam=fi.familyR48||fi.family||'';\n    var cab=fi.cabin||'Economy';\n    if(fi.groupPlanR1026C==='G')return LANG==='en'?cab+' Group fare G':(({Economy:'經濟艙',Premium:'豪華經濟艙',Business:'商務艙'})[cab]||cab)+' 團體票 G';   /* 1108A */\n    return cab+' '+(fam||'Standard');")
RW('g38 lbl59',"  return z()?(d+'　'+cabZh59(f.cabin)+' '+famZh59(f.familyR48||'')) : (d+' '+(f.cabin||'')+' '+(f.familyR48||''));","  if(f.groupPlanR1026C==='G')return z()?(d+'　'+cabZh59(f.cabin)+' 團體票 G'):(d+' '+(f.cabin||'')+' Group fare G');   /* 1108A */\n  return z()?(d+'　'+cabZh59(f.cabin)+' '+famZh59(f.familyR48||'')) : (d+' '+(f.cabin||'')+' '+(f.familyR48||''));")
RW('g38 lbl60',"  return z()?(d+'　'+cab+' '+fam):(d+' '+f.cabin+' '+(f.familyR48||''));","  if(f.groupPlanR1026C==='G')return z()?(d+'　'+cab+' 團體票 G'):(d+' '+f.cabin+' Group fare G');   /* 1108A */\n  return z()?(d+'　'+cab+' '+fam):(d+' '+f.cabin+' '+(f.familyR48||''));")
RW('g38 brand',"function brand(c){var f=fareOf(c);return (f.cabin||'Economy')+' '+(f.familyR48||f.family||'Standard')}","function brand(c){var f=fareOf(c);if(f.groupPlanR1026C==='G')return LANG==='en'?(f.cabin||'Economy')+' Group fare G':(({Economy:'經濟艙',Premium:'豪華經濟艙',Business:'商務艙'})[f.cabin]||'經濟艙')+' 團體票 G';   /* 1108A */return (f.cabin||'Economy')+' '+(f.familyR48||f.family||'Standard')}")
# G1（使用者：「團體票在還沒開之前都是沒有提供PNR喔 然後要看只能去我的團體行程那裡」）：前台團體頁不寫整團 PNR；行程管理／我的行程擋在 js/grp38.js
RW('g38 pnr facts',"(z()?'開票前整團 PNR ':'Group PNR ')+E(g.pnr))","(z()?'開票後一人一個訂位代號（PNR）':'PNRs issue at ticketing'))")
RW('g38 pnr step',"'<p class=\"k25g-p\">'+(z()?planOf(g).zh+'（'+planOf(g).k+'）；PNR ':planOf(g).en+'; PNR ')+E(g.pnr)+(z()?'（開票前是整團一筆）。':'.')+'</p>'","'<p class=\"k25g-p\">'+(z()?planOf(g).zh+'（'+planOf(g).k+'）；開票前不提供訂位代號，團體的行程、座位、付款與名單都在這一頁管理；開票後每位旅客一個訂位代號。':planOf(g).en+'; PNRs are issued at ticketing.')+'</p>'")
# JFK 線改 A35K（使用者：「JFK航線改A35K飛行」）：MAP18 定案機型（tf18 釘住 FLIGHTS／季節表的 acft）；西行輪擋定值在 js/bt26.js WB38
RW('map38 jfk',"KX215:'A21N',KX216:'A21N',KX227:'A21N',KX228:'A21N'\n  };","KX215:'A21N',KX216:'A21N',KX227:'A21N',KX228:'A21N',\n    KX48:'A35K',KX47:'A35K'   /* 1108A：JFK 線 A35K（使用者） */\n  };")
# ══ 1108B ══
# B2（使用者：「回程的選法要和去程一樣」）：回程也逐艙加位，回程的艙等人數可以跟去程不同 → 付款後拆艙要能「去程一艙、回程另一艙」。
#   kgmGrpCabinR1026C(id,i,cab[,cabIn])：多一個回程艙等（不給＝跟原本一樣兩段同艙）；檢查空位、差價、拆出訂位的 inbC、自動劃位都分段算。
RW('g39 cab sig',"window.kgmGrpCabinR1026C=function(id,i,cab){","window.kgmGrpCabinR1026C=function(id,i,cab,cabIn){")
RW('g39 cab nc',"if(g.pax<=1){return}var P=planOf(g),nc=gcode(cab,P.k);if(!nc){return}","if(g.pax<=1){return}var P=planOf(g),nc=gcode(cab,P.k);if(!nc){return}\n  var ncI=cabIn?gcode(cabIn,P.k):nc;if(!ncI){return}var inbS=function(s){return !!cabIn&&/^inb/.test(s.key)},sCab=function(s){return inbS(s)?cabIn:cab},sCode=function(s){return inbS(s)?ncI:nc};   /* 1108B：回程艙等可以不同 */")
RW('g39 cab lack',"if(seatsLeft(Object.assign({},f,{date:s.date}),s.date,cab)<1)lack.push(s.code);diff+=priceOf(g,s,nc)});","if(seatsLeft(Object.assign({},f,{date:s.date}),s.date,sCab(s))<1)lack.push(s.code);diff+=priceOf(g,s,sCode(s))});")
RW('g39 cab inbC',"if(c.outC)c.outC=nc;if(c.inbC)c.inbC=nc;","if(c.outC)c.outC=nc;if(c.inbC)c.inbC=ncI;")
RW('g39 cab moved',"g.moved.push({pnr:np,name:r.last+'/'+r.first,type:chd?'CHD':'ADT',cab:cab,code:nc,","g.moved.push({pnr:np,name:r.last+'/'+r.first,type:chd?'CHD':'ADT',cab:cab,code:nc,cabInR1108B:cabIn&&cabIn!==cab?cabIn:null,codeInR1108B:cabIn&&cabIn!==cab?ncI:null,")
RW('g39 cab seat',"try{seatOne(c,cab)}catch(_){}","try{seatOne(c,cab,cabIn)}catch(_){}")
RW('g39 seatOne sig',"function seatOne(c,cab){segsOf(c).forEach(function(s){","function seatOne(c,cab,cabIn){segsOf(c).forEach(function(s){var cb=cabIn&&/^inb/.test(s.key)?cabIn:cab;")
RW('g39 seatOne sec',"var sec=sectionsOf(t).filter(function(x){return x.name===cabName(cab)})[0];if(!sec)return;var pick=null;","var sec=sectionsOf(t).filter(function(x){return x.name===cabName(cb)})[0];if(!sec)return;var pick=null;")
# B14（使用者：「圖三寫 11:33 arrive PDF report is not 11:33!」）：航班證明的表定／實際時刻改讀跟前台航班動態同一份（js/st38.js kgmCertTimesR1108B）
RW('g39 cert times','  var ov=(S.flightOverrides&&S.flightOverrides[code+"_"+date])||{};\n  var schDep=f.dep, schArr=f.arr, schArrDD=f.dd||0;\n  var actDep=ov.dep||f.dep, actArr=ov.arr||f.arr, actArrDD=(ov.arrDD!==undefined?ov.arrDD:(f.dd||0));',
   '  var ct39=window.kgmCertTimesR1108B?window.kgmCertTimesR1108B(f,code,date):null;   /* 1108B：跟前台航班動態同一份時刻 */\n  var ov=ct39?ct39.ov:((S.flightOverrides&&S.flightOverrides[code+"_"+date])||{});\n  var schDep=ct39?ct39.schDep:f.dep, schArr=ct39?ct39.schArr:f.arr, schArrDD=ct39?ct39.schArrDD:(f.dd||0);\n  var actDep=ct39?ct39.actDep:(ov.dep||f.dep), actArr=ct39?ct39.actArr:(ov.arr||f.arr), actArrDD=ct39?ct39.actArrDD:(ov.arrDD!==undefined?ov.arrDD:(f.dd||0));')
# B12（使用者：「員工票狀態有矛盾欸 都說沒位置了為啥還有人可以候補上」）：列上的席數／「還能上 N 人」是候補上之後剩的，候補名單視窗寫的是候補前 → 兩邊都寫清楚前後
RW('g39 stx css',".k6ss-c{text-align:center;width:13%}",".k39-pre{display:block;margin-top:4px;font-size:10.5px;line-height:1.3;color:#6f675c;font-weight:700}.k6ss-c{text-align:center;width:13%}")
RW('g39 sp seats',"var seats=['First','Business','Premium','Economy'].filter(function(c){return pl.cap[c]}).map(function(c){return '<span><i>'+CZ[c]+'</i><b>'+(pl.left[c]||0)+'</b></span>'}).join('');",
   "var seats=['First','Business','Premium','Economy'].filter(function(c){return pl.cap[c]}).map(function(c){var a39=Math.max(0,+((pl.after||{})[c])||0),b39=pl.left[c]||0;return '<span><i>'+CZ[c]+'</i><b>'+b39+'</b>'+(a39!==b39?'<em style=\"font-style:normal;font-size:11px;color:#8a8175\">→ 候補後 '+a39+'</em>':'')+'</span>'}).join('');   /* 1108B：候補前 → 候補後 */")
RW('g39 sp seats lbl',"+'<div class=\"k10sp-seats\"><span><i>目前剩餘座位</i></span>'+seats+","+'<div class=\"k10sp-seats\"><span><i>目前剩餘座位（候補前）</i></span>'+seats+")
RW('g39 wl seats',":(z()?'座位決定：還能上 '+seats+' 人':'Seat-limited: '+seats)",
   ":(function(){var u39=0;try{Object.keys((p&&p.left)||{}).forEach(function(c){u39+=Math.max(0,(+p.left[c]||0)-(+((p.after||{})[c])||0))})}catch(_){}return z()?(u39?'座位決定：候補 '+u39+' 人預計可上，之後還能上 '+seats+' 人':'座位決定：還能上 '+seats+' 人'):'Seat-limited: '+seats})()")   # 1108B
RW('srch31 inv idx',"var allBookings=S.bookings||[],real=[],known={},fareCounts={},sim=[];\n  allBookings.forEach(function(b){known[b.pnr]=true;",
   "var allBookings=S.bookings||[],real=[],known={},fareCounts={},sim=[];\n  try{var ix31=window.kgmInvIdxR1102A?window.kgmInvIdxR1102A(allBookings):null;if(ix31){known=ix31.known;allBookings=ix31.by[f.code+'|'+f.fr+'|'+f.to+'|'+date]||[]}}catch(_){allBookings=S.bookings||[];known={}}   /* 1102A R2：只看這一班這一天的訂位（同一批建一次索引，gr28 kgmInvIdxR1102A） */\n  allBookings.forEach(function(b){known[b.pnr]=true;")
RW('srch31 strip',"const _cc=findConnectionsFull(fr,to,d,3)||[];","const _cc=findConnectionsFull(fr,to,d,0)||[];   /* 1102A：只查當天出發的轉機（原本 3 天內，又當成當天報價） */")
RW('srch31 strip date',"const g1={...cn.f1,date:d},g2={...cn.f2,date:d};","const g1={...cn.f1,date:d},g2={...cn.f2,date:cn.f2.date||d};   /* 1102A：第二段用自己的日期 */")

# R2-G：IRR-013 Rev. B 增訂第 8 條之一（irr_doc29.py；網站內嵌的條文是 JSON 字串，引號要跳脫）
import irr_doc29
RW('irr29 art',irr_doc29.ANCHOR,irr_doc29.ANCHOR+irr_doc29.ART.replace('"','\\"'))
RW('irr29 ver','"KGM-IRR-013":{"t":"航班異常處理及旅客權益辦法","en":"Irregular Operations and Passenger Rights","ver":"2026.09（Rev. A）","eff":"2026-09-14","owner":"聯合管制中心\u3000會同旅客服務處","arts":16,',
   '"KGM-IRR-013":{"t":"航班異常處理及旅客權益辦法","en":"Irregular Operations and Passenger Rights","ver":"2026.11（Rev. B）","eff":"2026-11-08","owner":"聯合管制中心\u3000會同旅客服務處","arts":17,')

# ══ 1112A ══
# C6（使用者：「航班資料PDF report一樣只有餐點啊之前叫你加入你沒加入啊」）：r81 會把航班資料頁每個「PDF」按鈕的 onclick 換成它自己的舊報表（只有餐點），
#   1108A／1108B 的航班作業報告（CEO 完整版／機師版／客艙版）從按鈕根本到不了 → 按鈕改成開真正的報告；能不能按跟報告本身的職位規則一樣（CEO／機師／客艙／地勤／客服）。
RW('r81 pdf to ops report R1112A',"window.kgmOpsPdfR81=function(){\n  if(!canPdf81()){","window.kgmOpsPdfR81=function(){\n  /* 1112A：一律開航班作業報告（依職位分版本），不再用這裡只有餐點的舊報表 */\n  if(typeof window.kgmOpsReportR1018A==='function')return window.kgmOpsReportR1018A();\n  if(!canPdf81()){")
RW('r81 pdf roles R1112A',"function canPdf81(){var r=role81();return r==='pilot'||r==='ceo'}","function canPdf81(){var r=role81();try{if((S.adminUser||{}).empId==='MASTER')return true}catch(_){}return /^(pilot|ceo|cabin|ground|service)$/.test(String(r||''))}   /* 1112A：跟航班作業報告的職位版本一致 */")
RW('r81 pdf title R1112A',"(z()?'飛行資料 PDF 只開放飛行員與 CEO。':'Pilots and the CEO only.');","(z()?'航班作業報告只開放 CEO、機師、客艙組員／地勤／客服匯出。':'CEO, pilots and cabin / ground / service staff only.');")

# C3（使用者：「所以不用圖五喔」）：我的團體訂位名單頁，拆到其他艙等的旅客接在同一張名單表（grp28 kgmGrpMovedRowsR1112A），不再另外一張表
RW('grp names moved rows R1112A',"<tbody>'+rows+'</tbody></table></div>'+mv","<tbody>'+rows+(window.kgmGrpMovedRowsR1112A?window.kgmGrpMovedRowsR1112A(g):'')+'</tbody></table></div>'+(window.kgmGrpMovedRowsR1112A?'':mv)")
# 1112A C7：0819I 把搜尋整個換成 originalSearchI，0913A「不開放販售」（noSaleR913）只寫在被取代的舊函式裡 → 包機空機段、不開放販售的臨時航班一直搜得到、訂得到
RW('search nosale R1112A',"    if(f.published===false)return false;\n    var ov=((S.flightOverrides||{})[f.code+'_'+date])||{};if(ov.status==='Cancelled')return false;","    if(f.published===false)return false;\n    if(f.noSaleR913)return false;   /* 1112A：不開放販售（包機空機段、只排班不賣票的臨時航班）搜尋與訂位都看不到 */\n    var ov=((S.flightOverrides||{})[f.code+'_'+date])||{};if(ov.status==='Cancelled')return false;")
# 1112A C12：赫爾辛基回程（原始碼舊號 KX97＝網站 KX100）01:50 起飛，營運日要是「去程落地的隔天」（一二四六），r77 定值表原本寫成跟去程同一組（一三五日）→ 飛機在赫爾辛基等 27 小時；bt26 也寫同一份定值（季節表、訂位搬移）
RW('r77 hel days R1112A',"'KX97|HEL|TPE':{summer:['01:15','15:20',0,[1,3,5,7],'B779'],winter:['01:50','16:40',0,[1,3,5,7],'B779']},","'KX97|HEL|TPE':{summer:['01:15','15:20',0,[1,2,4,6],'B779'],winter:['01:50','16:40',0,[1,2,4,6],'B779']},   /* 1112A：一二四六（去程週一 22:50 落地、週二 01:50 飛回） */")
# 1112A C14（使用者：「為啥圖二機師排班這麼空」）：班表「休假」把外站過夜（沒有航段、人在外站）也算進去 → 實測台北機師 60 天平均飛行 26 天、「休假」34 天裡 18.8 天其實在外站。改：逐日推算人在哪一站，外站沒航段的日子另計「外站過夜」、格子寫「外站 IST」
RW('r196 away count R1112A',"  var fly=0,off=0,sb=0,blk=0,turn=0,two=0,dhd=0;","  var fly=0,off=0,sb=0,blk=0,turn=0,two=0,dhd=0,aw40=0,AW40={};\n  (function(){var SC={TPE:'TPE',TSA:'TPE',NRT:'TYO',HND:'TYO',KIX:'OSA',UKB:'OSA',ICN:'SEL',GMP:'SEL',PVG:'SHA',SHA:'SHA',LAX:'LAX',ONT:'LAX',HKG:'HKG',MFM:'HKG',BKK:'BKK',DMK:'BKK'},cty=function(a){return SC[a]||a},base=(who&&who.base)||'TPE',loc=null,lead=[];   /* 1112A：逐日推算人在哪一站（外站過夜不是休假） */\n    ros.forEach(function(x){var L=(x.legs||[]).concat(x.dh||[]).filter(Boolean).slice().sort(function(a,b){return (+a.depUTC||0)-(+b.depUTC||0)});\n      if(L.length){if(loc===null){var st=L[0].fr;lead.forEach(function(d){if(cty(st)!==cty(base))AW40[d]=st})}loc=L[L.length-1].to;return}\n      if(x.standby)return;if(loc===null){lead.push(x.date);return}if(cty(loc)!==cty(base))AW40[x.date]=loc})})();")
RW('r196 away kpi R1112A',"    else if(x.standby)sb++;else off++;\n  });","    else if(x.standby)sb++;else if(AW40[x.date])aw40++;else off++;\n  });")
RW('r196 away kpi2 R1112A',"      +'<div><small>'+(z()?'休假':'OFF')+'</small><b>'+off+'</b></div>'","      +'<div><small>'+(z()?'休假（在基地）':'OFF')+'</small><b>'+off+'</b></div>'\n      +'<div><small>'+(z()?'外站過夜':'LAYOVER')+'</small><b>'+aw40+'</b></div>'")
RW('r196 away cell R1112A',"        h+=lv25?('<span class=\"rest\" style=\"color:#8a5a12;background:#fff3dc;border-radius:6px;padding:1px 6px\">'+(lv25==='leave'?(z()?'請假':'LEAVE'):(z()?'停派':'REMOVED'))+'</span>'):('<span class=\"rest\">'+(z()?'休':'OFF')+'</span>');","        h+=lv25?('<span class=\"rest\" style=\"color:#8a5a12;background:#fff3dc;border-radius:6px;padding:1px 6px\">'+(lv25==='leave'?(z()?'請假':'LEAVE'):(z()?'停派':'REMOVED'))+'</span>'):(AW40[x.date]?('<span class=\"rest\" style=\"color:#1f5d8a;background:#e8f1f8;border-radius:6px;padding:1px 6px\">'+(z()?'外站 ':'LAYOVER ')+E(AW40[x.date])+'</span>'):('<span class=\"rest\">'+(z()?'休':'OFF')+'</span>'));")

# ══ 1112B ══
# C14（使用者：「曼谷的長程航班最好都給曼谷的組員為主」）：曼谷長程段＝一端是 BKK、另一端不是台北（第五航權 BKK–LHR／IST／MUC…）。
#  原本台北組員飛 TPE→BKK 後在曼谷等 3～14 天才接 BKK→X（60 天 469 次、中位數 79 小時、最長 332 小時）。
#  改：曼谷長程段只派曼谷基地（泰籍）組員、不受 1022A「泰籍最多一半」限制；台北—曼谷段照舊一半一半；虛擬泰籍組員比例＝曼谷航段占比（原本一半）
RW('nat22 lh share R1112B',"var c=o[fm]||(o[fm]={n:0,b:0});c.n++;if(fr==='BKK'||to==='BKK')c.b++})});","var c=o[fm]||(o[fm]={n:0,b:0});c.n++;if(fr==='BKK'||to==='BKK')c.b++;if((fr==='BKK'||to==='BKK')&&!/^(TPE|TSA)$/.test(fr==='BKK'?to:fr)){try{if(distOf(fr,to)>=2500)c.l=(c.l||0)+1}catch(_){}}})});   /* 1112B：曼谷長程段 */")
RW('nat22 lh share2 R1112B',"var r={};Object.keys(o).forEach(function(k){r[k]=o[k].n?o[k].b/o[k].n:0});return r;","var r={},lh={};Object.keys(o).forEach(function(k){r[k]=o[k].n?o[k].b/o[k].n:0;lh[k]=o[k].n?(o[k].l||0)/o[k].n:0});window.KGM_LH22_R1112B=lh;return r;")
RW('r121 bkk home tpe R1112B',"lr22-((p.nat22==='TH'&&!p.virtualR121&&!aw22)?1e9:0)","lr22-((p.nat22==='TH'&&!p.virtualR121&&!aw22)?((f.to==='TPE'||f.to==='TSA')?-9e14:1e9):0)")   # 1112B：曼谷→台北的班，先給困在曼谷的台北組員，在家（曼谷）的泰籍組員排後面
RW('r121 bkk lh elig R1112B',"if(p.nat22==='TH'&&f.fr!=='BKK'&&f.to!=='BKK'&&!thExt23(p,st,f,date))return false;","if(p.nat22==='TH'&&f.fr!=='BKK'&&f.to!=='BKK'&&!thExt23(p,st,f,date))return false;if(p.nat22!=='TH'&&window.kgmBkkLhR1112B&&window.kgmBkkLhR1112B(f))return false;   /* 1112B：曼谷長程段只派曼谷基地組員 */")
RW('r121 bkk lh cap R1112B',"cap22=n22?Math.floor((n22[role]||0)/2):n","cap22=n22?((window.kgmBkkLhR1112B&&window.kgmBkkLhR1112B(f))?n:Math.floor((n22[role]||0)/2)):n")
RW('r121 bkk lh thl R1112B',"var thL22=function(L){var nn=used.__n22;if(!nn)return n;","var thL22=function(L){var nn=used.__n22;if(!nn||(window.kgmBkkLhR1112B&&window.kgmBkkLhR1112B(f)))return n;")
# C15（使用者：「後台非常卡頓」）：開頁機隊收尾 heal12 原本三個補救（拆機／補位／接縫）連在同一個工作裡（實測一次 7.6 秒）→ 拆成三段，中間讓出畫面、使用者正在操作就延後
# 1112B（bd40 抓到）：BigDeal 升等的旅客本來就在飛機上，只多出行李額度；1025B k25 把「計畫貨載」先塞滿剩餘載重（left＝扣掉貨之後）→ 長程班幾乎都剩 0，全網一半的 BigDeal 出價者全部 Out of Bid。升等旅客的行李優先於計畫貨載（貨先卸）；員工票候補照舊用扣掉貨載的 left
RW('k23 bd payload cargo R1112B',"var pl=window.kgmPayloadR1023A(code,date,fr,to),left=pl&&isFinite(pl.left)?pl.left:Infinity,used=0;","var pl=window.kgmPayloadR1023A(code,date,fr,to),left=pl&&isFinite(pl.left)?pl.left+(+pl.cargoKg||0):Infinity,used=0;   /* 1112B：升等旅客的行李優先於計畫貨載 */")
# 1112B C16：客艙組員依「本艙」挑人（cx38 kgmCabHomeR1112B／kgmCabCqR1112B）；在外站、當天來回、被指定的照舊優先；本艙不缺人的先放一邊，不夠再補
RW('r121 cab home cq R1112B',"cabN=f.positioning?0:cabinFor929(f),used={},","cabN=f.positioning?0:cabinFor929(f),used={},_cq40=(cabN>0&&window.kgmCabCqR1112B)?(used.__cq40=window.kgmCabCqR1112B(f,cabN)):null,")
RW('r121 cab home pick R1112B',"for(q22=0;q22<list.length&&pick22.length<n;q22++){var c22=list[q22];if(c22.nat22==='TH'&&th22[role]>=cap22){skip22.push(c22);continue}if(c22.nat22==='TH')th22[role]++;pick22.push(c22)}\n    for(q22=0;q22<skip22.length&&pick22.length<n;q22++){th22[role]++;pick22.push(skip22[q22])}",
 "var cq40=(role==='cabin'&&used.__cq40&&window.kgmCabHomeR1112B)?used.__cq40:null,sk40=[],cnt40=function(p){if(!cq40)return;var h=window.kgmCabHomeR1112B(p);cq40.g[h]=(cq40.g[h]||0)+1};   /* 1112B C16 */\n    for(q22=0;q22<list.length&&pick22.length<n;q22++){var c22=list[q22];if(c22.nat22==='TH'&&th22[role]>=cap22){skip22.push(c22);continue}if(cq40){var k40=_sk921.get(c22),d40=DUTY121[c22.empId],h40=window.kgmCabHomeR1112B(c22),aw40=!!(d40&&!d40.initial&&!sameCity928(d40.at,d40.home||c22.base||'TPE'));if(!(_pin929[c22.empId]||(k40&&k40.a===0))&&!((cq40.q[h40]||0)>(cq40.g[h40]||0))){sk40.push(c22);continue}}cnt40(c22);if(c22.nat22==='TH')th22[role]++;pick22.push(c22)}\n    if(sk40.length>1){var R40={'頭等艙':4,'商務艙':3,'豪華經濟艙':2,'經濟艙':1},hi40=0;Object.keys(cq40.q).forEach(function(nm){if((cq40.q[nm]||0)>(cq40.g[nm]||0))hi40=Math.max(hi40,R40[nm]||0)});if(hi40>1){var ix40=new Map();sk40.forEach(function(p,i){ix40.set(p,i)});sk40.sort(function(a,b){return (R40[window.kgmCabHomeR1112B(b)]||1)-(R40[window.kgmCabHomeR1112B(a)]||1)||ix40.get(a)-ix40.get(b)})}}   /* 1112B C16：還缺高艙的人 → 先補本艙最接近的（較資深），不要讓最資淺的去坐頭等 */\n    for(q22=0;q22<sk40.length&&pick22.length<n;q22++){var s40=sk40[q22];if(s40.nat22==='TH'&&th22[role]>=cap22){skip22.push(s40);continue}cnt40(s40);if(s40.nat22==='TH')th22[role]++;pick22.push(s40)}\n    for(q22=0;q22<skip22.length&&pick22.length<n;q22++){th22[role]++;cnt40(skip22[q22]);pick22.push(skip22[q22])}")
# 1112B C16：每班分艙先放本艙、本艙滿了的人再依年資補其他艙（艙別名額跟引擎挑人用同一份 kgmCabQuotaR1112B）
RW('r196 cab home pos R1112B',"var k=0;\n    cabs.forEach(function(c){for(var j=0;j<c.n&&k<bySen.length;j++,k++)bySen[k].cabinZH=c.nm});\n    while(k<bySen.length)bySen[k++].cabinZH=cabs[cabs.length-1].nm;",
 "var k=0,q40=window.kgmCabHomeR1112B&&window.kgmCabQuotaR1112B&&window.kgmCabQuotaR1112B(f,n);\n    if(q40&&q40.length){var left40={},rest40=[];q40.forEach(function(c){left40[c.nm]=(left40[c.nm]||0)+c.n});   /* 1112B C16：先放本艙 */\n      bySen.forEach(function(p){var h=window.kgmCabHomeR1112B(p);if(left40[h]>0){p.cabinZH=h;left40[h]--}else rest40.push(p)});\n      var R40={'頭等艙':4,'商務艙':3,'豪華經濟艙':2,'經濟艙':1};rest40.sort(function(a,b){return (R40[window.kgmCabHomeR1112B(b)]||1)-(R40[window.kgmCabHomeR1112B(a)]||1)||(+b.seniority||0)-(+a.seniority||0)||String(a.empId).localeCompare(String(b.empId))});   /* 本艙滿了的人：本艙越高的先補高艙 */\n      q40.forEach(function(c){while(left40[c.nm]>0&&rest40.length){rest40.shift().cabinZH=c.nm;left40[c.nm]--}});\n      rest40.forEach(function(p){p.cabinZH=q40[q40.length-1].nm});k=bySen.length}\n    cabs.forEach(function(c){for(var j=0;j<c.n&&k<bySen.length;j++,k++)bySen[k].cabinZH=c.nm});\n    while(k<bySen.length)bySen[k++].cabinZH=cabs[cabs.length-1].nm;")
RW('heal12 split R1112B',"""  try{var sp=window.kgmLiveSplitR929();h.split0=sp.n;if(sp.n&&window.kgmFixSplitR929){window.kgmFixSplitR929();h.split1=window.kgmLiveSplitR929().n}}catch(_){}
  try{var cv=window.kgmLiveCoverR135();h.miss0=cv.missing;if(cv.missing>0&&cv.missing<=300&&window.kgmCoverGapsR135){window.kgmCoverGapsR135(true);h.miss1=window.kgmLiveCoverR135().missing}}catch(_){}
  try{var sm=window.kgmRotSeamR922();h.seam0=sm.n;if(sm.n&&window.kgmFixRotSeamR922){window.kgmFixRotSeamR922();h.seam1=window.kgmRotSeamR922().n}}catch(_){}
  window.KGM_HEAL_R1012A=h;window.KGM_ROT_SETTLED_R1012A=Date.now();window.__heal12=0;""","""  var st40=[function(){try{var sp=window.kgmLiveSplitR929();h.split0=sp.n;if(sp.n&&window.kgmFixSplitR929){window.kgmFixSplitR929();h.split1=window.kgmLiveSplitR929().n}}catch(_){}},
    function(){try{var cv=window.kgmLiveCoverR135();h.miss0=cv.missing;if(cv.missing>0&&cv.missing<=300&&window.kgmCoverGapsR135){window.kgmCoverGapsR135(true);h.miss1=window.kgmLiveCoverR135().missing}}catch(_){}},
    function(){try{var sm=window.kgmRotSeamR922();h.seam0=sm.n;if(sm.n&&window.kgmFixRotSeamR922){window.kgmFixRotSeamR922();h.seam1=window.kgmRotSeamR922().n}}catch(_){}}],i40=0;   /* 1112B：三段分開跑，中間讓出畫面；使用者 2 秒內有操作就晚一點 */
  (function nx40(){var q=Date.now()-(window.KGM_LAST_INPUT_R1025B||0);if(q<2000){setTimeout(nx40,2000-q+50);return}st40[i40++]();if(i40<st40.length){setTimeout(nx40,60);return}fin40()})();
  function fin40(){
  window.KGM_HEAL_R1012A=h;window.KGM_ROT_SETTLED_R1012A=Date.now();window.__heal12=0;""")
RW('heal12 split2 R1112B',"""  try{if(S.view==='admin'&&/fleetsched/.test(String(S.adminTab||'')))render()}catch(_){}}""","""  try{if(S.view==='admin'&&/fleetsched/.test(String(S.adminTab||'')))render()}catch(_){}}}""")
# ══ 1115A ══
# 1115A D6（使用者：「怎麼都是里程」）：Residence 模擬出價「四班留一班只有里程」用 seed%4 決定，但 H9 用浮點乘法（h*16777619 超過 2^53）→ 低位元幾乎都是 0 → 約 7 成的班沒有現金出價。改用高位元
RW('res mock cash gate R1115A',"if(!has9(S.residenceBidsR83,code,date,f.fr,f.to)&&seed%4!==0){","if(!has9(S.residenceBidsR83,code,date,f.fr,f.to)){   /* 1118A G6（使用者：「怎麼可能都是里程 一定有現金啊或是混合」）：每一班都有現金出價（1115A 以前四班留一班只有里程）；已經只有里程出價的班，下一次補資料時補上現金 */")

# 1115A D3：後台可以「提議改用機型」（cf31 kgmCharterProposeHtmlR1115A）→ 排機、報價、核准都照提議的機型
RW('cr27 plan propose R1115A',"P=Object.assign(P,{kind:'temp',date:leg.date,type:r.type||'',time:pref,round:true,sale:false,at:Date.now()});","P=Object.assign(P,{kind:'temp',date:leg.date,type:(r.typeProposeR1115A||r.type)||'',time:pref,round:true,sale:false,at:Date.now()});")
RW('cr27 plan key R1115A',"var key=r.id+'|'+(r.type||'')+'|'+((S.customFlights||[]).length)","var key=r.id+'|'+(r.type||'')+'|'+(r.typeProposeR1115A||'')+'|'+((S.customFlights||[]).length)")
RW('cr27 head propose R1115A',"(r.type?' · '+(z()?'希望機型 ':'Type ')+E(r.type):'')","(r.type?' · '+(z()?'希望機型 ':'Type ')+E(r.type):'')+(r.typeProposeR1115A&&r.typeProposeR1115A!==r.type?' → '+(z()?'提議 ':'proposed ')+'<b>'+E(r.typeProposeR1115A)+'</b>':'')+(window.kgmCharterProposeHtmlR1115A?window.kgmCharterProposeHtmlR1115A(r):'')")

# 1115A D7：組員許願航點（cx38 kgmCrewWish*R1115A）——引擎排序在月工時之前多一個鍵；班表頁加許願面板；組員引擎輸入指紋含許願
RW('r121 wish sort R1115A',"||(ka.n||1)-(kb.n||1)||monthLoads[a.empId]-monthLoads[b.empId]","||(ka.n||1)-(kb.n||1)||((ka.w==null?1:ka.w)-(kb.w==null?1:kb.w))||monthLoads[a.empId]-monthLoads[b.empId]")
RW('r121 wish key R1115A',"n:natPref22(p,f)})});","n:natPref22(p,f),w:(window.kgmCrewWishScoreR1115A?window.kgmCrewWishScoreR1115A(p,f,date):1)})});   /* 1115A D5：許願分數每位候選算一次（原本在排序比較函式裡每次比較都算） */")
RW('r196 wish panel R1115A',"+'<small>'+(z()?'一日兩趟（違規）':'2 DUTIES/DAY')+'</small><b>'+two+'</b></div>'\n    +'</div>';","+'<small>'+(z()?'一日兩趟（違規）':'2 DUTIES/DAY')+'</small><b>'+two+'</b></div>'\n    +'</div>'+(window.kgmCrewWishHtmlR1115A?window.kgmCrewWishHtmlR1115A(id,ros):'');")
RW('sig25 wish R1115A',"S.crewSwapR167||null,S.leave||[]]","S.crewSwapR167||null,S.leave||[],S.crewWishR1115A||{},(POOL121&&POOL121.pilots?POOL121.pilots.length+'/'+POOL121.cabin.length:'')]")   # 1207A：組員池人數也進指紋（cw1201 因尖峰缺人招了人 → 下次開頁要用新名單重算，不能讀回舊存檔）

# 1115A D1：後台 AI「加一班」聽不懂（使用者圖一「11/18可以加一班TPE-CDG直飛/11/19可以加一班CDG-TPE直飛嗎」→「我還看不懂」）
#   isTemp 認得「加一班／多開一班」；一句話兩段、第二段是反方向 → 同一張來回、回程排在指定那天（ai42 kgmTempSegsR1115A／kgmTempRetDepR1115A）
RW('k25 temp isTemp R1115A',"function isTemp(t){return /臨時航班|加班機|加開|加飛|增開|開一班|","function isTemp(t){return (/加\\s*一\\s*班|多開一班|多飛一班|再開一班/.test(t)&&!/\\b[A-Z]\\d{5,6}\\b/i.test(t))||/臨時航班|加班機|加開|加飛|增開|開一班|")
RW('k25 temp segs R1115A',"var A=aps(t),d=dateIn(t);if(A.length<2)","var A=aps(t),d=dateIn(t),ret15='',more15='';try{var sg15=window.kgmTempSegsR1115A?window.kgmTempSegsR1115A(t):[t];if(sg15.length>1){var A1=aps(sg15[0]),A2=aps(sg15[1]),d1=dateIn(sg15[0]),d2=dateIn(sg15[1]);if(A1.length===2){A=A1;d=d1||d;if(A2.length===2&&A2[0]===A1[1]&&A2[1]===A1[0]&&d2&&(!d||d2>=d))ret15=d2;else more15=sg15.slice(1).join(' / ')}}}catch(_){}   /* 1115A：一句話裡的去程／回程 */\n    if(A.length<2)")
RW('k25 temp P R1115A',"round:!/單程|只飛去|one-?way/i.test(t),","round:!!ret15||!/單程|只飛去|one-?way/i.test(t),ret:ret15,")
RW('k25 temp head R1115A',"+(P.round?(z()?'（含回程）':' (return incl.)'):'')","+(P.round?(z()?(P.ret?'（回程 '+P.ret+'）':'（含回程）'):' (return incl.)'):'')+(more15?(z()?'\\n（同一則訊息還有「'+more15+'」——這個選完方案後再說一次，我接著排）':''):'')")
RW('k25 temp rdep R1115A',"rdep=arrL+turn(t),rArrL=","rdep=(P.ret&&window.kgmTempRetDepR1115A)?window.kgmTempRetDepR1115A(P,arrL+turn(t),du,Math.round((tz(P.fr)-tz(P.to))*60)):arrL+turn(t);if(rdep==null)continue;var rArrL=")
RW('k25 temp end R1115A',"var end=P.round?(b+turn(t)+du):b;","var end=P.round?(b+(rdep-arrL)+du):b;")

# 1115A D1：真的工具迴圈（ai42 kgmAiLoopR1115A）——Claude 呼叫工具 → 網站執行 → 結果交回 Claude → 再決定，最多 8 輪；舊 Worker（沒有 /ai/messages）照舊走 /ai/admin
RW('ai loop remote R1115A',"  async function remote(text){   /* 1008B：有金鑰先直連，再 Worker */","""  async function loop15(text){   /* 1115A D1：工具迴圈 */
    if(!window.kgmAiLoopR1115A||window.KGM_AI_LOOP_OFF_R1115A)return null;
    var known={},SC=window.KGM_AI_SCHEMA_R1115A||{};TOOLS9.forEach(function(t){known[t.name]=t});
    var tools=Object.keys(TOOLS).map(function(k){return SC[k]?{name:k,description:SC[k].description,input_schema:SC[k].input_schema}:(known[k]||{name:k,description:String(TOOLS[k].zh||k).slice(0,600),input_schema:{type:'object',properties:{text:{type:'string'}},additionalProperties:true}})});
    tools.push({type:'web_search_20260209',name:'web_search',max_uses:4});
    var L=await window.kgmAiLoopR1115A({model:MODEL,system:sys9()+(window.kgmAiSysAddR1115A?window.kgmAiSysAddR1115A():''),tools:tools,messages:hist9(text),
      run:async function(n,a){if(n==='help')return {ok:true,msg:helpTxt(),view:true};var o=exec([{tool:n,args:a||{}}],'opus'),r=o.out[0]||{ok:false,msg:'—'};
        if(r&&typeof r.then==='function'){try{r=await r}catch(e){r={ok:false,msg:String(e&&e.message||e)}}}
        return Object.assign({},r,{view:!!r.view||!!(TOOLS[n]&&TOOLS[n].view)||/^(data_query|pending_overview|stx_seats|crew_off_list|fare_rule_list)$/.test(n),asyncCrew:!!o.asyncCrew})}});
    if(!L)return null;
    if(!L.ok){WHY8=L.why||WHY8;return L.oldWorker?null:{fail15:1}}
    var acted=L.done.filter(function(d){return !d.view}),lines=acted.map(function(o){return (o.quiet?'':(o.ok?'✓ ':(o.denied?'⛔ ':'✕ ')))+String(o.msg||'')});
    var rep=String(L.reply||'').trim();if(!rep&&!lines.length)rep=L.done.map(function(o){return String(o.msg||'')}).join('\\n');
    return {reply:rep+(lines.length?(rep?'\\n\\n':'')+lines.join('\\n'):''),actions:[],model:L.model||MODEL,via:L.via,asyncCrewR1115A:L.asyncCrew,stepsR1115A:L.done.length};
  }
  async function remote(text){   /* 1008B：有金鑰先直連，再 Worker */
    var L15=await loop15(text);if(L15&&!L15.fail15)return L15;if(L15&&L15.fail15)return null;""")
RW('ai loop crew R1115A',"    if(r.asyncCrew)watchCrew(src);","    if(r.asyncCrew||(j&&j.asyncCrewR1115A))watchCrew(src);")
# 1115A D8：突發事件處置工具（ai42 kgmDisrApplyR1115A）；沒接 Claude 時站內解析「FAA 禁止美國航班起飛 …」→ 預覽 → 確認
RW('ai disr tool R1115A',"    flight_temp:{tab:'fleetsched',zh:'建立臨時航班","    disruption_apply:{tab:'status',zh:'突發事件處置（禁飛令、地面停止、機場或空域關閉）：時段內受影響的自營航班逐班延後 12／24 小時或取消改搭',run:function(a){a=a||{};if(a.text&&!a.start_utc){var r15=window.kgmDisrLocalAskR1115A?window.kgmDisrLocalAskR1115A(String(a.text)):null;return r15||{ok:false,msg:'—'}}return window.kgmDisrApplyR1115A?window.kgmDisrApplyR1115A(a):{ok:false,msg:'—'}}},   /* 1115A */\n    flight_temp:{tab:'fleetsched',zh:'建立臨時航班")
RW('ai disr plan R1115A',"    var t=norm(text),acts=[];","    var t=norm(text),acts=[];\n    if(window.kgmDisrIsR1115A&&(window.kgmDisrIsR1115A(t)||(S.disrPendR1115A&&/^\\s*(確認|執行|好|是|ok|yes|go|算了|不要|放棄|cancel)\\s*$/i.test(t))))return [{tool:'disruption_apply',args:{text:t}}];   /* 1115A D8 */")
RW('k23 cancel not disr R1115A',"&&!/候補|訂位代號|規則|優惠|升等|案件|假|請假|換班|對調/.test(t)&&!isQ(t)}","&&!/候補|訂位代號|規則|優惠|升等|案件|假|請假|換班|對調/.test(t)&&!isQ(t)&&!(window.kgmDisrIsR1115A&&window.kgmDisrIsR1115A(t))}")
RW('k23 q live ai R1115A',"if(!r)r=q(t)}catch(e){r='處理時發生錯誤：'","if(!r&&!(window.kgmAiOnR1115A&&window.kgmAiOnR1115A()))r=q(t)}catch(e){r='處理時發生錯誤：'")   # 接上 Claude 時問句交給 Claude（它可以自己呼叫 data_query）
RW('zn27 disr panel R1115A',"      +'<div id=\"k26zones\">'+(window.kgmZoneHtmlR1026C?window.kgmZoneHtmlR1026C():'')+'</div>","      +(window.kgmDisrHtmlR1115A?window.kgmDisrHtmlR1115A():'')+'<div id=\"k26zones\">'+(window.kgmZoneHtmlR1026C?window.kgmZoneHtmlR1026C():'')+'</div>")
EMB28.append('ai42.js')   # 1115A D1／D8

# 1115A：S 初始值 customFlights 寫了兩次（前面 LS.get("kgmcf4")、後面 []），後面那個蓋掉存檔 → 後台建的臨時航班／包機航班一重新整理就消失（1004B 起）
RW('S customFlights dup R1115A',"  customFlights:[],// admin-added flights\n","  // customFlights：見上面 LS.get(\"kgmcf4\")（1115A：原本這裡又寫一次 []，把存檔蓋掉）\n")


# 1115A D9：地勤／空服員為旅客成立案件（cs42：航班資料頁入口、從這班旅客名單挑人；表單與送出沿用 1007A newForm7／kgmCase7Create）
RW('c7 canopen cabin R1115A',"function canOpen7(){return /^(ceo|ground|service|backend)$/.test(staffRole7())}","function canOpen7(){return /^(ceo|ground|service|backend|cabin|crew)$/.test(staffRole7())}")
RW('c7 unit zh R1115A',"({ground:'機場地勤',service:'客服中心',ceo:'客服中心',backend:'客服中心'}[role]||'客服中心')","({ground:'機場地勤',cabin:'客艙組員',crew:'客艙組員',service:'客服中心',ceo:'客服中心',backend:'客服中心'}[role]||'客服中心')")
RW('c7 unit en R1115A',"({ground:'Airport staff',service:'Customer service'}[role]||'Customer service')","({ground:'Airport staff',cabin:'Cabin crew',crew:'Cabin crew',service:'Customer service'}[role]||'Customer service')")
RW('c7 new types R1115A',"'invol_downgrade','denied_boarding','disruption',","'invol_downgrade','denied_boarding','seat_dup','onboard_service','medical','disruption',")
RW('c7 form sim R1115A',"  var b=f.pnr?bk7(f.pnr):null,segs=b?segList7(b):[]","  var b=f.pnr?bk7(f.pnr):null;if(!b&&window.kgmCase7SimBkR1115A)b=window.kgmCase7SimBkR1115A(f);var segs=b?segList7(b):[]")
RW('c7 create sim R1115A',"  var f=S.case7New;if(!f)return;var b=bk7(f.pnr),zh=ZJ();","  var f=S.case7New;if(!f)return;var b=bk7(f.pnr)||(window.kgmCase7SimBkR1115A&&window.kgmCase7SimBkR1115A(f)),zh=ZJ();")
RW('c7 create mark R1115A',"  S.staffCasesR1007A=S.staffCasesR1007A||[];S.staffCasesR1007A.unshift(rec);","  if(b.simR1115A){rec.simR1103A=1;rec.userId=null;rec.email=''}if(f.seatR1115A)rec.seatR1115A=f.seatR1115A;rec.typeLabelR1101A=rec.typeLabelR1101A||L7(CT7[f.type]);   /* 1115A D9 */\n  S.staffCasesR1007A=S.staffCasesR1007A||[];S.staffCasesR1007A.unshift(rec);")
RW('c7 notify sim R1115A',"  if(f.notify!==false){","  if(f.notify!==false&&!b.simR1115A){")
RW('c7 form export R1115A',"window.kgmCase7Create=function(){","window.kgmCase7FormR1115A=function(){return newForm7()};   /* 1115A D9：航班資料頁也畫得出這張表單 */\nwindow.kgmCase7Create=function(){")
RW('c7 bag label R1115A',"bag_delayed:['行李延誤','Delayed baggage']","bag_delayed:['行李延誤／未送達','Delayed baggage']")   # 使用者「行李沒有送達」
RW('r197 case skip R1115A',"if(el.closest&&(el.closest('.p-admin-side')||el.closest('.k197')||el.closest('.k123-vbar')))return;","if(el.closest&&(el.closest('.p-admin-side')||el.closest('.k197')||el.closest('.k123-vbar')||el.closest('.k115c-bar')||el.closest('#k115cm')||el.closest('.k115w')||el.closest('.k118nc')||el.closest('.k118pc')||el.closest('.k118w')||el.closest('.fe120-nh')||el.closest('#st121m')||el.closest('.st121-hb')||el.closest('.tpl121')||el.closest('.ad121-hs')||el.closest('.ad121-alt')||el.closest('.k121-tg')||el.closest('.k121-all')||el.closest('.k40lv-gh')||el.closest('#rp121m')||el.closest('#mv123m')||el.closest('.mv123-l')||el.closest('.st1201')||el.closest('.cert1207')))return;   /* 1121A：員工連動帳號、案件範本、橫向捲軸、停機位快速選、競標收合都不是改資料，不送審；1120A：首頁新聞設定按鈕不送審；1115A D9：為旅客建立案件不是改航班資料，不用送審；1115B：組員許願面板也不用送審；1118A：提出案件分頁、寵物報到檢查、組員許願總表 */")
EMB28.append('cs42.js')   # 1115A D9

# ══ 1115B ══
# E1（使用者：「後台過於卡頓我完全無法用」）根因之一：舊補班 _subPass 寫的換機紀錄沒有 auto 旗標，planSub10 當成人工換機餵給整年機隊重排；
# 紀錄是依開頁當下的排班產生、帶時間戳記 → 每次開頁輸入都不同 → 整年排班每次不同 → 組員引擎指紋每次不同、IndexedDB 存檔永遠讀不回 → 每次開頁重算 60 天組員班表。
# planSub10 只收人工換機／維修改派（manual／maint／mx）或有 auto 類旗標以外、且不是 _subPass 形狀（有 at＋tail、沒有任何旗標）的紀錄。紀錄本身照樣保留（畫面、通知不變）。
RW('planSub10 no subPass R1115B',"if((x.auto||x.auto0810J||x.coverageR830)&&!x.manual&&!x.maint&&!x.mx)return;o[k]=x});","if((x.auto||x.auto0810J||x.coverageR830)&&!x.manual&&!x.maint&&!x.mx)return;if(!x.manual&&!x.maint&&!x.mx&&x.tail&&typeof x.at==='string')return;   /* 1115B：_subPass 自動補班紀錄（沒旗標、有 at＋tail）不算人工換機 */\n    o[k]=x});")

# 1115B：組員引擎讀檔失敗時把當下指紋與存檔指紋一起記下（診斷用，不改行為）
RW('crew restore diag R1115B',"window.KGM_CREW_RESTORE_R1025B={ok:false,why:!r?'none':(r.sig!==sg?'sig':'ahead'),cur:CURSOR121}","window.KGM_CREW_RESTORE_R1025B={ok:false,why:!r?'none':(r.sig!==sg?'sig':'ahead'),cur:CURSOR121,sigR1115B:sg,savedR1115B:r&&r.sig,rcur:r&&r.cur,at:Date.now()}")

# 1115B：組員引擎與人力需求等「機隊最終版」（整年重排＋A35K 輪替，cx38 KGM_A35_FD_R1115B）才開始；最多等 60 秒
RW('crew wait a35 R1115B',"  if(!window.KGM_FULLDONE_1006A)return;   /* 1025B：機隊排完才算 */","  if(!window.KGM_FULLDONE_1006A)return;   /* 1025B：機隊排完才算 */\n  if(window.KGM_A35_FD_R1115B!==window.KGM_FULLDONE_1006A&&Date.now()-window.KGM_FULLDONE_1006A<60000)return;   /* 1115B：等 A35K 輪替跑完（機隊最終版）才算，不然算到一半機隊又變、整份作廢 */")
RW('crew demand a35 R1115B',"  demand121.full=!!window.KGM_FULLDONE_1006A;demand121.at=Date.now();","  demand121.full=!!window.KGM_FULLDONE_1006A&&(window.KGM_A35_FD_R1115B===window.KGM_FULLDONE_1006A||Date.now()-window.KGM_FULLDONE_1006A>60000);demand121.at=Date.now();   /* 1115B：機隊最終版才定案 */")

# 1115B E1 重畫成本（tests：/tmp/j/rprof43b.js 每頁 profile）：
# ① 後台每次重畫都 reconcileAcftSubs（掃全機隊十幾萬段，每頁 10～57 ms）→ 機隊沒變（段數、機身數、換機紀錄數、航班數、今天）就 30 秒內不重掃；結果只是補登「機型異動」紀錄
RW('adminView reconcile memo R1115B',"  try{if(S.tailAssign&&Object.keys(S.tailAssign).length)reconcileAcftSubs(todayISO(),14);}catch(e){}","  try{if(S.tailAssign&&Object.keys(S.tailAssign).length){var TA15=S.tailAssign,nl15=0,ks15=Object.keys(TA15);for(var i15=0;i15<ks15.length;i15++)nl15+=(TA15[ks15[i15]]||[]).length;var k15=todayISO()+'|'+ks15.length+'|'+nl15+'|'+Object.keys(S.acftSub||{}).length+'|'+FLIGHTS.length+'|'+(S.customFlights||[]).length,M15=window.__kgmRecon1115B||{};   /* 1115B：機隊沒變就不重掃（每次重畫 10～57 ms） */\n    if(!(M15.k===k15&&M15.ta===TA15&&Date.now()-M15.t<30000)){reconcileAcftSubs(todayISO(),14);window.__kgmRecon1115B={k:todayISO()+'|'+ks15.length+'|'+nl15+'|'+Object.keys(S.acftSub||{}).length+'|'+FLIGHTS.length+'|'+(S.customFlights||[]).length,ta:TA15,t:Date.now()}}}}catch(e){}   /* 鍵記「跑完之後」的狀態（reconcile 自己會增刪換機紀錄） */")
# ② 每次重畫後把整頁所有元素掃一遍找「Email / Cloudflare」→ 改用 XPath 只找葉節點（同樣的條件：沒有子元素、文字含這串）
# （1115B：每次重畫後找「Email / Cloudflare」那段試過 XPath（35 ms）與 body.textContent 預查（65 ms）都比原本 querySelectorAll（約 10 ms）慢 → 維持原樣）
# ③ 松山地勤名單：每問一位就把全部員工過濾一次（地勤頁一次問幾百位）→ 員工名單沒變就用上一次的（5 秒內）
RW('tsa team memo R1115B',"  try{var G=(S.staff||[]).filter(function(x){return x&&x.role===\"ground\"&&x.active!==false});var k=G.length+\"|\"+(G[0]&&G[0].empId);","  try{if(TSAT1006A.ids&&TSAT1006A.ref===S.staff&&TSAT1006A.len===(S.staff||[]).length&&Date.now()-(TSAT1006A.t||0)<5000)return !!TSAT1006A.ids[empId];   /* 1115B：同一批員工 5 秒內不重算（地勤頁原本每位都重過濾全部員工） */\n    var G=(S.staff||[]).filter(function(x){return x&&x.role===\"ground\"&&x.active!==false});var k=G.length+\"|\"+(G[0]&&G[0].empId);")
RW('tsa team memo stamp R1115B',"TSAT1006A={k:k,ids:ids}}   /* 1012A：松山 20 → 48 位（1～2 班的櫃檯 5 人、3 班 7 人、換班別那天排休） */\n    return !!TSAT1006A.ids[empId]}","TSAT1006A={k:k,ids:ids}}   /* 1012A：松山 20 → 48 位（1～2 班的櫃檯 5 人、3 班 7 人、換班別那天排休） */\n    TSAT1006A.ref=S.staff;TSAT1006A.len=(S.staff||[]).length;TSAT1006A.t=Date.now();\n    return !!TSAT1006A.ids[empId]}")
# ④ 競標頁每次重畫都把未來 10 天每一班問一次「競標建了沒」→ 同一個查詢、上次沒有新增、也沒有排隊中的，60 秒內不再問
RW('auc ensure memo R1115B',"window.kgmEnsureAuctionsForQueryR922=function(q){","window.kgmEnsureAuctionsForQueryR922=function(q){var mk15=String(q||'')+'|'+T9(),M15=window.__kgmEnsQ1115B||{};if(M15.k===mk15&&Date.now()-M15.t<60000&&(window.__kgmBdPendR929&&window.__kgmBdPendR929.length||M15.n===0))return 0;var r15=ensQ1115B(q);window.__kgmEnsQ1115B={k:mk15,n:r15,t:Date.now()};return r15};   /* 1115B：競標頁重畫不要每次都補；1201A：同一查詢 60 秒內、還有排隊中的 → 交給空閒時補（原本排隊中就每次重畫再同步補一輪） */\n  function ensQ1115B(q){")

# 1115B E2（使用者：「我沒有要買API你可以去用網路上免費的或是其他方法」）：連線說明把免費的 Workers AI 放第一個（Worker_ai_1115B.txt）
RW('ai cfg title R1115B',"'<div class=\"k9ai-cfg\"><b>'+(z()?'Claude 連線方式':'Claude connection')+'</b>'","'<div class=\"k9ai-cfg\"><b>'+(z()?'AI 連線方式':'AI connection')+'</b>'")
RW('ai cfg free R1115B',"'① 直接連線：在這裡貼上 Anthropic API 金鑰（console.anthropic.com → API Keys），只存在這台電腦的瀏覽器，不會同步到前台、不會寫進存檔。② Worker：沒有金鑰時改走 Cloudflare Worker 的 /ai/admin。兩條都不通才用站內規則引擎。'","'⓪ 免費（不用買 API）：Cloudflare Workers AI——在你的 Worker 後台 Settings → Bindings 加一個 Workers AI（名稱 AI），再貼上 Worker_ai_1115B.txt；不用金鑰、不用付費（每天免費額度約 90 次後台 AI 對話，用完當天自動停、不扣錢）。這裡的金鑰欄留空就會走這條。① 直接連線（付費）：在這裡貼上 Anthropic API 金鑰（console.anthropic.com → API Keys），只存在這台電腦的瀏覽器，不會同步到前台、不會寫進存檔。② 舊版 Worker：沒有 /ai/messages 時改走 /ai/admin。都不通才用站內規則引擎。'")

# 1115B：組員存檔讀回時機——原本只在開頁初期試 4 次（機隊還沒到最終版、指紋一定不同）；改成指紋有變就再試（最多 40 次），機隊穩定後就讀得回來，不必重算 60 天
RW('crew restore retry R1115B',"if((tick.tried|0)<4&&!(window.KGM_CREW_RESTORE_R1025B&&window.KGM_CREW_RESTORE_R1025B.ok)){tick.tried=(tick.tried|0)+1;BUSY25=true;restore25(function(){BUSY25=false});return}","if(!(window.KGM_CREW_RESTORE_R1025B&&window.KGM_CREW_RESTORE_R1025B.ok)&&(tick.tried|0)<40){var sg15=sig25();if((tick.tried|0)<4||sg15!==tick.sg15){tick.tried=(tick.tried|0)+1;tick.sg15=sg15;BUSY25=true;restore25(function(){BUSY25=false});return}}   /* 1115B：指紋變了就再讀一次存檔 */")

# 1115B：競標頁重畫 → BigDeal 結標 → Payload → 艙單 DH 列 → kgmCrewLegsR929 也查「隔天」→ 隔天組員班表沒算好就在畫面上同步算（一次 1 秒以上）→ 隔天沒算好也交給背景
RW('dh next day bg R1115B',"&&!window.kgmCrewHasDayR121(date)){dhLater929(date);return []}   /* 1026C：那天的組員班表還沒算好 → 背景算，不在畫面上同步算 */","&&!window.kgmCrewHasDayR121(date)){dhLater929(date);return []}   /* 1026C：那天的組員班表還沒算好 → 背景算，不在畫面上同步算 */\n    var d15=addDays(date,1);if(!(o[key]&&o[key].length)&&!DHDATE929[date]&&!(ws7&&date<ws7)&&window.kgmCrewHasDayR121&&window.kgmCrewStepR121&&!window.kgmCrewHasDayR121(d15)){dhLater929(d15);return []}   /* 1115B：第五航權後段要查隔天，隔天沒算好也交給背景 */")

# 1115B：自動換機紀錄清理（kgmSubCleanR1010A）每次都掃全機隊建索引，競標頁重畫時也被同步叫到 → 機隊、換機紀錄都沒變就 30 秒內不重掃（鍵記清理「之後」的狀態）
RW('subclean memo R1115B',"    window.kgmSubCleanR1010A=function(){\n      var o={del:0,fix:0,keep:0};","    function sck15(){var TA=S.tailAssign||{},ks=Object.keys(TA),n=0;for(var i=0;i<ks.length;i++)n+=(TA[ks[i]]||[]).length;return todayISO()+'|'+ks.length+'|'+n+'|'+Object.keys(S.acftSub||{}).length}\n    window.kgmSubCleanR1010A=function(){var M=window.__kgmSubC1115B;if(M&&M.ta===S.tailAssign&&M.sub===S.acftSub&&Date.now()-M.t<30000&&M.k===sck15())return M.o;var r=sc1115B();window.__kgmSubC1115B={k:sck15(),ta:S.tailAssign,sub:S.acftSub,t:Date.now(),o:r};return r};   /* 1115B：機隊沒變就不重掃 */\n    function sc1115B(){\n      var o={del:0,fix:0,keep:0};")

# 1115B：組員班表分頁上引擎算完一天只讓出 30 毫秒（一天 1.5～2.4 秒）→ 頁面兩分鐘幾乎動不了（截圖都拍不到）→ 讓出 700 毫秒（使用者 1104A 選畫面順）
RW('crew sched pace R1115B',"function pace27(){try{return (S.view==='admin'&&S.adminTab==='sched')?30:900}catch(_){return 900}}","function pace27(){try{return (S.view==='admin'&&S.adminTab==='sched')?700:900}catch(_){return 900}}   /* 1115B：30→700（組員班表頁原本全速算、頁面卡住） */")

# 1115B：組員班表「查看班表」背景補班表的迴圈每天之間讓出 700 毫秒
RW('r196 warm pace R1115B',"      var next=function(f){\n        if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(f,{timeout:400});\n        else setTimeout(f,30);\n      };\n      next(slice);","      var next=function(f){setTimeout(function(){   /* 1115B：每算完一天先讓出 700 毫秒（原本緊接著算，組員班表頁整頁卡住） */\n        if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(f,{timeout:400});\n        else f();},700);\n      };\n      next(slice);")

# 1115B：組員班表頁（rosterHtml196）只讀已算好的日子：r211 外層原本同步把 60 天鏈算完、r196 索引也會同步補（實測整頁卡 70 秒）
RW('roster ui chain R1115B',"      try{chain=window.kgmCrewChainR210(empId,start,n)||[]}catch(_){}\n      if(!chain.length)return base;","      var nr15=n;if(window.__kgmRosUI1115B&&window.kgmCrewHasDayR121){nr15=0;while(nr15<n&&window.kgmCrewHasDayR121(D(start,nr15)))nr15++}   /* 1115B：組員班表頁畫面只用已經算好的日子（原本同步算滿 60 天，組員快取一作廢就整頁卡 60 秒以上），其餘背景算好再補 */\n      try{chain=nr15?(window.kgmCrewChainR210(empId,start,nr15)||[]):[]}catch(_){}\n      if(!chain.length)return base;")
RW('roster ui flag R1115B',"  var ros=window.kgmRosterR196(id,DAYS196);","  var ros;window.__kgmRosUI1115B=1;try{ros=window.kgmRosterR196(id,DAYS196)}finally{window.__kgmRosUI1115B=0}   /* 1115B：畫面路徑（只讀算好的日子） */")
RW('roster ui base R1115B',"    var d=D(T(),i),ix=null;\n    try{ix=indexDay196(d)}catch(_){ix=IDX196[d]}","    var d=D(T(),i),ix=null;\n    if(window.__kgmRosUI1115B&&window.kgmCrewHasDayR121&&!window.kgmCrewHasDayR121(d))break;   /* 1115B：畫面路徑不在這裡同步算還沒算好的一天 */\n    try{ix=indexDay196(d)}catch(_){ix=IDX196[d]}")

# ══ 1118A ══
# 1118A G5：機隊「完成」後約 110 秒有背景程式把 115 架的航段重新排順序（內容不變），組員存檔指紋 TAH 把順序算進去 → 重新整理後組員班表讀不回來、每次重算 60 天
#  → 每架飛機的航段字串排序後再雜湊（只看內容不看順序）
RW('crew sig order R1118A',"s=tl+':';for(var i=0;i<L.length;i++){var x=L[i];if(x)s+=x.date+x.code+(x.dep||'')+(x.fr||'')+(x.cancelledR1023A?'X':'')+','}a.push(hs(s))});\n        TAH25=hs(a.join(''));","s=tl+':',q18=[];for(var i=0;i<L.length;i++){var x=L[i];if(x)q18.push(x.date+x.code+(x.dep||'')+(x.fr||'')+(x.cancelledR1023A?'X':''))}q18.sort();s+=q18.join(',');a.push(hs(s))});   /* 1118A：只看內容不看順序（機隊完成後約 110 秒有背景程式重排航段順序） */\n        TAH25=hs(a.join(''));")

# 1118A G5：整年機隊排班沿用（js/fc118.js，IndexedDB kgm118_fleet）：開頁 2.6 秒初排、20 秒整年重排準備好之後，輸入指紋對得上就沿用存好的排班
RW('fc boot R1118A',"  if(window.KGM_FULLDONE_1006A||window.KGM_FINALRUN_1006A)return;   /* 1006A：主執行緒被別的工作卡住","  if(window.KGM_FULLDONE_1006A||window.KGM_FINALRUN_1006A)return;\n  try{if(window.kgmFleetCacheBootR1118A&&window.kgmFleetCacheBootR1118A())return}catch(_){}   /* 1118A：開頁的輸入跟上次存好的整年排班相同 → 先放上存好的、不做 60 天初排 */\n  /* 1006A：主執行緒被別的工作卡住")
RW('fc final R1118A',"sig6=window.kgmSig72R1006A(st6,dy6);ty6=window.kgmTypes72R1006A();","sig6=window.kgmSig72R1006A(st6,dy6);ty6=window.kgmTypes72R1006A();\n      try{if(window.kgmFleetCacheFinalR1118A&&window.kgmFleetCacheFinalR1118A(sig6))window.KGM_FC_WARM_R1118A=1}catch(_){}   /* 1118A：輸入跟存好的整年排班相同 → 沿用、不再整年重排；只照原本分段準備每天的航段清單（輪轉檢查、機隊頁都讀這份快取），不建輪轉、不組合 */")
RW('fc warm days R1118A',"if(di6<rg6.n)next6(days6);else next6(types6)}","if(di6<rg6.n)next6(days6);else if(window.KGM_FC_WARM_R1118A===1){window.KGM_FC_WARM_R1118A=Date.now()}else next6(types6)}   /* 1118A：沿用存好的排班時，每天清單準備好就停 */")
RW('fc heal wait R1118A',"if(!window.KGM_ROT_FINAL_R913||window.KGM_FINALRUN_1006A){stable=0;return}var st=window.kgmRosterStampR121","if(!window.KGM_ROT_FINAL_R913||window.KGM_FINALRUN_1006A||window.KGM_FC_WARM_R1118A===1){stable=0;return}var st=window.kgmRosterStampR121")
# 1118A G5：整年重排輸入指紋：沒有資料（undefined）跟讀回來的空物件／空陣列視為相同（第一次開頁 S.fleetRetiredR928 是 undefined、重新整理後是 {} → 指紋不同）
RW('sig72 empty R1118A',"S.tailStatus||{},","(function(v){var j=JSON.stringify(v==null?{}:v);return (j==='{}'||j==='[]')?0:v})(S.tailStatus),")
RW('sig72 empty2 R1118A',"S.fleetAddedR928||null,S.fleetRetiredR928||null,S.fleetMaintenanceR830||null,S.customFlights||[],FLIGHTS,man]","[S.fleetAddedR928,S.fleetRetiredR928,S.fleetMaintenanceR830,S.customFlights].map(function(v){var j=JSON.stringify(v==null?{}:v);return (j==='{}'||j==='[]')?0:v}),FLIGHTS,man]")
EMB28.append('fc118.js')   # 1118A G5

# 1118A G3：地勤櫃檯報到視窗，有寵物同行就在最上面跳出寵物現場檢查表（js/pc118.js）
RW('ci pet panel R1118A',"'+(alerts.length?'<div class=\"r49-alerts\">'+alerts.map(function(x){return '<p>! '+E(x)+'</p>'}).join('')+'</div>':'')+body+'</div></div>';","'+(alerts.length?'<div class=\"r49-alerts\">'+alerts.map(function(x){return '<p>! '+E(x)+'</p>'}).join('')+'</div>':'')+(window.kgmPetCiHtmlR1118A?window.kgmPetCiHtmlR1118A(c):'')+body+'</div></div>';   /* 1118A G3：寵物現場檢查 */")
EMB28.append('pc118.js')   # 1118A G3

# 1118A G5（profile：重新整理後頭 120 秒主執行緒 88 秒在忙，其中 37 秒是背景預補競標→艙單 DH 列）：
#   dhRows929 檢查 DH 訂位在不在時，對「每一筆訂位」都重算一次 DH 訂位代號（dhPnr4 又掃一次全部訂位）＝訂位數的平方；dhPnr4、BigDeal curCls 也每次掃全部訂位
#   → 訂位代號索引 kgmBkPnrR1118A（S.bookings 換陣列、筆數或最後一筆變了才重建），結果跟原本逐筆掃一樣
RW('bk pnr idx R1118A',"  function dhRows929(f,date,k){","  window.kgmBkPnrR1118A=window.kgmBkPnrR1118A||(function(){var X={a:null,n:-1,l:null,m:null};return function(pnr){var a=S.bookings||[],l=a.length?a[a.length-1]:null;if(X.a!==a||X.n!==a.length||X.l!==l){var m=new Map();for(var i=0;i<a.length;i++){var b=a[i];if(b&&b.pnr!=null){var q=m.get(b.pnr);if(q)q.push(b);else m.set(b.pnr,[b])}}X={a:a,n:a.length,l:l,m:m}}return (X.m.get(pnr)||[]).filter(function(b){return b&&b.pnr===pnr})}})();   /* 1118A：訂位代號索引 */\n  function dhRows929(f,date,k){")
RW('dh had idx R1118A',"var had=(S.bookings||[]).some(function(x){return x&&x.pnr===dhPnr929(p.empId,date,f.code)});","var had=window.kgmBkPnrR1118A(dhPnr929(p.empId,date,f.code)).length>0;   /* 1118A：原本每一筆訂位都重算一次代號（訂位數平方） */")
RW('dh pnr4 idx R1118A',"var hit=(S.bookings||[]).filter(function(b){return b&&b.pnr===p})[0];","var hit=window.kgmBkPnrR1118A?window.kgmBkPnrR1118A(p)[0]:(S.bookings||[]).filter(function(b){return b&&b.pnr===p})[0];")
RW('bd curcls idx R1118A',"function curCls(b){try{var bk=(S.bookings||[]).filter(function(x){return x&&x.pnr===b.pnr})[0];","function curCls(b){try{var bk=window.kgmBkPnrR1118A?window.kgmBkPnrR1118A(b.pnr)[0]:(S.bookings||[]).filter(function(x){return x&&x.pnr===b.pnr})[0];")

# 1118A G1：組員班表頁（CEO）最上面「組員許願總表」（cx38 kgmCrewWishTableR1118A）
RW('crew wish table R1118A',"+'</header>'\n    +'<div class=\"k196-cols\">'","+'</header>'+(window.kgmCrewWishTableR1118A?window.kgmCrewWishTableR1118A():'')\n    +'<div class=\"k196-cols\">'")

# 1118A G7（使用者：「地勤和客服和組員是都有創建案件的能力對嗎有獨立的tab」）：後台「提出案件」獨立分頁 newcase118（js/cs42.js kgmNewCasePageR1118A）
RW('newcase tab R1118A',"var tab=S.adminTab||'status',body='';if(tab==='bookings')body=bookingAdminJ();","var tab=S.adminTab||'status',body='';if(tab==='newcase118')body=(typeof window.kgmNewCasePageR1118A==='function'?window.kgmNewCasePageR1118A():'');else if(tab==='bookings')body=bookingAdminJ();")

# 1118A G5（ux43 實測：打開組員班表卡 8～10 秒）：r196 建班表索引時「只差一兩天就直接算」（0923B 寫的時候一天 0.15 秒，現在 1～6 秒）→ 一律交給背景分次算，不在畫面上同步算（1015A 規則）
RW('r196 no sync day R1118A',"    if(window.kgmCrewHasDayR121&&!window.kgmCrewHasDayR121(_d923)\n       &&(!_c923||D(_c923,2)<_d923)\n       &&window.kgmCrewWarmR923&&window.kgmCrewWarmR923(_d923))return;","    if(window.kgmCrewHasDayR121&&!window.kgmCrewHasDayR121(_d923)){try{if(window.kgmCrewWarmR923)window.kgmCrewWarmR923(_d923)}catch(_){}return}   /* 1118A：那一天還沒算好一律交給背景（一天 1～6 秒，原本差一兩天就在這裡同步算） */")

# 1118A G5：開頁已經放上存好的整年排班（fc118 boot hit）→ 舊層第 2～4 步（_seedTSA／_fleetAssignV3／_assignEQV／_subPass）算完也是被丟掉（0915A 同一個理由），跳過（實測開頁 25～38 秒各卡 4～5 秒）
RW('fc legacy steps R1118A',"var rotFinal=function(){return !!window.KGM_ROT_FINAL_R913};","var rotFinal=function(){return !!window.KGM_ROT_FINAL_R913||!!window.KGM_FC_BOOT_R1118A};   /* 1118A：沿用存好的整年排班時也一樣 */")

RW('fc sweep skip R1118A',"    if(S._fleetSweptR13===T())return;","    if(S._fleetSweptR13===T()||window.KGM_FC_BOOT_R1118A)return;   /* 1118A：開頁已放上存好的整年排班（之後整年確認會再放一次），舊的補洞掃描算的也會被蓋掉（實測 2.9 秒） */")

EMB28.append('fe118.js')   # 1118A H1／H3／H4 前台首頁＋選擇航班重新排版

# ══ 1120A ══
# J5（使用者：「航班PDF report服務倉等 先列出座艙長/vice座艙長/商務艙/豪經 (if have)/經濟」）：客艙組員表排序
RW('ops crew order R1120A',"+tbl(['職位','姓名','員工編號','服務艙等'],(crewF.cabin||[]).map(function(c){",
   "+tbl(['職位','姓名','員工編號','服務艙等'],(crewF.cabin||[]).map(function(c,i){return {c:c,i:i}}).sort(function(a,b){var R=function(c){return c.posCode==='PU'?0:c.posCode==='DPU'?1:/頭等|Residence|First/.test(c.cabinZH||'')?2:/商務|Business/.test(c.cabinZH||'')?3:/豪|Premium/.test(c.cabinZH||'')?4:5};return R(a.c)-R(b.c)||a.i-b.i}).map(function(o){return o.c}).map(function(c){   /* 1120A J5：座艙長→副座艙長→頭等→商務→豪經→經濟 */")
# J8（使用者：「服務重點要根據那位旅客負評生成重點而不是寫general information，然後就把那個旅客之前的負評寫在那表格裡 不然好亂」）
RW('ops sec6 neg R1120A',"+tbl(['座位','旅客','訂位代號','會員等級','留意原因','評價','服務重點'],L.map(function(o){var x=o.x,tip=tierAdv18(x.tier,x.cabin);if(o.r.avg!=null&&(+o.r.avg)<2)tip=['評分偏低：座艙長留意，服務保持禮貌一致，事件客觀記錄。'].concat(tip);",
   "+tbl(['座位','旅客','訂位代號','會員等級','留意原因','評價','過去負評','服務重點'],L.map(function(o){var x=o.x,tip=tierAdv18(x.tier,x.cabin);if(o.r.avg!=null&&(+o.r.avg)<2)tip=['評分偏低：座艙長留意，服務保持禮貌一致，事件客觀記錄。'].concat(tip);"
   "var negH='—';if(o.bad.length){var seen={},spec=[];o.bad.forEach(function(v){var k=kind18(v.comment);if(seen[k])return;seen[k]=1;spec.push('針對「'+String(v.comment||'').replace(/[。！!]+$/,'').slice(0,26)+'」：'+ADV18[k])});if(o.bad.length>=3)spec.unshift('負評累積 '+o.bad.length+' 筆：座艙長登機後先確認旅客狀況，指派資深組員負責該區服務。');if(/Diamond|Gold/i.test(x.tier||''))spec.push(/Diamond/i.test(x.tier||'')?'仍為鑽石卡會員：以姓氏稱呼。':'仍為金卡會員：以姓氏稱呼。');tip=spec;"
   "negH=o.bad.map(function(v){return '<div class=\"k120neg\"><b>'+v.score+' 星</b> '+E(String(v.date||String(v.at||'').slice(0,10)))+(v.flight?' '+E(v.flight):'')+'<br>'+E(v.comment||'')+'</div>'}).join('')}   /* 1120A J8：有負評的旅客，服務重點依負評內容產生；負評內容寫在同一列（原本第 7 節併進來） */")
RW('ops sec6 neg cell R1120A',"o.r.n?(o.r.avg+' / 5（'+o.r.n+' 筆）'):'—',E(tip.join(' ')||'—')]}),'small')}).join('')})()",
   "o.r.n?(o.r.avg+' / 5（'+o.r.n+' 筆）'):'—',negH,E(tip.join(' ')||'—')]}),'small')}).join('')})()")
RW('ops sec7 merge R1120A',"+sec('7','負評紀錄與處理建議','NEGATIVE FEEDBACK & HANDLING')\n      +(negs.length?negs.map(",
   "+(false&&negs.length?negs.map(   /* 1120A J8：第 7 節併進第 6 節（同一列看得到負評與對應的服務重點） */")
RW('ops sec7 empty R1120A',"本班沒有負評紀錄的旅客。</div>')","')")
RW('ops sec7 ref R1120A',"服務風險偏高，已附系統建議處理方式（第 7 節）。","服務風險偏高，負評內容與對應的服務重點列在第 6 節。")
EMB28.append('pdflib120.js')   # 1120A J7 PDF 函式庫（字串，要用才載入）
EMB28.append('rp120.js')   # 1120A J7／J9／J10 報告 PDF、餐點建議
# J6（使用者：「感覺整體金卡比例有點高」）：模擬旅客卡等分艙重新設定（同一次亂數，其他抽選結果不變）
RW('sim tier R1120A','      var _tier=sg.key==="econ"\n        ? (_tierRoll<0.55?"Bronze":_tierRoll<0.83?"Silver":_tierRoll<0.96?"Gold":"Diamond")\n        : (_tierRoll<0.18?"Bronze":_tierRoll<0.45?"Silver":_tierRoll<0.80?"Gold":"Diamond");','      var _tier=sg.key==="econ"   /* 1120A J6：金卡比例調低（原本商務以上金卡 35%＋鑽石卡 20%、經濟 13%＋4%） */\n        ? (_tierRoll<0.72?"Bronze":_tierRoll<0.91?"Silver":_tierRoll<0.975?"Gold":"Diamond")\n        : sg.key==="prem" ? (_tierRoll<0.52?"Bronze":_tierRoll<0.80?"Silver":_tierRoll<0.93?"Gold":"Diamond")\n        : sg.key==="biz" ? (_tierRoll<0.40?"Bronze":_tierRoll<0.70?"Silver":_tierRoll<0.88?"Gold":"Diamond")\n        : (_tierRoll<0.25?"Bronze":_tierRoll<0.50?"Silver":_tierRoll<0.78?"Gold":"Diamond");')
EMB28.append('chg120.js')   # 1120A J3 已完成航段不能改票
EMB28.append('nf120.js')   # 1120A K3 新增航班兩步驟／K2 某一週營運日
EMB28.append('mail120.js')   # 1120A 模擬訂位不寄信（向 Worker 註冊報到提醒的三層閉包都經過 fetch）
EMB28.append('cs120.js')   # 1120A K5／K6 轉接摘要卡、模擬客服對話每天自動產生
EMB28.append('eq120.js')   # 1120A L6／L4 台北區域 EQV 航線輪替池改用閒置的 B789／B779／A359
EMB28.append('mh120.js')   # 1120A M1 無限萬里遊首頁、購買哩程頁重新排版
EMB28.append('ad120.js')   # 1120A N1 後台外框：頁首寫目前分頁、側邊欄搜尋與黏住
EMB28.append('tpl121.js')   # 1121A Q7 案件「給旅客的說明」範本（依類別＋狀態建議、自動代入）
EMB28.append('ai121.js')   # 1121A R6 後台 AI 入口前整理：他＝上一位員工、多個日期、XXX 換成其他／某區域
EMB28.append('st121.js')   # 1121A R5 員工自己連動 KGM 會員帳號（後台右上角）；前台綁定帳號直接訂員工票、不再用優惠碼
EMB28.append('rp121.js')   # 1121A Q3–Q5 航班報告 PDF：下載前視窗（版本／語言／保密）、第一頁簽核與保密、第 6 節併基本資料、候補名單表格、英文版翻譯
EMB28.append('mv123.js')   # 工作代號 1123A 資料搬家：本機檔案 → 線上版（postMessage）或備份檔；原生 setItem 寫入
EMB28.append('mc1201.js')   # 1201A S3 前台「我的案件」分「進行中／已解決」、一列一件（覆寫 window.kgmMyCasesBodyR920H，資料與篩選沿用 0920H）
EMB28.append('st1201.js')   # 1201A S2 航班狀態編輯可選中停航點、前台航班動態那天拆兩段
EMB28.append('ui1205.js')   # 1201A 第六輪：營收分析／會員管理／競標管理只改外觀（依分頁加 html class）
EMB28.append('sb1201.js')   # 1201A 第七輪：閒置組員排在家待命（包 kgmRosterR196 最外層）
EMB28.append('cert1207.js')   # 1207A：旅客證明文件（延誤／取消／轉降／時刻異動／降艙／拒絕登機／換座位／行李／搭乘），前台行程管理＋後台定位管理
EMB28.append('fx1207.js')   # 1207A 第三輪：前台小修（手機行程管理乘客表改卡片）
# K3：r57 航線頁直接呼叫閉包裡的 newRouteHtml7()，window.kgmNewRouteHtmlR57 換掉也不會被叫到 → 改走 window（nf120 包在上面）
RW('r57 newroute via window R1120A',"+'</tbody></table></div></section>'+newRouteHtml7()+newAirportHtml7();","+'</tbody></table></div></section>'+(window.kgmNewRouteHtmlR57||newRouteHtml7)()+newAirportHtml7();   /* 1120A K3：走 window，nf120 兩步驟表單才看得到 */")
# L5（使用者：「HKG/MFM/MNL/OKA全數改EQV喔」）：香港、澳門、馬尼拉原本就是 EQV；沖繩五組（原本 B78X／A21N 固定）與馬尼拉 KX253／254（A21N 固定）改 EQV（原始碼寫舊班號）
RW('map18 oka b78x R1120A',"KX139:'B78X',KX140:'B78X',KX141:'B78X',KX142:'B78X',KX145:'B78X',KX146:'B78X',","KX139:'EQV',KX140:'EQV',KX141:'EQV',KX142:'EQV',KX145:'EQV',KX146:'EQV',   /* 1120A L5：沖繩改 EQV */")
RW('map18 oka a21n R1120A',"KX143:'A21N',KX144:'A21N',KX147:'A21N',KX148:'A21N',","KX143:'EQV',KX144:'EQV',KX147:'EQV',KX148:'EQV',   /* 1120A L5 */")
RW('map18 mnl R1120A',"KX253:'A21N',KX254:'A21N',KX103:'A359'","KX253:'EQV',KX254:'EQV',KX103:'A359'")
# ══ 1121A ══
# P4（使用者：「商務只有F/K/M分別只有一個，豪經C/G, A, Y」）：票價產品介紹頁的訂位艙等把團體專用代號（團體優惠 Q／團體彈性 U／團體票 G）也列進來 → 只列一般販售的代號
RW('r59 famcodes no group R1121A',"if(f.cabin===cab&&f.familyR48===fam)out.push({code:c,disp:f.displayCodeR48||c.split('-').pop(),pct:+f.pct||0,f:f});",
   "if(f.cabin===cab&&f.familyR48===fam&&!f.groupPlanR1026C&&!/團體|Group/.test(String(f.tier||f.tierEN||'')))out.push({code:c,disp:f.displayCodeR48||c.split('-').pop(),pct:+f.pct||0,f:f});   /* 1121A P4：團體專用代號不列 */")
# P3（使用者：「TPE-YVR是一共每週10班，兩個航班5+5」）：原本 KX32（建置後 KX33）每週 5 班＋KX30（建置後 KX31）4 班（一三五日）＝9 班
#   → KX30 加週四出發（台北週四 23:50 → 溫哥華 → 多倫多週五），回程 KX29（建置後 KX32）加週五（多倫多週五出發）。同一架 B789 去回，跟原本四天同一種排法
RW('kx30 tpe yvr days R1121A',"'KX30|TPE|YVR':{summer:['23:50','19:45',0,[1,3,5,7],'B789'],winter:['23:50','20:30',0,[1,3,5,7],'B789']}",
   "'KX30|TPE|YVR':{summer:['23:50','19:45',0,[1,3,4,5,7],'B789'],winter:['23:50','20:30',0,[1,3,4,5,7],'B789']}")
RW('kx29 yvr tpe days R1121A',"'KX29|YVR|TPE':{summer:['11:25','15:25',1,[1,2,4,6],'B789'],winter:['11:30','16:15',1,[1,2,4,6],'B789']}",
   "'KX29|YVR|TPE':{summer:['11:25','15:25',1,[1,2,4,5,6],'B789'],winter:['11:30','16:15',1,[1,2,4,5,6],'B789']}")
RW('kx29 yyz tpe days R1121A',"'KX29|YYZ|TPE':{summer:['08:10','15:25',1,[1,2,4,6],'B789'],winter:['08:25','16:15',1,[1,2,4,6],'B789']}",
   "'KX29|YYZ|TPE':{summer:['08:10','15:25',1,[1,2,4,5,6],'B789'],winter:['08:25','16:15',1,[1,2,4,5,6],'B789']}")
RW('kx29 base yyz yvr R1121A','["KX29","YYZ","YVR","08:10","10:10","B789","MTTHS",null,0]','["KX29","YYZ","YVR","08:10","10:10","B789","MTTHFS",null,0]')
RW('kx29 base yvr tpe R1121A','["KX29","YVR","TPE","11:10","15:10","B789","MTTHS",null,1]','["KX29","YVR","TPE","11:10","15:10","B789","MTTHFS",null,1]')
RW('kx29 base yyz tpe R1121A','["KX29","YYZ","TPE","08:10","15:40","B789","MTTHS","YVR",1]','["KX29","YYZ","TPE","08:10","15:40","B789","MTTHFS","YVR",1]')
# P2（使用者：「明年過年農曆價錢有點太誇張的高了吧 大阪來回要5w NTD!!!（好像無論何時都有點太貴）」）
#   實測（1120A）：大阪經濟艙來回最便宜 平日 1.3～1.8 萬、02-04／02-10 春節 5.3 萬；春節那天 E-C 單程 20,022＝平常 5,498 的 3.6 倍（核心期 ×2.5、1/20–2/15 至少 ×2.0、再加台灣春節方向性連假），
#   而且經濟每個方案只配 1/3 座位、模擬訂位從基本先填 → 120 天抽樣 200 班只有 43 班還賣得到基本，旅客看到的最便宜多半是超值（平均單程 11,122）
RW('peak core cny R1121A',"var KGM_PEAK_R928=[{from:'2027-02-01',to:'2027-02-10',mul:2.5,zh:'2027 春節核心期'},{from:'2028-01-22',to:'2028-01-31',mul:2.5,zh:'2028 春節核心期'}];",
   "var KGM_PEAK_R928=[{from:'2027-02-01',to:'2027-02-10',mul:1.6,zh:'2027 春節核心期'},{from:'2028-01-22',to:'2028-01-31',mul:1.6,zh:'2028 春節核心期'}];   /* 1121A P2：2.5 → 1.6 */")
RW('peak cny a R1121A',"if((m===1&&day>=20)||(m===2&&day<=15))mul=Math.max(mul,2.00);","if((m===1&&day>=20)||(m===2&&day<=15))mul=Math.max(mul,1.35);   /* 1121A P2：2.0 → 1.35 */")
RW('peak cny b R1121A',"if((mo===1&&dy>=20)||(mo===2&&dy<=15))m=Math.max(m,2.00);","if((mo===1&&dy>=20)||(mo===2&&dy<=15))m=Math.max(m,1.35);")
RW('peak hol half R1121A',"(_pk929>=1.9?0.5:1)","(_pk929>=1.3?0.5:1)")
RW('eco family sub R1121A',"{Basic:0.85,Value:0.88,Deluxe:0.92}[FARES[code].familyR48]","{Basic:0.74,Value:0.75,Deluxe:0.80}[FARES[code].familyR48]   /* 1121A P2：再降（基本 0.85→0.74、超值 0.88→0.75、豪華 0.92→0.80） */")
# P8（使用者：「codeshare是整條航線所有航班（航線為單位），之前有講過但好向沒修到」）：MKT19 原本逐班列（台北→成田 6 班只有 2 班掛 JL），
#   → 建索引之前先展開：某家夥伴只要掛了某條航線（不分方向）的任何一班，這條航線所有 KGM 自營班（1～3 位數 KX）都掛它，代碼照原本公式（前綴＋基數＋班號）
RW('mkt19 by route R1121A',"  Object.keys(MKT19).forEach(function(al){var m=MKT19[al];m.kx.forEach(function(n){var c=m.pre+(m.base+n),k='KX'+n;(BYKX19[k]=BYKX19[k]||[]).push({al:al,code:c});BYMKT19[c]=k})});",
   "  try{(function(){var L=[].concat(typeof FLIGHTS!=='undefined'?FLIGHTS:[]);function rk(f){return [f.fr,f.to].sort().join('|')}function num(f){return /^KX\\d{1,3}$/.test(String(f&&f.code||''))&&!f.partner?+String(f.code).slice(2):0}\n    var US='ATL BOS DFW DTW EWR HNL IAD IAH JFK LAS LAX ONT ORD PHX SEA SFO',HOME={Etihad:'AUH',Cathay:'HKG',Qantas:'SYD MEL BNE PER ADL CBR OOL CNS DRW',Japan:'NRT HND KIX NGO FUK CTS OKA HIJ HKD KMJ KOJ MYJ OKJ SDJ UKB',American:US,Alaska:US,Iberia:'MAD BCN',Finnair:'HEL',Malaysia:'KUL PEN',Qatar:'DOH'};\n    var RS={};L.forEach(function(f){var n=num(f);if(n)(RS[n]=RS[n]||[]).push(f)});   /* 每個班號的每一列（直飛一列；經停＝兩段＋整段） */\n    Object.keys(MKT19).forEach(function(al){var m=MKT19[al],H=' '+(HOME[al.split(' ')[0]]||'')+' ',R={};\n      m.kx.forEach(function(n){(RS[n]||[]).forEach(function(f){if(f.via||RS[n].length===1||H.indexOf(' '+f.fr+' ')>=0||H.indexOf(' '+f.to+' ')>=0)R[rk(f)]=1})});   /* 夥伴的航線＝它掛的班的整段＋碰到它本國機場的那一段（台北—上海—杜哈只算台北—杜哈，不把台北—上海全掛卡達；台北—雪梨—基督城的台北—雪梨算澳航） */\n      Object.keys(RS).forEach(function(n){n=+n;if(m.kx.indexOf(n)<0&&RS[n].some(function(f){return R[rk(f)]}))m.kx.push(n)})})})()}catch(_){}   /* 1121A P8：夥伴代碼以航線為單位 */\n"
   "  Object.keys(MKT19).forEach(function(al){var m=MKT19[al];m.kx.forEach(function(n){var c=m.pre+(m.base+n),k='KX'+n;(BYKX19[k]=BYKX19[k]||[]).push({al:al,code:c});BYMKT19[c]=k})});")
# Q6（使用者：「AI Simulate的換機型案件要該航班真的有換然後be specific which date and which flight (needs to indicate original aircraft and new aircraft)」）：
#   模擬「非自願降艙（換機）」案件原本隨便挑一班、寫「因換機（座位配置不同）」→ 只挑「當天實際派的機型（kgmDayOf72 的 t）≠ 班表機型、而且實際機型商務艙比較少」的班
#   （當天沒有就往前找 6 天；都沒有就不產生這件），詳情寫日期、班號、航線、原機型→新機型與商務艙席數
RW('k22 invol pick R1121A',"        var x0=list[h%list.length],f=x0.f,rows=[];",
   "        var x0=null,acX121=null;   /* 1121A Q6 */\n        if(sc.t==='invol_downgrade'){var bz121=function(t){var c=((typeof AC!=='undefined'&&AC[t])||{}).cabins||{};return c.biz?(+c.biz.seats||0):0};\n          for(var bk121=0;bk121<7&&!x0;bk121++){var d121=D(T0,sc.d-bk121),l121=[];try{l121=(kgmDayOf72R1006A(d121)||[]).filter(function(x){return x&&x.f&&!x.f.partner&&!x.f.codeshare&&!x.f.via})}catch(_){}\n            var sw121=l121.filter(function(x){var a=x.f.acft,b=x.t;return a&&b&&a!==b&&a!=='EQV'&&bz121(a)>0&&bz121(b)<bz121(a)});\n            if(sw121.length){x0=sw121[h%sw121.length];d=d121;acX121={from:x0.f.acft,to:x0.t,bf:bz121(x0.f.acft),bt:bz121(x0.t)}}}\n          if(!x0)return}\n        else x0=list[h%list.length];\n        var f=x0.f,rows=[];")
RW('k22 invol detail R1121A',"          segment:{code:f.code,fr:f.fr,to:f.to,date:d},detail:sc.det.replace('{tag}',tag),",
   "          segment:{code:f.code,fr:f.fr,to:f.to,date:d},detail:acX121?(d+' '+f.code+' '+f.fr+'→'+f.to+' 原定 '+acX121.from+'（商務艙 '+acX121.bf+' 席）改由 '+acX121.to+'（商務艙 '+acX121.bt+' 席）執飛，商務艙少 '+(acX121.bf-acX121.bt)+' 席；旅客由商務艙非自願降為豪華經濟艙。'):sc.det.replace('{tag}',tag),acChgR1121A:acX121||undefined,")
# ══ 1201A ══
# S4（使用者：「一直跳出圖一這個很煩很醜」圖一＝同一筆 PNR 兩條「取消申請中／撤回取消申請」）：r113 的舊橫幅每次巡邏都依「最後查過的 PNR」（S.mgResult 等存著的值）
#   插在任何頁（首頁、會員、案件查詢都有），r152 又在它的巡邏把它刪掉 → 一直閃、同時兩條。現在 r113 不再插「申請中」這條（由 r152 那條負責，只在行程管理／我的行程），
#   「已永久失效」那條也只在這兩頁；r152 那條改成跟行程卡同寬置中（原本整條貼滿畫面寬）
RW('r113 pend off R1201A',"if(!r||r.status!=='pending'){if(old)old.remove();return}",
   "if(!r||r.status!=='pending'||1){if(old)old.remove();return}   /* 1201A S4：申請中橫幅只由 r152 畫（只在行程管理／我的行程） */")
RW('r113 view only R1201A',"if(!pnr){if(old)old.remove();if(oldv)oldv.remove();return}",
   "if(!pnr||(S.view!=='manage'&&S.view!=='mytrip')){if(old)old.remove();if(oldv)oldv.remove();return}   /* 1201A S4：只在行程管理／我的行程 */")
RW('r152 pend width R1201A',".k152-pend{margin:0 0 16px;border:1px solid #E7D6A8;",".k152-pend{margin:18px auto 0;max-width:1040px;width:calc(100% - 32px);box-sizing:border-box;border:1px solid #E7D6A8;")
# S3：「我的案件」新版面（js/mc1201.js）要用 0920H 閉包裡的篩選／狀態函式 → 匯出，不另寫一套
RW('mc920 export R1201A',"window.kgmOpenMyCaseR920H=function(no){",
   "window.kgmMine920H_R1201A=mine920H;window.kgmDone920H_R1201A=done920H;window.kgmStat920H_R1201A=stat920H;   /* 1201A S3 */\nwindow.kgmOpenMyCaseR920H=function(no){")
# S2：時刻異動可選中停航點（js/st1201.js）—— 航班動態卡片的經停列加「原定直飛」
RW('st1201 card R1201A',"+(f0.partner?'':'<span>'+(Z?'同一架飛機':'Same aircraft')+'</span>')+'</div>'",
   "+(f0.partner?'':'<span>'+(Z?'同一架飛機':'Same aircraft')+'</span>')+(j.stopR1201A?'<span class=\"st1201-o\">'+(Z?'時刻異動・原定直飛 ':'Schedule change · originally nonstop ')+E(j.stopR1201A.fr)+' '+E(j.stopR1201A.sDep)+' → '+E(j.stopR1201A.to)+' '+E(j.stopR1201A.sArr)+'</span>':'')+'</div>'")
# 1201A 第二輪（使用者：「要改喔這樣就要換組員 所以可能也要準備好待命組員」）：搜尋結果那天那班寫經停與新時刻（js/st1201.js kgmStopOfR1201A）
RW('st1201 row 0 R1201A','return`<tr class="fl-row" data-f19="${idx}" style="background:#fff">',
   'const _st12=(!f.via&&window.kgmStopOfR1201A)?window.kgmStopOfR1201A(f,date):null;   /* 1201A 第二輪：那天時刻異動改經停 */\n    return`<tr class="fl-row" data-f19="${idx}" style="background:#fff">')
RW('st1201 row 1 R1201A','letter-spacing:-.02em">${f.dep}</div>',
   'letter-spacing:-.02em">${_st12?_st12.dep:f.dep}</div>')
RW('st1201 row 2 R1201A','<div style="position:absolute;top:5px;left:0;right:0;height:1.5px;background:${f.via?"var(--gold)":"var(--border)"}"></div>',
   '<div style="position:absolute;top:5px;left:0;right:0;height:1.5px;background:${(f.via||_st12)?"var(--gold)":"var(--border)"}"></div>')
RW('st1201 row 3 R1201A','<div style="font-size:9.5px;color:${f.via?"var(--gold)":"var(--sub)"};letter-spacing:.04em">${f.via?(LANG==="en"?"Tech stop":"\\u6280\\u8853\\u7d93\\u505c"):(LANG==="en"?"Non-stop":"\\u76f4\\u98db")}</div>',
   '<div style="font-size:9.5px;color:${(f.via||_st12)?"var(--gold)":"var(--sub)"};letter-spacing:.04em">${f.via?(LANG==="en"?"Tech stop":"\\u6280\\u8853\\u7d93\\u505c"):_st12?((LANG==="en"?"Stop ":"\\u7d93\\u505c ")+_st12.ap):(LANG==="en"?"Non-stop":"\\u76f4\\u98db")}</div>')
RW('st1201 row 4 R1201A','${f.arr}${_ddSup(f,(S.search&&S.search.dep)||todayISO())}</div>',
   '${_st12?(_st12.arr+(_st12.dd>0?\'<sup style="font-size:11px;color:var(--sub)">+\'+_st12.dd+\'</sup>\':\'\')):(f.arr+_ddSup(f,(S.search&&S.search.dep)||todayISO()))}</div>')
RW('st1201 row 5 R1201A','<span>${viaH?(LANG==="en"?"Tech stop ":"\\u6280\\u8853\\u7d93\\u505c ")+CITY(f.via):acNm}</span>',
   '<span>${viaH?(LANG==="en"?"Tech stop ":"\\u6280\\u8853\\u7d93\\u505c ")+CITY(f.via):_st12?(\'<b style="color:#B45309">\'+(LANG==="en"?"Schedule change \\u00b7 stop ":"\\u6642\\u523b\\u7570\\u52d5\\u30fb\\u7d93\\u505c ")+CITY(_st12.ap)+\'</b> \\u00b7 \'+acNm):acNm}</span>')
RW('st1201 row dur R1201A','<div style="font-size:10px;color:var(--sub)">${f.durStr}</div>','<div style="font-size:10px;color:var(--sub)">${_st12?_st12.durStr:f.durStr}</div>')
RW('sc27 hasOv stop R1201A',"try{var s=(S.flightOverrides||{})[code+'_'+date];if(s&&(s.dep||s.arr||/cancel/i.test(String(s.status||''))))return true}catch(_){}return false}",
   "try{var s=(S.flightOverrides||{})[code+'_'+date]||(S.flightOverrides||{})[code+'_'+fr+'_'+to+'_'+date];if(s&&(s.dep||s.arr||s.stopR1201A||/cancel/i.test(String(s.status||''))))return true}catch(_){}return false}   /* 1201A：後台加中停的那一段也算人工改（時刻由 st1201 寫進訂位、通知另外發） */")
# 1201A 第二輪：行程管理行程卡（r217 fixSeg1010A）讀季節時刻 → 那天中停改實際時刻、寫「經停 KIX」
RW('st1201 card 0 R1201A','    if(T){var t=T;try{t=window.kgmSeasonFlightR48?(window.kgmSeasonFlightR48(T,s.date)||T):T}catch(_){}',
   '    if(T){var t=T;try{t=window.kgmSeasonFlightR48?(window.kgmSeasonFlightR48(T,s.date)||T):T}catch(_){}\n      try{var st12=window.kgmStopOfR1201A?window.kgmStopOfR1201A(T,s.date):null;if(st12)t=Object.assign({},t,{dep:st12.dep,arr:st12.arr,dd:st12.dd,stopR1201A:st12.ap})}catch(_){}   /* 1201A：那天時刻異動改經停 → 實際時刻 */')
RW('st1201 card 1 R1201A',"      return Object.assign({},s,{dep:t.dep,arr:t.arr,dd:+t.dd||0,via:t.via||'',f:Object.assign({},f,{dep:t.dep,arr:t.arr,dd:+t.dd||0,dur:dur,durStr:ds,via:t.via||''})})}",
   "      return Object.assign({},s,{dep:t.dep,arr:t.arr,dd:+t.dd||0,via:t.via||'',stopR1201A:t.stopR1201A||'',f:Object.assign({},f,{dep:t.dep,arr:t.arr,dd:+t.dd||0,dur:dur,durStr:ds,via:t.via||''})})}")
RW('st1201 card 2 R1201A','+\'<span class="k217-nonstop">\'+((s.via||f.via)?((Z()?\'經 \':\'VIA \')+E(s.via||f.via)):(Z()?\'直飛\':\'NON-STOP\'))+\'</span>\'',
   '+\'<span class="k217-nonstop">\'+((s.via||f.via)?((Z()?\'經 \':\'VIA \')+E(s.via||f.via)):s.stopR1201A?((Z()?\'經停 \':\'STOP \')+E(s.stopR1201A)):(Z()?\'直飛\':\'NON-STOP\'))+\'</span>\'')
# 1201A（使用者：「bigdeal 也沒有同步到後台」）：資料其實同步了，但後台 BigDeal 一千多組模擬資料依日期分頁、預設收起，會員真的出價的那組很難找 → 有會員出價的組排最前、標「會員出價」
RW('bd real first 0 R1201A',"push({kind:'bigdeal',id:b.id||b.pnr,",
   "push({kind:'bigdeal',realR1201A:!b.demoR922,id:b.id||b.pnr,")
RW('bd real first 1 R1201A','var ks=Object.keys(g).sort(function(a,b){',
   'var ks=Object.keys(g).sort(function(a,b){var ra=g[a].some(function(r){return r&&r.realR1201A}),rb=g[b].some(function(r){return r&&r.realR1201A});if(ra!==rb)return ra?-1:1;   /* 1201A：有會員真的出價的組排最前面 */')
RW('bd real first 2 R1201A',"return '<tr><td>'+e920(kindName[r.kind]||r.kind)+'</td>'",
   'return \'<tr\'+(r.realR1201A?\' class="k1201-real"\':\'\')+\'><td>\'+e920(kindName[r.kind]||r.kind)+(r.realR1201A?\'<i class="k1201-rb">\'+(z920a()?\'會員出價\':\'Member\')+\'</i>\':\'\')+\'</td>\'')
# ══ 1201A 第四輪 C（使用者：「C不能mock」）：組員池每個人的機型族／職級／國籍／泰籍姓名第一次（機隊定案後）看到就固定，人數只增不減（js/cw1201.js，放在組員引擎同一層、pool121 前面）══
RW('cw1201 fn R1201A','function pool121(){',JS('cw1201.js')+'function pool121(){')
RW('cw1201 hook R1201A','  POOL121={pilots:pilots,cabin:cabin,byType:byType};POOLSTAMP=stamp;',
   "  try{fix1201(pilots,cabin,byType)}catch(e){try{console.warn('1201A crewfix',e)}catch(_){}}   /* 1201A：固定每位組員的機型族／職級／國籍 */\n  POOL121={pilots:pilots,cabin:cabin,byType:byType};POOLSTAMP=stamp;")
RW('cw1201 head R1201A','  var want={pilot:Math.max(0,need.pilot-have.pilot),cabin:Math.max(0,need.cabin-have.cabin)};',
   '  var want={pilot:Math.max(0,need.pilot-have.pilot),cabin:Math.max(0,need.cabin-have.cabin)};\n  try{want=head1201(want)}catch(_){}   /* 1201A：人只增不減（含機型族不足招的人） */')
RW('cw1201 names R1201A','function uniq12(list){var used=staffNameSet12(),ren={};list.forEach(function(x){var k=0,nm;do{nm=cap12(nameOf12(x.empId,k++))}while(used[nm.toUpperCase()]&&k<12);','function uniq12(list){var used=staffNameSet12(),ren={},NK={};try{NK=nk1201();list.forEach(function(x){var q=NK[x.empId];if(q!=null)used[cap12(nameOf12(x.empId,q)).toUpperCase()]=1})}catch(_){}   /* 1201A：已定案的組員先保留自己的名字 */\n  list.forEach(function(x){var k=0,nm,q=NK[x.empId];if(q!=null)nm=cap12(nameOf12(x.empId,q));else do{nm=cap12(nameOf12(x.empId,k++))}while(used[nm.toUpperCase()]&&k<12);')
# ══ 1207A ══ 2/1 KX45、2/2 KX29／KX47 機師 0 位（使用者：「你要我修我就修。ok」）：超長程落地休 48 小時之後，onward22「落地日起 3 天內要有同機型族的班飛走」——
#   週一 KX45（ICN→LAS，回程 KX46 二五六日）、週二 KX29（IAD，KX30 一三六）、週二 KX47（PHX，KX48 一三六日）最快第 4 天才有回程 → 有飛過的機師永遠不合格，只能用完全沒飛過的新進虛擬機師（onward22 不檢查他們），
#   每週用掉 9 位，約 7 週用完 → 缺人總在「今天往後第 7～8 週的週一、週二」。→ 照原規則派不滿時，才把這一班的期限放寬到 4 天（組員在外站停到第 4 天飛回程）再挑一次；派得滿的班完全照舊。
RW('onward22 relax R1207A','function onward22(f,date,tpN,a,hm){','var OWX1207=0;function onward22(f,date,tpN,a,hm){\n  if(OWX1207&&!onward22.r7){onward22.r7=1;var o7=OW22,od7=OWD22,s7=[f.ow22d,f.ow22h,f.ow22v];OW22={};OWD22=date;f.ow22d=null;try{return onward22(f,date,tpN,a,hm)}finally{OW22=o7;OWD22=od7;f.ow22d=s7[0];f.ow22h=s7[1];f.ow22v=s7[2];onward22.r7=0}}   /* 1207A：放寬時不用、也不寫快取 */')
RW('onward22 days R1207A','for(var k=ad;k<=ad+3&&!ok;k++){var ix=orig22(D(date,k));','for(var k=ad;k<=ad+(OWX1207?4:3)&&!ok;k++){var ix=orig22(D(date,k));')
RW('onward22 fill R1207A',"if(pilots.length<comp.n)pilots=pilots.concat(choose(f,'pilot',null,comp.n-pilots.length,used,'CRZ'));","if(pilots.length<comp.n)pilots=pilots.concat(choose(f,'pilot',null,comp.n-pilots.length,used,'CRZ'));\n      if(pilots.length<comp.n){OWX1207=1;try{var cp7=pilots.filter(function(p){return p.rank==='CP'}).length,fo7=pilots.filter(function(p){return p.rank==='FO'}).length,wc7=comp.n>=4?2:1;   /* 1207A：派不滿才放寬 onward22 到 4 天，職級照原本順序補 */\n        if(cp7<wc7)pilots=pilots.concat(choose(f,'pilot','CP',Math.min(wc7-cp7,comp.n-pilots.length),used));\n        if(fo7<wc7&&pilots.length<comp.n)pilots=pilots.concat(choose(f,'pilot','FO',Math.min(wc7-fo7,comp.n-pilots.length),used));\n        if(pilots.length<comp.n)pilots=pilots.concat(choose(f,'pilot','FO',comp.n-pilots.length,used,'CRZ'));\n        if(pilots.length<comp.n)pilots=pilots.concat(choose(f,'pilot',null,comp.n-pilots.length,used,'CRZ'))}finally{OWX1207=0}}")
RW('onward22 cabin R1207A',"cabin=pu929.concat(dp929,fa929,up929,more929>0?choose(f,'cabin',null,more929,used):[]);","cabin=pu929.concat(dp929,fa929,up929,more929>0?choose(f,'cabin',null,more929,used):[]);\n      if(cabin.length<cabN){OWX1207=1;try{cabin=cabin.concat(choose(f,'cabin',null,cabN-cabin.length,used))}finally{OWX1207=0}}   /* 1207A：客艙同上 */")
# ══ 1207A 第三輪 ══ 跨分頁吃掉新訂位（tests/bklost2.js：A 新增訂位存檔後 0.5～3 秒內 B 分頁開啟 → A、B 兩邊這筆都不見）：
#   B 開頁時 S 先從儲存區讀入，幾秒後 r229 同步層才記「我看過的版本」基準（BASE／LASTS14）——中間 A 寫入的新內容被記成「看過」，但 S 裡沒有 → B 存檔時不合併直接蓋掉，
#   A 收到事件看到「寫入前內容＝自己最後的內容」就照單全收。→ ① S 讀入之前先記下各份資料的版本號；同步層建基準時版本號變了＝中間有人寫過 → 先把儲存區內容合併進 S。
#   ② 收到「資料跟版本號對不上」的寫入（對方還在開機、同步層還沒裝好時寫的）1.5 秒後還是對不上 → 合併後寫回，不整份照收。
RW('xtab rev0 R1207A',"var _ls0818q={},_ls0818t=null;","var _ls0818q={},_ls0818t=null;\nwindow.__kgmRev0R1207A=(function(){var o={},raw={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('kgmrev:')===0)o[k.slice(7)]=localStorage.getItem(k)||''}Object.keys(o).forEach(function(k){try{raw[k]=localStorage.getItem(k)}catch(_){}})}catch(_){}window.__kgmRaw0R1207A=raw;return o})();   /* 1207A：S 從儲存區讀入之前的各份資料版本號與內容（三方合併的基準；建完基準就丟掉） */")
RW('xtab base merge R1207A',"try{buildMap();Object.keys(MAP).forEach(function(k){BASE[k]=revOf(k);try{last14(k,_get.call(localStorage,k))}catch(_){}})}catch(_){}","try{buildMap();var R0_7=window.__kgmRev0R1207A,W0_7=window.__kgmRaw0R1207A||{},ch7=[],wb7=[];\n    var ids7=function(L){var o={};if(!Array.isArray(L))return null;for(var i=0;i<L.length;i++){var q=idOf(L[i]);if(q==null)return null;o[q]=1}return o};\n    var m3_7=function(mine,base,theirs,d){if(Array.isArray(mine)&&Array.isArray(theirs)){var ti=ids7(theirs),mi=ids7(mine),bi=Array.isArray(base)?ids7(base):{};if(!ti||!mi||!bi)return theirs;var out=theirs.slice();mine.forEach(function(x){var q=idOf(x);if(!ti[q]&&!bi[q])out.push(x)});return out}\n      if(!Array.isArray(mine)&&!Array.isArray(theirs)&&mine&&theirs&&typeof mine==='object'&&typeof theirs==='object'&&(d||0)<2){var o={},b=(base&&typeof base==='object'&&!Array.isArray(base))?base:{};Object.keys(theirs).forEach(function(k){o[k]=(k in mine)?m3_7(mine[k],b[k],theirs[k],(d||0)+1):theirs[k]});Object.keys(mine).forEach(function(k){if(!(k in theirs)&&!(k in b))o[k]=mine[k]});return o}\n      return theirs};   /* 三方合併：對方（儲存區）的新增／修改／刪除都照對方；只有這邊開機後自己新增、基準裡沒有的才保留 */\n    Object.keys(MAP).forEach(function(k){var nowR7='';try{nowR7=_get.call(localStorage,'kgmrev:'+k)||''}catch(_){}\n    if(R0_7&&nowR7&&(R0_7[k]||'')!==nowR7){try{var f=MAP[k];MK14=k;var raw=_get.call(localStorage,k);if(raw!=null){var th=JSON.parse(raw),bs=null;try{if(window.kgmLsUnpackR1012A)th=window.kgmLsUnpackR1012A(k,th)}catch(_){}try{if(W0_7[k]!=null){bs=JSON.parse(W0_7[k]);if(window.kgmLsUnpackR1012A)bs=window.kgmLsUnpackR1012A(k,bs)}}catch(_){bs=null}\n        var one=function(cur,b,t){var nv=m3_7(cur,b,t,0);return nv};\n        if(typeof f==='string'){var nv=one(S[f],bs,th);if(!same(S[f],nv)){S[f]=nv;ch7.push(k)}if(!same(nv,th))wb7.push(k)}\n        else Object.keys(f).forEach(function(part){if(th&&th[part]!==undefined){var nv=one(S[f[part]],bs&&bs[part],th[part]);if(!same(S[f[part]],nv)){S[f[part]]=nv;if(ch7.indexOf(k)<0)ch7.push(k)}if(!same(nv,th[part])&&wb7.indexOf(k)<0)wb7.push(k)}})}}catch(_){}}   /* 1207A：S 讀入之後別的分頁寫過 → 三方合併進來 */\n    BASE[k]=revOf(k);try{last14(k,_get.call(localStorage,k))}catch(_){}});window.__kgmRaw0R1207A=null;window.KGM_XTAB_R1207A={merged:ch7.slice(),wrote:wb7.slice(),at:Date.now()};if(ch7.length||wb7.length)setTimeout(function(){try{if(ch7.length)changed(ch7);wb7.forEach(function(k){write14(k)})}catch(_){}},0)}catch(_){}")
# 1207A 第三輪：原本另外改了「資料跟版本號對不上」的處理（重試後合併），sync14 實測會讓修改被蓋回 → 拿掉，維持原本寫法
RW('xtab early write R1207A',"_ls0818t=setTimeout(function(){\n    _ls0818t=null;\n","_ls0818t=setTimeout(function(){\n    _ls0818t=null;if(!window.kgmSyncMapR1004B){setTimeout(_ls0818flush,700);return}   /* 1207A：跨分頁同步層（r229）還沒裝好之前不寫：開機時讀到的舊資料直接寫回，會蓋掉別的分頁剛新增／刪除的（bklost2／bkdel 實測），寫入也沒有版本號；裝好之後照常寫（會先合併）。關頁前的立即寫入不受影響 */\n")
#   ③ 存檔前／收到事件時發現對方也寫過 → 原本「同一筆以對方為準、我這邊多的加回去」：兩個分頁背景每 1.5 秒都在寫，我剛改的值被對方的舊值蓋掉、對方剛刪的又被加回來（sync14 舊版也會）。
#      → 三方合併，基準＝這個分頁上次看到的內容（LASTS14）：只有我改過用我的、只有對方改過用對方的；我刪的或對方刪的（另一邊沒改）都刪掉；兩邊新增的都留。沒有基準就照原本。
# 1207A 第四輪：機隊每次開頁都換一套（同一個瀏覽器重新整理 43 架不同、連今天的班都換機尾）根因：KX63/64（台北—曼谷—倫敦）、KX75/76（台北—曼谷—巴黎）第一段原始寫 A339，
#   r71 reequip71 逐段判長短程 → 台北—曼谷 3.5 小時判短程改 A339R；r77 repair77「同一趟兩段同機型、以第一段為準」把 A339R 抄到倫敦／巴黎段；兩個都在計時器裡跑、先後不固定 → 整班有時 A339R、有時 B789
#   → 整年機隊排班輸入指紋對不上、每次重排。交付的時刻表 PDF 這四班每段都是 B789 → 寫進 MAP18 釘住（原始碼舊班號 KX62/61/74/73）。
RW('map18 bkk b789 R1207A',"    /* 成田：各班定一型","    /* 1207A：台北—曼谷—倫敦／巴黎（時刻表 PDF 每段 B789）；原本 r71 把台北—曼谷段當短程改 A339R、r77 再抄到續飛段，先後不固定 → 每次開頁機型不同、整年機隊重排 */\n    KX62:'B789',KX61:'B789',KX74:'B789',KX73:'B789',\n    /* 成田：各班定一型")
RW('sig72 skip acftWas R1207A',"return (k==='mixedTypesR136'||k==='acLabelR136'||/^__/.test(k))?undefined:v","return (k==='mixedTypesR136'||k==='acLabelR136'||k==='acftWasR1018A'||/^__/.test(k))?undefined:v")   # 1207A：tf18 釘機型時記的「原本機型」備註有沒有值看時機，不影響排班，不算進整年排班指紋（不然每次開頁指紋不同、整年重排）
RW('xtab merge3 fn R1207A',"  function pull(k,mergeMine){","  function base7(k){try{var R=String(_get.call(localStorage,'kgmrev:'+k)||'').split('|');if(R.length<4||!R[3])return null;var L=H7[k]||[],s=null;for(var i=L.length-1;i>=0;i--){if(L[i].h===R[3]){s=L[i].s;break}}var C7=window.KGM_M3_R1207A||(window.KGM_M3_R1207A={hit:0,miss:0,conf:0});if(s==null){C7.miss++;return null}C7.hit++;   /* 共同祖先＝對方寫入時看到的那一版（版本號第 4 欄的指紋），在這個分頁最近看過／寫過的版本裡找；找不到就照原本合併 */\n    var o=JSON.parse(s);try{if(window.kgmLsUnpackR1012A)o=window.kgmLsUnpackR1012A(k,o)}catch(_){}return o}catch(_){return null}}\n  function m3x7(mine,base,theirs,depth){   /* 1207A：三方合併（基準 base＝這個分頁上次看到的內容） */\n    if(base===undefined||base===null)return merge(mine,theirs,depth);\n    if(Array.isArray(mine)&&Array.isArray(theirs)&&Array.isArray(base)){var M={},B={},T={},ok=true;\n      [[mine,M],[base,B],[theirs,T]].forEach(function(p){p[0].forEach(function(x){var q=idOf(x);if(q==null)ok=false;else p[1][q]=x})});if(!ok)return merge(mine,theirs,depth);\n      var out=[];theirs.forEach(function(t){var q=idOf(t),m=M[q],b=B[q];if(m!==undefined){out.push((b!==undefined&&!same(m,b))?m:t)}else if(b===undefined)out.push(t)});   /* 刪除優先：基準有、我這邊刪了 → 刪（背景模擬每一輪都會改進行中的資料，「修改勝過刪除」會變成永遠刪不掉） */\n      mine.forEach(function(m){var q=idOf(m);if(T[q]!==undefined)return;if(B[q]===undefined)out.push(m)});return out}\n    if(!Array.isArray(mine)&&!Array.isArray(theirs)&&mine&&theirs&&typeof mine==='object'&&typeof theirs==='object'&&(depth||0)<2){var o={},bo=(base&&typeof base==='object'&&!Array.isArray(base))?base:{};\n      Object.keys(theirs).forEach(function(k){if(k in mine)o[k]=m3x7(mine[k],bo[k],theirs[k],(depth||0)+1);else if(!(k in bo)||!same(bo[k],theirs[k]))o[k]=theirs[k]});\n      Object.keys(mine).forEach(function(k){if(k in theirs)return;if(!(k in bo)||!same(mine[k],bo[k]))o[k]=mine[k]});return o}\n    if(Array.isArray(mine)!==Array.isArray(theirs))return theirs;\n    return same(theirs,base)?mine:theirs}\n  function pull(k,mergeMine){")
RW('xtab merge3 str R1207A',"if(typeof f==='string'){var nv=mergeMine?merge(S[f],v):v;if(!same(S[f],nv)){S[f]=nv;ch=true}}","var b7=mergeMine?base7(k):null;if(typeof f==='string'){var nv=mergeMine?m3x7(S[f],b7,v):v;if(!same(S[f],nv)){S[f]=nv;ch=true}}")
RW('xtab merge3 parts R1207A',"else Object.keys(f).forEach(function(part){if(v&&v[part]!==undefined){var nv=mergeMine?merge(S[f[part]],v[part]):v[part];if(!same(S[f[part]],nv)){S[f[part]]=nv;ch=true}}});","else Object.keys(f).forEach(function(part){if(v&&v[part]!==undefined){var nv=mergeMine?m3x7(S[f[part]],b7&&typeof b7==='object'?b7[part]:null,v[part]):v[part];if(!same(S[f[part]],nv)){S[f[part]]=nv;ch=true}}});")
RW('xtab hist last14 R1207A',"function last14(k,s){if(s==null)return;s=String(s);LASTS14[k]=s;var c=LH14[k];if(c&&c.s!==s)delete LH14[k]}","var H7={};function rec7(k,s,h){try{if(s==null||s.length>1500000)return;var L=H7[k]||(H7[k]=[]);if(L.length&&L[L.length-1].s===s)return;L.push({h:h||h14(s),s:s});if(L.length>8)L.shift()}catch(_){}}   /* 1207A：這個分頁最近看過／寫過的 8 個版本（指紋→內容），三方合併找共同祖先用 */\n  function last14(k,s){if(s==null)return;s=String(s);LASTS14[k]=s;var c=LH14[k];if(c&&c.s!==s)delete LH14[k];rec7(k,s)}")
RW('xtab hist write R1207A',"var hv14=h14(v);LH14[k]={s:String(v),h:hv14};LASTS14[k]=String(v);","var hv14=h14(v);LH14[k]={s:String(v),h:hv14};LASTS14[k]=String(v);rec7(k,String(v),hv14);")
# 1207A 第五輪：組員引擎全新瀏覽器每算一天卡 1～2 秒（實測 17 天 choose 第一圈 3,670 萬次，18% 今天已飛、46% 還在休息，都由 eligible 判不合格）。
#   ① 第一圈只走「可能合格」的人：今天已飛的永遠剔除（0922F 一天一班）；還在休息的（ready 晚於報到）先放一邊，等報到時間到了才依原順序插回。
#      一天內 ready 只會變大（派工／DH 調位都往後推），航班依起飛時間排序 → 剔掉的人 eligible 一定判 false，名單與順序跟原本完全相同。
#   ② 當天來回名單（TURN121）在 0922F 之後永遠是空的（篩選條件「今天已飛」與 eligible 第二行「今天已飛就不合格」互斥），不再整串重掃。
#   ③ orig22 同一次 buildDay 裡同一天的航班清單不會變 → 不再每次呼叫 kgmFlightsOnR121（每次都組 267 架指紋字串）。
#   window.KGM_CHK_R1207A=1：新舊算法都跑、結果不同就計數（KGM_CHK_MIS_R1207A／TURN／OX）並用舊結果。
RW('crew act7 fn R1207A',"  var TURN121={};","  var TURN121={},ACT7=new Map(),POS7={},A07=[];\n  function bs7(a,v){var lo=0,hi=a.length;while(lo<hi){var m=(lo+hi)>>1;if(a[m]<v)lo=m+1;else hi=m}return lo}\n  function act7(A,t,rk){   /* 1207A：A 裡職級符合（rk：''＝不限、TRI＝教官、其他＝職級）而且「現在可能合格」的人的位置（依原順序）；今天已飛的派工當下記名剔除（POS7），還在休息的報到時間到了才插回 */\n    if(!A.length)return A07;var M=ACT7.get(A);if(!M){M={};ACT7.set(A,M)}var o=M[rk],i,st,r,h,q;\n    if(!o){o={ac:[],pd:[],p:0,fl:[],gone:{}};for(i=0;i<A.length;i++){q=A[i];if(rk==='TRI'?(q.rank!=='CP'||!q.triR1009A):(rk&&q.rank!==rk))continue;st=DUTY121[q.empId];h=st&&st.days;if(h&&h.length&&h[h.length-1].date===date)continue;(POS7[q.empId]=POS7[q.empId]||[]).push({o:o,i:i});r=st?st.ready:NaN;if(typeof r==='number'&&r===r&&r>t)o.pd.push({i:i,r:r});else o.ac.push(i)}o.pd.sort(function(a,b){return a.r-b.r||a.i-b.i});M[rk]=o}\n    if(o.fl.length){for(i=0;i<o.fl.length;i++){var j=bs7(o.ac,o.fl[i]);if(o.ac[j]===o.fl[i])o.ac.splice(j,1)}o.fl.length=0}\n    if(o.p<o.pd.length&&!(o.pd[o.p].r>t)){var nw=[];while(o.p<o.pd.length&&!(o.pd[o.p].r>t)){var x=o.pd[o.p++].i;if(!o.gone[x])nw.push(x)}\n      if(nw.length>24){nw.sort(function(a,b){return a-b});var m=[],u=0,v=0,a0=o.ac;while(u<a0.length||v<nw.length){if(v>=nw.length||(u<a0.length&&a0[u]<nw[v]))m.push(a0[u++]);else m.push(nw[v++])}o.ac=m}\n      else for(i=0;i<nw.length;i++)o.ac.splice(bs7(o.ac,nw[i]),0,nw[i])}\n    return o.ac;\n  }")
RW('crew act7 flown R1207A',"busy[p.empId]=1;addRoll(p.empId,date,f.block);","busy[p.empId]=1;(function(L7){if(L7)for(var i7=0;i7<L7.length;i7++){L7[i7].o.fl.push(L7[i7].i);L7[i7].o.gone[L7[i7].i]=1}})(POS7[p.empId]);   /* 1207A：今天已飛 → 第一圈名單剔除 */addRoll(p.empId,date,f.block);")
RW('crew act7 loop R1207A',"var _kv22=n*3+12;for(var _s12=0;_s12<_src12.length;_s12++){var _a12=_src12[_s12];for(var _i12=0;_i12<_a12.length;_i12++){var _p12=_a12[_i12];if(rank==='TRI'?(_p12.rank!=='CP'||!_p12.triR1009A):(rank&&_p12.rank!==rank))continue;var _vh22=_p12.virtualR121&&_p12.nat22!=='TH'&&(function(h){return h&&sameCity928(h.at,h.home||'TPE')})(DUTY121[_p12.empId]);if(_vh22&&_kv22<=0)continue;if(!used[_p12.empId]&&eligible(_p12,f,rank)){list.push(_p12);if(_vh22)_kv22--}}}","var _kv22=n*3+12,_t7=f.depUTC-60,_rk7=rank==='TRI'?'TRI':(rank||'');for(var _s12=0;_s12<_src12.length;_s12++){var _a12=_src12[_s12],_ix7=act7(_a12,_t7,_rk7);for(var _i12=0;_i12<_ix7.length;_i12++){var _p12=_a12[_ix7[_i12]],_h7;var _vh22=_p12.virtualR121&&_p12.nat22!=='TH'&&(_h7=DUTY121[_p12.empId])&&sameCity928(_h7.at,_h7.home||'TPE');if(_vh22&&_kv22<=0)continue;if(!used[_p12.empId]&&eligible(_p12,f,rank)){list.push(_p12);if(_vh22)_kv22--}}}   /* 1207A：只走職級符合、可能合格的人（act7），順序與結果不變 */\n    if(window.KGM_CHK_R1207A){var _L7=[],_k7=n*3+12;for(var _s7=0;_s7<_src12.length;_s7++){var _b7=_src12[_s7];for(var _q7=0;_q7<_b7.length;_q7++){var _p7=_b7[_q7];if(rank==='TRI'?(_p7.rank!=='CP'||!_p7.triR1009A):(rank&&_p7.rank!==rank))continue;var _v7=_p7.virtualR121&&_p7.nat22!=='TH'&&(function(h){return h&&sameCity928(h.at,h.home||'TPE')})(DUTY121[_p7.empId]);if(_v7&&_k7<=0)continue;if(!used[_p7.empId]&&eligible(_p7,f,rank)){_L7.push(_p7);if(_v7)_k7--}}}\n      var _C7=window.KGM_CHK_N_R1207A=(window.KGM_CHK_N_R1207A||0)+1;if(_L7.length!==list.length||_L7.some(function(p,i){return p!==list[i]})){window.KGM_CHK_MIS_R1207A=(window.KGM_CHK_MIS_R1207A||0)+1;list=_L7}}")
RW('crew turn skip R1207A',"var turnList=(TURN121[baseKey+'|'+f.fr]||[]).filter(function(p){","var turnList=(window.KGM_CHK_R1207A?(TURN121[baseKey+'|'+f.fr]||[]):[]).filter(function(p){   /* 1207A：0922F 之後永遠是空的（比對模式才掃） */")
RW('crew turn chk R1207A',"      if(turnList.length){\n        turnList.sort(","      if(turnList.length)window.KGM_CHK_TURN_R1207A=(window.KGM_CHK_TURN_R1207A||0)+1;\n      if(turnList.length){\n        turnList.sort(")
RW('crew orig22 ep R1207A',"function orig22(d){var L=window.kgmFlightsOnR121(d),c=OX22[d];if(c&&c.L===L)return c.ix;var ix={};L.forEach(function(g){if(!g.positioning)(ix[g.fr]=ix[g.fr]||[]).push(g)});OX22[d]={L:L,ix:ix};return ix}","function orig22(d){var e7=window.__kgmEp7R1207A,c=OX22[d];if(c&&e7&&c.ep===e7&&!window.KGM_CHK_R1207A)return c.ix;   /* 1207A：同一次 buildDay 裡同一天沿用 */\n  var L=window.kgmFlightsOnR121(d);if(c&&c.L===L){c.ep=e7;return c.ix}if(c&&e7&&c.ep===e7)window.KGM_CHK_OX_R1207A=(window.KGM_CHK_OX_R1207A||0)+1;var ix={};L.forEach(function(g){if(!g.positioning)(ix[g.fr]=ix[g.fr]||[]).push(g)});OX22[d]={L:L,ix:ix,ep:e7};return ix}")
RW('crew buildDay ep R1207A',"function buildDay121(date){","function buildDay121(date){var e7=window.__kgmEp7R1207A,t7=performance.now(),m7=!!MEM121[date];window.__kgmEp7R1207A={};try{return buildDay0R1207A(date)}finally{window.__kgmEp7R1207A=e7;if(!m7){var B7=window.KGM_BD_R1207A||(window.KGM_BD_R1207A={n:0,ms:0,max:0}),d7=performance.now()-t7;B7.n++;B7.ms+=d7;if(d7>B7.max)B7.max=d7}}}   /* 1207A：orig22 每次建班表一個批次 */\nfunction buildDay0R1207A(date){")
# 1207A 第五輪：行程管理每次重畫都先畫舊版版面（MANAGE BOOKING），r217 用 60 毫秒計時器才換成新版 → 背景每次重畫畫面就閃一下舊版（舊版 40 秒 8 次；vfy2d O1 抽到那一瞬間就失敗）。
#   重畫完立刻同步補畫一次（paint 有 data-k217 指紋，已是新版就不動），原本的計時器照舊。
RW('r217 paint sync R1207A',"    [60,260,620,1300].forEach(function(ms){setTimeout(paint,ms)});return r};","    try{paint()}catch(_){}   /* 1207A：同步補畫，不閃舊版 */\n    [60,260,620,1300].forEach(function(ms){setTimeout(paint,ms)});return r};")
# 1207A 第五輪：模擬訂位不寄信的擋板提早到第一段程式（mail120 開頁 6.5 秒才裝，重新整理時 3.5 秒就整批註冊報到提醒；js/ml1207.js）
RW('mail early R1207A',"<script>\n/* 1020A：使用者：「儲存空間滿了","<script>\n"+JS('ml1207.js')+"/* 1020A：使用者：「儲存空間滿了")
# 1207A 第六輪（使用者：「金卡明明可以免費選擇一般座位為什麼還要付錢」）：實測金卡選經濟艙一般／前段／緊急出口／回程段，seatFee 與確認頁加總都是 0；
#   但選位頁「選位費用規則」表寫「基本 Basic 一般座位 付費」、加長座位寫「可以加購 USD 76」，沒說卡等會員免費 → 卡等會員看到的規則改成「您的卡等全部免費」。
#   另外 tierOf 只認 Black／Gold／Silver：會籍積分升等寫進去的 Diamond（鑽石卡）被判成 Bronze → 選位照收（確認頁 NT$630）。會員禮遇卡同樣只認 black。
RW('tierOf diamond R1207A','if(/Black/i.test(l))return "Diamond";','if(/Black|Diamond/i.test(l))return "Diamond";   /* 1207A：鑽石卡（Diamond）原本被判成 Bronze */')
RW('benefit diamond R1207A',"function benefitPanelR(u){var key=/black/i.test(u.level||'')?'Black'","function benefitPanelR(u){var key=/black|diamond/i.test(u.level||'')?'Black'")
RW('seat note elite R1207A',"function feeNoteHTML54(){\n  var zh=Z();","function feeNoteHTML54(){\n  var zh=Z(),el7='';try{var lv7=String((S.user&&S.user.level)||'');if(S.user&&isEliteTier(lv7)){var nm7=lv7.replace(/\\s*Explorer$/i,'')+' Explorer';el7='<div class=\"k54-elite\" style=\"margin:6px 0 8px;padding:8px 10px;border-radius:8px;background:#EAF4EE;border:1px solid #B9D8C6;color:#0B3D2E;font-weight:700\">'+(zh?('您是 '+nm7+' 會員：經濟艙與豪華經濟艙所有座位（一般座位、Front Zone、緊急出口排、加長座位）都免費選位，只有 Sky Couch 另外計價。'):('As a '+nm7+' member you select any Economy or Premium Economy seat free of charge (standard, Front Zone, exit row, extended legroom); only Sky Couch is priced separately.'))+'</div>'}}catch(_){}   /* 1207A：卡等會員選位免費（原本只列一般旅客的收費表） */")
RW('seat note elite2 R1207A',"  return '<div class=\"k54-fee-note\"><b>'+(zh?'選位費用規則':'Seat-selection charges')+'</b><br>'","  if(el7)return '<div class=\"k54-fee-note\"><b>'+(zh?'選位費用規則':'Seat-selection charges')+'</b><br>'+el7+'</div>';   /* 1207A 第七輪（使用者：「選座位時不該加錢的座位就不要顯示加錢」）：卡等會員不列一般旅客的收費表 */\n  return '<div class=\"k54-fee-note\"><b>'+(zh?'選位費用規則':'Seat-selection charges')+'</b><br>'")
RW('k71 elite R1207A',"+'經濟艙旅客可以加購：<b>USD '+usd+'</b>（約 '+fee.toLocaleString()+' 元／人／段）。'","+((function(){try{return S.user&&isEliteTier(S.user.level||'')}catch(_){return false}})()?'<b>您的會員卡等可以免費選</b>。':'經濟艙旅客可以加購：<b>USD '+usd+'</b>（約 '+fee.toLocaleString()+' 元／人／段）。')")
RW('k71 elite en R1207A',"+'can be bought from Economy for <b>USD '+usd+'</b> per person per sector. '","+((function(){try{return S.user&&isEliteTier(S.user.level||'')}catch(_){return false}})()?'are <b>free for your membership tier</b>. ':'can be bought from Economy for <b>USD '+usd+'</b> per person per sector. ')")
# 1207A 第六輪：票價方案卡的「選位」一欄只看方案（基本＝需付費），金卡登入也寫需付費 → 卡等會員寫「免費（會員卡等）」（直飛卡 _seat929、轉機卡 seat）
RW('fare card seat elite R1207A',':_famU==="Deluxe"?(LANG==="en"?"Free (standard + Front Zone)":"免費（一般座位＋Front Zone）")',':(function(){try{return S.user&&isEliteTier(S.user.level||"")}catch(_){return false}})()?(LANG==="en"?"Free (membership tier)":"免費（會員卡等）"):_famU==="Deluxe"?(LANG==="en"?"Free (standard + Front Zone)":"免費（一般座位＋Front Zone）")')
RW('conn card seat elite R1207A','(EN?"Free":"免費"):fam==="Deluxe"?(EN?"Free (standard + Front Zone)":"免費（一般座位＋Front Zone）")','(EN?"Free":"免費"):(function(){try{return S.user&&isEliteTier(S.user.level||"")}catch(_){return false}})()?(EN?"Free (membership tier)":"免費（會員卡等）"):fam==="Deluxe"?(EN?"Free (standard + Front Zone)":"免費（一般座位＋Front Zone）")')
# 1207A 第七輪（使用者：「那選座位時不該加錢的座位就不要顯示加錢」）：卡等會員座位格本來就沒價錢；圖例「[+價格]＝付費座位」、右側「付費座位」色塊、規則收費表、加長座位 USD 價錢都不顯示（Sky Couch 照樣付費、照樣標）
RW('seat legend elite R1207A','${LANG==="en"?"= Emergency exit row  [+price] = paid seat  Sky Couch = window pairs for sleeping":"= 緊急出口排  [+價格] = 付費座位  Sky Couch = 臥式套組座位"}','${(function(){try{return !!(S.user&&isEliteTier(S.user.level||""))}catch(_){return false}})()?(LANG==="en"?"= Emergency exit row  Sky Couch = window pairs for sleeping (priced separately) · Seat selection is free for your membership tier":"= 緊急出口排  Sky Couch = 臥式套組座位（另外計價）・您的會員卡等選位免費"):(LANG==="en"?"= Emergency exit row  [+price] = paid seat  Sky Couch = window pairs for sleeping":"= 緊急出口排  [+價格] = 付費座位  Sky Couch = 臥式套組座位")}')
RW('seat legend2 elite R1207A','<div style="display:flex;align-items:center;gap:4px;margin-bottom:8px"><div class="seat e" style="width:18px;height:18px;border-color:#c1783c;font-size:0;pointer-events:none;flex-shrink:0"></div><span style="color:#c1783c">${LANG==="en"?"Paid seat":"付費座位"}</span></div>','${(function(){try{return !!(S.user&&isEliteTier(S.user.level||""))}catch(_){return false}})()?"":`<div style="display:flex;align-items:center;gap:4px;margin-bottom:8px"><div class="seat e" style="width:18px;height:18px;border-color:#c1783c;font-size:0;pointer-events:none;flex-shrink:0"></div><span style="color:#c1783c">${LANG==="en"?"Paid seat":"付費座位"}</span></div>`}')
# 1207A 第八輪（使用者：「候補頁面要長這樣喔 套上kgm色調」）：哩程升等送出後是候補 → 表格換成「您的航班」兩張航班卡（已確認艙等＋候補艙等，第二張寫候補名單），KGM 綠金色；立即升等成功那頁照舊（js/wl1207.js）
RW('r27 wl fn R1207A',"function upgradeDonePageR27(){",JS('wl1207.js')+"function upgradeDonePageR27(){")
RW('r27 wl cards R1207A',"    +'<table class=\"r27-tbl\">'+head+'<tbody>'+rowsHTMLR27(x)+'</tbody></table>'","    +(x.status==='waitlist'?wlCardsR1207A(x):('<table class=\"r27-tbl\">'+head+'<tbody>'+rowsHTMLR27(x)+'</tbody></table>'))")
RW('r27 wl lead R1207A',"    +'<p class=\"r27-lead\">'+(z()?'您完成的兌換座艙升等訂位如下：':'Your cabin upgrade redemption is confirmed as follows:')+'</p>'","    +'<p class=\"r27-lead\">'+(x.status==='waitlist'?(z()?'您的哩程升等候補已登記，資料如下：':'Your mileage upgrade waitlist request is registered:'):(z()?'您完成的兌換座艙升等訂位如下：':'Your cabin upgrade redemption is confirmed as follows:'))+'</p>'")
# 1207A 第九輪 連帶修：0915A 里程換算（×0.4）本來「只跑一次」，但旗標 S.mileageScaleR913 從來沒存檔 → 每次開頁都再跑；會員有自己的旗標不會重複，
#   可是訂位的 milesDeducted、升等申請、購買里程案件、補登里程每開一次頁就再 ×0.4（實測酬賓票 27,000 → 1,728 → 691，取消退里程照這個數字退）。
#   改成只換算「這一次才換算的會員」名下的紀錄；已經被縮掉的酬賓訂位用付款當時記的 awardBreakdown0815.baseMiles 補回（0915A 之後訂的才補，之前訂的本來就是舊單位）。
RW('mile913 new member R1207A',"    S.users.forEach(function(u){\n      if(!u||u.mileageScaledR913)return;","    var any7=S.users.some(function(x){return x&&x.mileageScaledR913});   /* 1207A：已經有人換算過＝這份資料換算過了，沒旗標的是之後新註冊的會員，只補旗標不再 ×0.4（原本新會員第一次重新整理哩程剩 40%） */\n    S.users.forEach(function(u){\n      if(!u||u.mileageScaledR913)return;\n      if(any7){u.mileageScaledR913=true;return;}")
RW('mile913 conv set R1207A',"u.mileageScaledR913=true;n++;moved+=before-(+u.miles||0);","u.mileageScaledR913=true;n++;moved+=before-(+u.miles||0);conv7[u.id]=1;")
RW('mile913 conv var R1207A',"    var sc=function(v){var x=+v||0;return x?Math.max(0,Math.round(x*K)):0};","    var sc=function(v){var x=+v||0;return x?Math.max(0,Math.round(x*K)):0},conv7={};")
RW('mile913 scope R1207A',"    (S.bookings||[]).forEach(function(b){if(b&&b.milesDeducted)b.milesDeducted=sc(b.milesDeducted)});\n    (S.upgradeReqs||[]).forEach(function(r){if(r&&r.miles)r.miles=sc(r.miles)});\n    (S.milesPurchaseCases0809D||[]).forEach(function(c){if(c&&c.miles)c.miles=sc(c.miles)});\n    (S.retroClaims||[]).forEach(function(c){if(c&&c.miles)c.miles=sc(c.miles)});","    var own7=function(x){if(!x)return '';var id=x.userId||x.uid||x.memberNo||x.memberId||'';if(!id&&x.pnr){var bb=(S.bookings||[]).find(function(q){return q&&q.pnr===x.pnr});id=bb&&bb.userId||''}return String(id)},fix7=0;   /* 1207A：只換算這次才換算的會員名下的紀錄（原本每次開頁都 ×0.4） */\n    (S.bookings||[]).forEach(function(b){if(b&&b.milesDeducted&&conv7[own7(b)])b.milesDeducted=sc(b.milesDeducted)});\n    (S.upgradeReqs||[]).forEach(function(r){if(r&&r.miles&&conv7[own7(r)])r.miles=sc(r.miles)});\n    (S.milesPurchaseCases0809D||[]).forEach(function(c){if(c&&c.miles&&conv7[own7(c)])c.miles=sc(c.miles)});\n    (S.retroClaims||[]).forEach(function(c){if(c&&c.miles&&conv7[own7(c)])c.miles=sc(c.miles)});\n    (S.bookings||[]).forEach(function(b){var ab=b&&b.isAward&&b.awardBreakdown0815,bm=ab&&+ab.baseMiles||0;if(bm>0&&String(b.bookedAt||'').slice(0,10)>='2026-09-15'&&!conv7[own7(b)]&&(+b.milesDeducted||0)<bm){b.milesDeducted=bm;fix7++}});   /* 1207A：已被重複縮小的酬賓訂位補回付款當時的哩程 */\n    if(fix7)window.KGM_MILEFIX_R1207A=fix7;")
# 1207A 第九輪 連帶修：經停航班拆兩段時（電子機票、訂位確認信、升等通知都讀這份）直接拿底表 FLIGHTS 的時刻，沒套季節／人工時刻
#   → KX53 夏季賣 18:45 起飛，電子機票卻寫 22:35。改讀販售查詢 sortedFlights 同一班號的兩段（找不到才用底表）。
RW('phys via season R1207A',"var a=legs.find(function(x){return x.fr===f.fr&&x.to===f.via;}),z=legs.find(function(x){return x.fr===f.via&&x.to===f.to;});","var a=legs.find(function(x){return x.fr===f.fr&&x.to===f.via;}),z=legs.find(function(x){return x.fr===f.via&&x.to===f.to;});\n        try{var sd7=f.date||'',sa7=sd7?(sortedFlights(f.fr,f.via,sd7)||[]).find(function(x){return x&&x.code===f.code&&!x.via}):null,sz7=sa7?(sortedFlights(f.via,f.to,plusDaysK(sd7,+sa7.dd||0))||[]).find(function(x){return x&&x.code===f.code&&!x.via}):null;if(sa7&&sz7){a=sa7;z=sz7}}catch(_){}   /* 1207A：經停兩段讀季節／人工時刻（跟販售查詢同一份） */")
# 1207A 第九輪（使用者附參考圖：「award ticket訂購後手機頁面也長這樣」）：酬賓機票付款完成頁換成「酬賓機票－開票完成」＋打勾方塊＋「您的訂位」航班卡（wl1207.js kgmAwardDoneR1207A）；現金訂位完成頁照舊
# 1207A 第十輪（使用者：「既然TSA可停A339，那你把其中一架(不要跑GMP那個)換成A339」＋選「照舊每天對調」）
#   松山 3 架：A／B 兩架＝1 架 A339R＋1 架 B78X（每天對調，用絕對日期的單雙決定，每天開頁同一天同一機型）；C（金浦）照舊 B78X。
#   A 線＝KX162/161/386/385（舊號；網站 KX163/164/387/388）、B 線＝KX384/383/164/163（網站 KX385/386/165/166）。
#   換機：當月第一次 AB（plan.ab）換 B78X、第二次（plan.ab2）換 A339R；換出去的飛 B 線前三段＋KX167（網站 KX170），接替的飛 KX168（網站 KX169）＋KX163（網站 KX166），都是同機型。
RW('tsa339 type fn R1207A',"function seedTsa72(start,days,planOnly){","/* 1207A：松山 A／B 線每班每天的機型（A339R／B78X），排班與機型查詢共用這一份 */\nwindow.kgmTsaTypeR1207A=function(code,date){\n  var LA={KX162:1,KX161:1,KX386:1,KX385:1},LB={KX384:1,KX383:1,KX164:1,KX163:1},EX={KX168:1,KX167:1};\n  if(!date||!(LA[code]||LB[code]||EX[code]))return null;\n  var m=null;try{m=window.kgmTsaMonthPlanR913&&window.kgmTsaMonthPlanR913(String(date).slice(0,7))}catch(_){}\n  var exR=!!(m&&date===m.ab2),exB=!!(m&&date===m.ab&&!exR);\n  if(EX[code])return exR?'A339R':(exB?'B78X':null);\n  var ev=(Math.floor(Date.parse(date+'T00:00:00Z')/86400000)%2)===0;   /* 雙數日 A339 飛 A 線 */\n  if(LA[code])return exR?'B78X':(exB?'A339R':(ev?'A339R':'B78X'));\n  return exR?'A339R':(exB?'B78X':(ev?'B78X':'A339R'));\n};\nfunction seedTsa72(start,days,planOnly){")
RW('tsa339 fleet R1207A',"  var fleet=[];try{fleet=(tailsFor('B78X')||[]).slice()}catch(_){}\n  fleet=fleet.filter(function(t){return (S.tailStatus||{})[t]!=='maintenance'});\n  if(fleet.length<4)return {assigned:0,total:0,tails:fleet,exchanges:[]};","  var fleet=[];try{fleet=(tailsFor('B78X')||[]).slice()}catch(_){}\n  fleet=fleet.filter(function(t){return (S.tailStatus||{})[t]!=='maintenance'});\n  if(fleet.length<4)return {assigned:0,total:0,tails:fleet,exchanges:[]};\n  var fleetR=[];try{fleetR=(tailsFor('A339R')||[]).slice()}catch(_){}   /* 1207A：A／B 其中一架是 A339R */\n  fleetR=fleetR.filter(function(t){return (S.tailStatus||{})[t]!=='maintenance'});\n  if(fleetR.length<2)return {assigned:0,total:0,tails:fleet,exchanges:[]};")
RW('tsa339 pick R1207A',"  function pickIncoming(date,busy){\n    var free=fleet.filter(","  function pickIncoming(date,busy,pool0){\n    var free=(pool0||fleet).filter(")
RW('tsa339 slots R1207A',"  var ab=[fleet[0],fleet[1]],cTail=fleet[2],assigned=0,ex=[],shortRest=0;","  var ab=[fleetR[0],fleet[1]],cTail=fleet[2],assigned=0,ex=[],shortRest=0;   /* 1207A：ab[0]＝A339R、ab[1]＝B78X（換機只換同機型，位置不變） */")
RW('tsa339 clear R1207A',"  if(!planOnly)fleet.forEach(function(t){S.tailAssign[t]=(S.tailAssign[t]||[]).filter(function(x){return !x.tsaFixedR830})});","  if(!planOnly)fleet.concat(fleetR).forEach(function(t){S.tailAssign[t]=(S.tailAssign[t]||[]).filter(function(x){return !x.tsaFixedR830})});")
RW('tsa339 daily R1207A',"    var aTail=(i%2)?ab[1]:ab[0],bTail=(i%2)?ab[0]:ab[1],abDone=false;","    var ev7=(Math.floor(Date.parse(date+'T00:00:00Z')/86400000)%2)===0;   /* 1207A：每天對調改用絕對日期（跟 kgmTsaTypeR1207A 同一條），機型才不會隨開頁日變 */\n    var aTail=ev7?ab[0]:ab[1],bTail=ev7?ab[1]:ab[0],abDone=false;")
RW('tsa339 exch R1207A',"      var outTail=(wIn(ab[0])<=wIn(ab[1]))?ab[0]:ab[1];\n      var inPick=pickIncoming(date,[ab[0],ab[1],cTail]);","      var mp7=null;try{mp7=window.kgmTsaMonthPlanR913(date.slice(0,7))}catch(_){}\n      var exR7=!!(mp7&&date===mp7.ab2);   /* 1207A：第二次 AB 換 A339R、第一次換 B78X */\n      var outTail=exR7?ab[0]:ab[1];\n      var inPick=pickIncoming(date,[ab[0],ab[1],cTail],exR7?fleetR:fleet);")
RW('tsa339 sort R1207A',"  if(!planOnly)fleet.forEach(function(t){(S.tailAssign[t]||[]).sort(","  if(!planOnly)fleet.concat(fleetR).forEach(function(t){(S.tailAssign[t]||[]).sort(")
RW('tsa339 legs R1207A',"    if(type==='B78X'&&tsaManaged72(r.f,date))return; /* fixed TSA pool is seeded below */","    if(tsaManaged72(r.f,date))return; /* fixed TSA pool is seeded below */   /* 1207A：松山班不分機型（A339R 也是）都由 seedTsa72 排 */")
RW('tsa339 acft R1207A',"      if(tsaCodes[code])return 'B78X';","      if(tsaCodes[code])return (window.kgmTsaTypeR1207A&&window.kgmTsaTypeR1207A(code,date))||'B78X';   /* 1207A：A／B 線 A339R／B78X 每天對調 */")
RW('tsa339 acft ex R1207A',"        if(window.kgmTsaExchangeR830(code,date))return 'B78X';","        if(window.kgmTsaExchangeR830(code,date))return (window.kgmTsaTypeR1207A&&window.kgmTsaTypeR1207A(code,date))||'B78X';   /* 1207A：A339R 換機那天 KX169/170 由 A339R 飛 */")
RW('tsa339 panel title R1207A',"'松山（TSA）B78X 派駐輪替':'Songshan (TSA) B78X rotation'","'松山（TSA）派駐輪替（B78X／A339）':'Songshan (TSA) rotation (B78X / A339)'")
RW('tsa339 panel zh R1207A',"?'依松山派駐規則：同時駐 3 架 B78X（A／B 兩架每天對調、各待約兩個月；C 一架約一個月），以實體航班交接；離開松山後至少 183 天才會再派駐，回到桃園照常飛桃園班表。'","?'依松山派駐規則：同時駐 3 架——A／B 兩架（1 架 A330-900neo（A339）＋1 架 B787-10（B78X））每天對調，C 一架 B78X 固定飛金浦；以實體航班交接（KX168／KX167，A339 換機那天由 A339 飛），換機只換同機型；離開松山後至少 183 天才會再派駐，回到桃園照常飛桃園班表。'")
RW('tsa339 panel en R1207A',"'Songshan posting rules: three B78X at TSA (A/B swap daily, about two months each; C about one month), exchanged on real flights; at least 183 days before a tail returns, and it flies normal Taoyuan schedules in between.'","'Songshan posting rules: three aircraft at TSA: A/B (one A330-900neo (A339) and one B787-10 (B78X)) swap lines daily; C, a B78X, flies the Gimpo line. Exchanged on real flights (KX168/KX167, flown by the A339 on its exchange day), like for like; at least 183 days before a tail returns, and it flies normal Taoyuan schedules in between.'")
RW('tsa339 panel tails R1207A',"+'<div class=\"tails\">'+E(tl.join(' · ')||'—')+'</div>'","+'<div class=\"tails\">'+E(tl.map(function(t7){var y7='';try{y7=_typeOfTail(t7)||''}catch(_){}return t7+(y7==='A339R'?' (A339)':(y7?' ('+y7+')':''))}).join(' · ')||'—')+'</div>'")
RW('tsa339 planned R1207A',"    var planned=f.acft,actual=planned;\n    try{actual=acftOfFlight(f.code,date,f.fr,f.to)||planned}catch(_){}","    var planned=f.acft,actual=planned;\n    try{var tp7=window.kgmTsaTypeR1207A&&window.kgmTsaTypeR1207A(f.code,date);if(tp7)planned=tp7}catch(_){}   /* 1207A：松山 A339／B78X 每天對調是排定的機型，不算機型異動 */\n    try{actual=acftOfFlight(f.code,date,f.fr,f.to)||planned}catch(_){}")
RW('tsa339 r184 count R1207A',"        if(ty==='B78X')byMonth[c][m]=(byMonth[c][m]||0)+1;\n      }\n    });","        if(ty==='B78X'||(ty==='A339R'&&(c==='KX168'||c==='KX167')))byMonth[c][m]=(byMonth[c][m]||0)+1;   /* 1207A：A339R 換機那天也是交換日 */\n      }\n    });")
RW('tsa339 r184 other R1207A',"    var other=Object.keys(types[c]).filter(function(t){return t!=='A21N'&&t!=='B78X'});\n    if(other.length)bad.push(c+' 出現其他機型：'+other.join('/'));","    var other=Object.keys(types[c]).filter(function(t){return t!=='A21N'&&t!=='B78X'&&!(t==='A339R'&&(c==='KX168'||c==='KX167'))});   /* 1207A：松山 A339R 換機那天 KX168／167 由 A339R 飛 */\n    if(other.length)bad.push(c+' 出現其他機型：'+other.join('/'));")
RW('tsa339 lock184 R1207A',"    if(CODES[code])return window.kgmTsaSwapDayR184(code,date)?'B78X':'A21N';","    if(CODES[code])return window.kgmTsaSwapDayR184(code,date)?((window.kgmTsaTypeR1207A&&window.kgmTsaTypeR1207A(code,date))||'B78X'):'A21N';   /* 1207A：A339R 換機那天 KX169／170 是 A339R */")
# ══ 0101A ══（使用者：「不可以！任何要查詢都要姓名+PNR」→ 前台每個用訂位代號查訂位的地方都要「訂位代號＋名＋姓」完全相符，一律走 r23 kgmLookupPnrR23（1004A 行程管理那張卡的同一套比對；錯了只說「資料錯誤」）
RW('pnrname k172 find R0101A',"""  var last=String((document.getElementById('k172last')||{}).value||'').trim().toUpperCase();
  if(!pnr){alert(z()?'請輸入訂位代號。':'Enter a booking reference.');return}
  var b=null;
  try{
    b=(S.bookings||[]).filter(function(x){
      if(!x||String(x.pnr||'').toUpperCase()!==pnr)return false;
      if(!last)return true;
      return (x.paxList||[]).some(function(p){
        return String(p&&p.lastName||'').toUpperCase()===last});
    })[0]||null;
  }catch(_){}
  if(!b){
    var m=document.querySelector('.k172-msg');
    if(m)m.textContent=z()?'查無這筆訂位；請確認訂位代號與姓氏。':'No booking found.';
    else alert(z()?'查無這筆訂位。':'No booking found.');
    return;
  }""","""  var last=String((document.getElementById('k172last')||{}).value||'').trim().toUpperCase();
  var first=String((document.getElementById('k172first')||{}).value||'').trim().toUpperCase();   /* 0101A：訂位代號＋名＋姓都要填、要跟訂位上的旅客完全相同 */
  var m=document.querySelector('.k172-msg');
  if(!pnr||!first||!last){if(m)m.textContent=z()?'請輸入訂位代號與護照上的英文姓名（名、姓）。':'Enter the booking reference and the passenger name as in the passport.';else alert(z()?'請輸入訂位代號與護照上的英文姓名（名、姓）。':'Enter the booking reference and the passenger name.');return}
  var b=null;
  try{var r0=window.kgmLookupPnrR23?window.kgmLookupPnrR23(pnr,first,last):null;b=r0&&r0.ok?r0.booking:null}catch(_){}
  if(!b){
    if(m)m.textContent=z()?'資料錯誤':'Incorrect booking details';
    else alert(z()?'資料錯誤':'Incorrect booking details');
    return;
  }""")
RW('pnrname k172 text R0101A',"""      +'<p>'+(z()?'不需要登入。輸入訂位代號（六碼或八碼）就可以報到、選位、選餐、'
                 +'取得登機證與辦理改退票；加上姓氏可以更快找到。'
                 :'No sign-in needed. Enter your booking reference to manage the trip.')+'</p>'""","""      +'<p>'+(z()?'不需要登入。輸入訂位代號（六碼或八碼）與護照上的英文姓名，就可以報到、選位、選餐、'
                 +'取得登機證與辦理改退票；三項都要跟訂位資料完全相同。'
                 :'No sign-in needed. Enter your booking reference and the passenger name exactly as in the passport.')+'</p>'""")
RW('pnrname k172 fields R0101A',"""        +'<input id="k172last" class="inp" placeholder="'+(z()?'旅客姓氏（選填）':'Last name (optional)')+'" '""","""        +'<input id="k172first" class="inp" placeholder="'+(z()?'名（同護照拼音）':'First name')+'" '
          +'style="text-transform:uppercase" onkeydown="if(event.key===\\'Enter\\')kgmTripFindR172()">'
        +'<input id="k172last" class="inp" placeholder="'+(z()?'姓（同護照拼音）':'Last name')+'" '""")
RW('pnrname r151 find R0101A',"""  var last=String(((document.getElementById('r151Last')||{}).value)||'').trim().toUpperCase();
  if(!pnr){S.lookupErrR151=z()?'請輸入訂位代號。':'Enter your booking reference.';try{render()}catch(_){}return}
  var b=null;
  try{b=(S.bookings||[]).filter(function(x){return String(x.pnr||'').toUpperCase()===pnr})[0]||null}catch(_){}
  if(!b){S.lookupErrR151=z()?'查無此訂位代號，請確認後再試一次。':'No booking found for that reference.';try{render()}catch(_){}return}
  if(last){
    var ok=(b.paxList||[]).some(function(p){
      return String((p&&p.lastName)||'').toUpperCase()===last
          || String((p&&p.name)||'').toUpperCase().indexOf(last)>=0});
    if(!ok){S.lookupErrR151=z()?'姓氏與訂位資料不符。':'The surname does not match this booking.';try{render()}catch(_){}return}
  }""","""  var last=String(((document.getElementById('r151Last')||{}).value)||'').trim().toUpperCase();
  var first=String(((document.getElementById('r151First')||{}).value)||'').trim().toUpperCase();   /* 0101A：訂位代號＋名＋姓都要 */
  if(!pnr||!first||!last){S.lookupErrR151=z()?'請輸入訂位代號與護照上的英文姓名（名、姓）。':'Enter the booking reference and the passenger name.';try{render()}catch(_){}return}
  var b=null;
  try{var r0=window.kgmLookupPnrR23?window.kgmLookupPnrR23(pnr,first,last):null;b=r0&&r0.ok?r0.booking:null}catch(_){}
  if(!b){S.lookupErrR151=z()?'資料錯誤':'Incorrect booking details';try{render()}catch(_){}return}""")
RW('pnrname r151 fields R0101A',"""      +'<label>'+(z()?'旅客姓氏（選填）':'Surname (optional)')+'<input id="r151Last" class="inp" '""","""      +'<label>'+(z()?'名（同護照拼音）':'First name')+'<input id="r151First" class="inp" '
      +'placeholder="'+(z()?'護照上的名':'as shown in your passport')+'" onkeydown="if(event.key===\\'Enter\\')kgmLookupR151()"></label>'
      +'<label>'+(z()?'姓（同護照拼音）':'Surname')+'<input id="r151Last" class="inp" '""")
RW('pnrname r151 text R0101A',"""入訂位代號與旅客姓氏即可查詢、改票、選位與報到 —— 不需要登入會員。'
                :'Enter your booking reference and surname. No member sign-in is required.')""","""入訂位代號與護照上的英文姓名（名、姓）即可查詢、改票、選位與報到 —— 不需要登入會員。'
                :'Enter your booking reference and the passenger name. No member sign-in is required.')""")
RW('pnrname 0812a find R0101A',"""if(!pnr){S.pnrError0812A=z5()?'請輸入訂位代號。':'Enter a booking reference.';render();return;}if(!consent)""","""if(!pnr||!first||!last){S.pnrError0812A=z5()?'請輸入訂位代號與護照上的英文姓名（名、姓）。':'Enter the booking reference and the passenger name.';render();return;}if(!consent)""")
RW('pnrname 0812a nf R0101A',"""if(!b){S.pnrError0812A=z5()?'查無此訂位，請確認 PNR。':'Booking not found. Check the PNR.';S.pnrBooking0812A=null;S.mgResult=null;render();return;}var p=(b.paxList""","""if(!b){S.pnrError0812A=z5()?'資料錯誤':'Incorrect booking details';S.pnrBooking0812A=null;S.mgResult=null;render();return;}var p=(b.paxList""")
RW('pnrname 0812a match R0101A',"""var p=(b.paxList||[{}])[0]||{},okFirst=!first||normName5(p.firstName||p.givenName||'')===normName5(first),okLast=!last||normName5(p.lastName||p.surname||'')===normName5(last);if(!okFirst||!okLast){S.pnrError0812A=z5()?'旅客姓名與訂位資料不符。':'Passenger name does not match the booking.';""","""var r0812=window.kgmLookupPnrR23?window.kgmLookupPnrR23(pnr,first,last):{ok:false};if(!r0812.ok){S.pnrError0812A=z5()?'資料錯誤':'Incorrect booking details';""")
RW('pnrname 0812a ph R0101A',"""placeholder="'+(z5()?'名（同護照拼音，可留空）':'Given name as in passport (optional)')+'"><input id="pnrLast0812a" class="a-field" value="'+e5(S.pnrLast0812A||'')+'" placeholder="'+(z5()?'姓（同護照拼音，可留空）':'Surname as in passport (optional)')+'">""","""placeholder="'+(z5()?'名（同護照拼音）':'Given name as in passport')+'"><input id="pnrLast0812a" class="a-field" value="'+e5(S.pnrLast0812A||'')+'" placeholder="'+(z5()?'姓（同護照拼音）':'Surname as in passport')+'">""")
RW('pnrname k65 find R0101A',"""  var pnr=String(pe&&pe.value||'').toUpperCase().trim(),last=String(le&&le.value||'').trim();
  if(!pnr||!last){st.msg=z()?'請把訂位代號與姓氏都填上。':'Enter both the booking reference and the surname.';return redraw65()}
  var bk=window.kgmFindPnrR65(pnr,last);
  if(!bk){
    st.msg=z()?('查無訂位「'+pnr+'」，請確認代號與姓氏是否與護照相符。')
              :('Booking "'+pnr+'" not found. Check the reference and the surname.');""","""  var pnr=String(pe&&pe.value||'').toUpperCase().trim(),last=String(le&&le.value||'').trim();
  var fe=document.getElementById('k65First'),first=String(fe&&fe.value||'').trim();   /* 0101A：訂位代號＋名＋姓 */
  if(!pnr||!first||!last){st.msg=z()?'請把訂位代號與英文姓名（名、姓）都填上。':'Enter the booking reference and the passenger name.';return redraw65()}
  var bk=null;try{var r0=window.kgmLookupPnrR23?window.kgmLookupPnrR23(pnr,first,last):null;bk=r0&&r0.ok?r0.booking:null}catch(_){}
  if(!bk){
    st.msg=z()?'資料錯誤':'Incorrect booking details';""")
RW('pnrname k65 me R0101A',"""  me65(pnr+' · '+last.toUpperCase());""","""  me65(pnr+' · '+last.toUpperCase()+' / '+first.toUpperCase());""")
RW('pnrname k65 ask R0101A',"""    say65(z()?'好的，我直接幫您預選座位。請輸入訂位代號與旅客姓氏（英文，與護照相同），我先把訂位調出來。'
             :'I can select your seat here. Enter the booking reference and the passenger surname as printed in the passport.');""","""    say65(z()?'好的，我直接幫您預選座位。請輸入訂位代號與旅客英文姓名（名、姓，與護照相同），我先把訂位調出來。'
             :'I can select your seat here. Enter the booking reference and the passenger name as printed in the passport.');""")
RW('pnrname k65 form R0101A',"""    h+='<b>'+(z()?'請輸入訂位代號與旅客姓氏':'Booking reference and surname')+'</b>'
      +'<div class="k65-row">'
      +'<input id="k65Pnr" class="inp" maxlength="8" placeholder="'+(z()?'訂位代號':'Reference')+'" value="'+A(st.pnrTyped||'')+'">'
      +'<input id="k65Last" class="inp" placeholder="'+(z()?'姓氏 (LAST NAME)':'Surname')+'">'""","""    h+='<b>'+(z()?'請輸入訂位代號與旅客英文姓名':'Booking reference and passenger name')+'</b>'
      +'<div class="k65-row">'
      +'<input id="k65Pnr" class="inp" maxlength="8" placeholder="'+(z()?'訂位代號':'Reference')+'" value="'+A(st.pnrTyped||'')+'">'
      +'<input id="k65First" class="inp" placeholder="'+(z()?'名 (FIRST NAME)':'First name')+'">'
      +'<input id="k65Last" class="inp" placeholder="'+(z()?'姓 (LAST NAME)':'Surname')+'">'""")
RW('pnrname irrops nouser R0101A',"(b.irrops.status==='replacement_offered'||b.irrops.status==='refund_pending')&&(!S.user||b.userId===S.user.id);","(b.irrops.status==='replacement_offered'||b.irrops.status==='refund_pending')&&(S.user&&b.userId===S.user.id);   /* 0101A：沒登入不列別人的航班異動 */")
RW('pnrname r18 nouser R0101A',"    return b.status==='confirmed'&&(!S.user||b.userId===S.user.id);\n  });","    return b.status==='confirmed'&&(S.user&&b.userId===S.user.id);   /* 0101A：沒登入不列任何訂位；用訂位代號＋姓名查到的才顯示（S.mtOnly） */\n  });")
RW('pnrname r26 nouser R0101A',"    if(S.mtOnly)return b.pnr===S.mtOnly;\n    return !S.user||b.userId===S.user.id;\n  });","    if(S.mtOnly)return b.pnr===S.mtOnly;\n    return !!S.user&&b.userId===S.user.id;   /* 0101A：沒登入不列任何訂位 */\n  });")
RW('pnrname k172 nouser R0101A',"      if(!b||b.status==='cancelled')return;\n      if(S.user&&b.userId&&b.userId!==S.user.id)return;\n      [b.outF,b.inbF]","      if(!b||b.status==='cancelled')return;\n      if(!S.user||(b.userId&&b.userId!==S.user.id))return;   /* 0101A：沒登入不列 */\n      [b.outF,b.inbF]")
RW('pnrname r173 nouser R0101A',"      if(!b||b.status==='cancelled')return;\n      if(S.user&&b.userId&&b.userId!==S.user.id)return;\n      var segs=[];","      if(!b||b.status==='cancelled')return;\n      if(!S.user||(b.userId&&b.userId!==S.user.id))return;   /* 0101A：沒登入不列 */\n      var segs=[];")
RW('pnrname r60 nouser R0101A',"  var all=(S.bookings||[]).filter(function(b){return b&&b.pnr});\n  if(!S.user)return all;","  var all=(S.bookings||[]).filter(function(b){return b&&b.pnr});\n  if(!S.user)return all.filter(function(b){return S.mtOnly&&b.pnr===S.mtOnly});   /* 0101A：沒登入只列用訂位代號＋姓名查到的那一筆 */")
# 0101A 第三輪（使用者：「兩個都改」）：案件查詢 R84 姓名必填；Residence 同行者代號也要名＋姓
RW('pnrname r84 names R0101A',"  if(!c||(c.first&&fn&&c.first!==fn)||(c.last&&ln&&c.last!==ln)){\n    S._c84err=z()?'查無此案件，或姓名與案件資料不符。':'No case matches that number and name.';","  /* 0101A：案件編號＋名＋姓都要填而且相符（案件上的旅客姓名，或案件訂位上的任一位旅客）；錯了只寫「資料錯誤」 */\n  var nm0101=!!(c&&fn&&ln&&((c.first&&c.last&&c.first===fn&&c.last===ln)||(c.pnr&&window.kgmLookupPnrR23&&window.kgmLookupPnrR23(c.pnr,fn,ln).ok)));\n  if(!c||!nm0101){\n    S._c84err=(!id||!fn||!ln)?(z()?'請輸入案件編號與護照上的英文姓名（名、姓）。':'Enter the case number and the passenger name as in the passport.'):(z()?'資料錯誤':'Incorrect details');")
RW('pnrname res comp args R0101A',"var code=o.code||'',date=o.date||'',pnr=o.pnr||'',companion=o.companionPnr||'';","var code=o.code||'',date=o.date||'',pnr=o.pnr||'',companion=o.companionPnr||'',cFirst0101=String(o.companionFirst||'').trim(),cLast0101=String(o.companionLast||'').trim();")
RW('pnrname res comp verify R0101A',"        var cb=(S.bookings||[]).filter(function(x){\n          return String(x.pnr||'').toUpperCase()===String(companion).toUpperCase()})[0];\n        if(!cb)why=z()?'查無同行者的訂位代號。':'Companion booking not found.';","        /* 0101A：同行者也要訂位代號＋名＋姓完全相符；查無訂位與名字不符一律「同行者資料錯誤」（不透露代號存不存在） */\n        var r0101=(cFirst0101&&cLast0101&&window.kgmLookupPnrR23)?window.kgmLookupPnrR23(companion,cFirst0101,cLast0101):{ok:false};\n        var cb=r0101.ok?r0101.booking:null;\n        if(!cb)why=(cFirst0101&&cLast0101)?(z()?'同行者資料錯誤':'Incorrect companion details'):(z()?'請輸入同行者的訂位代號與護照上的英文姓名（名、姓）。':'Enter the companion booking reference and name as in the passport.');")
RW('pnrname res comp guard R0101A',"companionPnr:(S.residentCompanionR159||'')});","companionPnr:(S.residentCompanionR159||''),companionFirst:(S.residentCompFirstR0101A||''),companionLast:(S.residentCompLastR0101A||'')});")
RW('pnrname res comp setter R0101A',"window.kgmSetResidentCompanionR159=function(v){\n  try{S.residentCompanionR159=String(v||'').trim().toUpperCase();save()}catch(_){}\n};","window.kgmSetResidentCompanionR159=function(v,k){\n  try{if(k==='first'||k==='last'){S[k==='first'?'residentCompFirstR0101A':'residentCompLastR0101A']=String(v||'').trim().toUpperCase();return}   /* 0101A：同行者名、姓 */\n    S.residentCompanionR159=String(v||'').trim().toUpperCase();save()}catch(_){}\n};")
RW('pnrname res comp k159 R0101A','    +\'placeholder="\'+(z()?\'同行者 PNR（選填）\':\'Companion PNR\')+\'" \'\n    +\'value="\'+E((function(){try{return S.residentCompanionR159||\'\'}catch(_){return \'\'}})())+\'" \'\n    +\'oninput="kgmSetResidentCompanionR159(this.value)"></div></li>\'','    +\'placeholder="\'+(z()?\'同行者訂位代號\':\'Companion PNR\')+\'" \'\n    +\'value="\'+E((function(){try{return S.residentCompanionR159||\'\'}catch(_){return \'\'}})())+\'" \'\n    +\'oninput="kgmSetResidentCompanionR159(this.value)">\'\n    +\'<input id="k159cfirst" class="inp" style="height:32px;max-width:170px;text-transform:uppercase" placeholder="\'+(z()?\'同行者名（同護照）\':\'Companion first name\')+\'" value="\'+E(S.residentCompFirstR0101A||\'\')+\'" oninput="kgmSetResidentCompanionR159(this.value,\\\'first\\\')">\'\n    +\'<input id="k159clast" class="inp" style="height:32px;max-width:170px;text-transform:uppercase" placeholder="\'+(z()?\'同行者姓（同護照）\':\'Companion last name\')+\'" value="\'+E(S.residentCompLastR0101A||\'\')+\'" oninput="kgmSetResidentCompanionR159(this.value,\\\'last\\\')">\'\n    +\'</div></li>\'')
RW('pnrname res comp bid R0101A','var e=window.kgmResidentEligibleR159({code:f.code,date:date,pnr:o.pnr,companionPnr:o.companionPnr});','var e=window.kgmResidentEligibleR159({code:f.code,date:date,pnr:o.pnr,companionPnr:o.companionPnr,companionFirst:o.companionFirst,companionLast:o.companionLast});')
RW('pnrname res comp k173 read R0101A',"  var cp=String((document.getElementById('k173pnr')||{}).value||'').trim().toUpperCase();","  var cp=String((document.getElementById('k173pnr')||{}).value||'').trim().toUpperCase();\n  var cpF0101=String((document.getElementById('k173cfirst')||{}).value||'').trim().toUpperCase(),cpL0101=String((document.getElementById('k173clast')||{}).value||'').trim().toUpperCase();")
RW('pnrname res comp k173 pass R0101A',"pnr:seg.pnr||'',companionPnr:cp,","pnr:seg.pnr||'',companionPnr:cp,companionFirst:cpF0101,companionLast:cpL0101,")
RW('pnrname res comp k173 form R0101A','+\'<input id="k173pnr" class="inp" placeholder="\'+(z()?\'選填\':\'optional\')+\'" value="\'+E(fm1006A.pnr||\'\')+\'" oninput="kgmResUpgFormR1006A(\\\'\'+fk1006A+\'\\\',\\\'pnr\\\',this.value)"></label>\'','+\'<input id="k173pnr" class="inp" placeholder="\'+(z()?\'訂位代號\':\'Booking ref\')+\'" value="\'+E(fm1006A.pnr||\'\')+\'" oninput="kgmResUpgFormR1006A(\\\'\'+fk1006A+\'\\\',\\\'pnr\\\',this.value)"></label>\'\n               +\'<label>\'+(z()?\'同行者名（同護照拼音）\':\'Companion first name\')+\'<input id="k173cfirst" class="inp" style="text-transform:uppercase" value="\'+E(fm1006A.cfirst||\'\')+\'" oninput="kgmResUpgFormR1006A(\\\'\'+fk1006A+\'\\\',\\\'cfirst\\\',this.value)"></label>\'\n               +\'<label>\'+(z()?\'同行者姓（同護照拼音）\':\'Companion last name\')+\'<input id="k173clast" class="inp" style="text-transform:uppercase" value="\'+E(fm1006A.clast||\'\')+\'" oninput="kgmResUpgFormR1006A(\\\'\'+fk1006A+\'\\\',\\\'clast\\\',this.value)"></label>\'')
RW('succ award R1207A',"var ticket='';try{ticket=buildTicketHTML(b);}catch(e){}return '<div style=\"max-width:880px;margin:20px auto;padding:0 18px 45px\"><div class=\"card booking-success0809g\">","var ticket='';try{ticket=buildTicketHTML(b);}catch(e){}if(b.isAward&&window.kgmAwardDoneR1207A){var aw7=null;try{aw7=window.kgmAwardDoneR1207A(b,staffVerifyPanelG(b),ticket)}catch(e7){aw7=null}if(aw7)return aw7;}return '<div style=\"max-width:880px;margin:20px auto;padding:0 18px 45px\"><div class=\"card booking-success0809g\">")
RW('cl1201 staff R1201A','  l.sort(function(a,b){return String(a.empId).localeCompare(String(b.empId))});\n  return l;\n}','  try{if(window.kgmCrewPoolAsStaffR1201A)l=l.concat(window.kgmCrewPoolAsStaffR1201A(role,l))}catch(_){}   /* 1201A：組員池每一位都列出來（使用者：「C不能mock」） */\n  l.sort(function(a,b){return String(a.empId).localeCompare(String(b.empId))});\n  return l;\n}')
RW('cl1201 yrs R1201A',"  try{return Math.max(0,Math.floor((Date.now()-Date.parse((s.hireDate||T())+'T00:00:00'))/(365.25*864e5)))}","  try{if(s&&s.yrsR1201A!=null)return s.yrsR1201A;return Math.max(0,Math.floor((Date.now()-Date.parse((s.hireDate||T())+'T00:00:00'))/(365.25*864e5)))}")
RW('cl1201 rows R1201A','    +l.map(function(s){',"    +(function(){var nv0=String(S['crewN'+which+'R1022A']||''),qq0=q.trim().toUpperCase(),m=l.filter(function(s){return (!nv0||natOf196(s.empId)===nv0)&&(!qq0||(String(s.empId||'')+' '+String(s.name||'')).toUpperCase().indexOf(qq0)>=0)});(window.__k196mR1201A=window.__k196mR1201A||{})[which]=m.length;return m.slice(0,100)})().map(function(s){   /* 1201A：3 萬人只畫符合條件的前 100 列（其餘用搜尋；表格列多了版面重算變慢：兩欄 200 列，比原本 436 列少） */")
RW('cl1201 more R1201A','+\'<div class="k196-empty"\'+(l.length?\' hidden\':\'\')+\'>\'','+(function(){var n=(window.__k196mR1201A||{})[which]||0;return \'<div class="k1201-more"\'+(n>100?\'\':\' hidden\')+\'>\'+(z()?(\'符合 \'+n+\' 位，先列前 100 位；請用姓名或員編搜尋找特定的人。\'):(n+\' match; showing the first 100 — search by name or ID.\'))+\'</div>\'})()\n    +\'<div class="k196-empty"\'+(((window.__k196mR1201A||{})[which])?\' hidden\':\'\')+\'>\'')
RW('cl1201 search R1201A','window.kgmCrewSearchR196=function(inp,which){\n  try{',"window.kgmCrewSearchR196=function(inp,which){\n  try{var c0=inp.closest('.k196-col'),si0=c0&&c0.querySelector('input[type=search]'),sn0=c0&&c0.querySelector('select.k22-nat');   /* 1201A：名單只畫前 300 列 → 搜尋從資料重畫表身（輸入框不動，注音不會斷） */\n    if(c0&&si0){S['crewQ'+which+'R196']=si0.value;if(sn0)S['crewN'+which+'R1022A']=sn0.value;var d0=document.createElement('div');d0.innerHTML=colHtml196(which==='P'?'pilot':'cabin','',which);var n0=d0.firstElementChild;\n      var tb=c0.querySelector('tbody'),nb=n0.querySelector('tbody');if(tb&&nb)tb.parentNode.replaceChild(nb,tb);\n      ['.k196-ch em','.k1201-more','.k196-empty'].forEach(function(q){var a=c0.querySelector(q),b=n0.querySelector(q);if(!a||!b)return;a.textContent=b.textContent;a.hidden=b.hidden});\n      var sel=S.crewSelR196||'';[].forEach.call(c0.querySelectorAll('tbody tr[data-emp]'),function(tr){tr.classList.toggle('on',tr.getAttribute('data-emp')===sel)});return}}catch(_){}\n  try{")
RW('cl1201 who R1201A','  try{who=(S.staff||[]).filter(function(s){return s.empId===id})[0]}catch(_){}','  try{who=(S.staff||[]).filter(function(s){return s.empId===id})[0]||(window.kgmCrewWhoR1201A?window.kgmCrewWhoR1201A(id):null)}catch(_){}   /* 1201A：組員池的人也有姓名與職類 */')
RW('auc pend dedupe R1201A',"if(Date.now()-t0929>150){P929.push([f.code,dd,f]);return}","if(Date.now()-t0929>150){var PK=P929.__k1201||(P929.__k1201={}),kk=f.code+'|'+dd;if(!PK[kk]){PK[kk]=1;P929.push([f.code,dd,f])}return}   /* 1201A：排隊不重複（原本每次重畫多排 4,500 筆、越排越長） */")
RW('stx ttl R1201A','  if(hit&&Date.now()-hit.t<4000)return hit.v;','  if(hit&&Date.now()-hit.t<60000)return hit.v;   /* 1201A（後台按鈕卡）：4 秒 → 60 秒；原本這頁點任何東西超過 4 秒就把當天 150 班的候補全部重算（1.3 秒）。訂位數、模擬候補、核准動作都會換鍵或清快取 */')
RW('stx budget R1201A','  return list.map(function(f){return {f:f,p:window.kgmStandbyPlanR1004B(f.code,d,f.fr,f.to)}});',"  var t1201=Date.now(),bud1201=window.__stxBudR1201A,pend1201=0;   /* 1201A：員工票狀態頁打開時同步最多算 150 毫秒，其餘列先寫「計算中」、分批補完再重畫（點下去馬上有反應） */\n  var out1201=list.map(function(f){if(bud1201&&Date.now()-t1201>150){pend1201++;return {f:f,p:null}}return {f:f,p:window.kgmStandbyPlanR1004B(f.code,d,f.fr,f.to)}});\n  if(pend1201&&!window.__stxPendR1201A)window.__stxPendR1201A=setTimeout(function(){window.__stxPendR1201A=0;try{if(S.view==='admin'&&S.adminTab==='stxstatus')render()}catch(_){}},80);\n  return out1201;")
RW('stx page budget R1201A','  var rows=window.kgmStxStatusRowsR1004B(d,fr,to,code);','  window.__stxBudR1201A=1;var rows;try{rows=window.kgmStxStatusRowsR1004B(d,fr,to,code)}finally{window.__stxBudR1201A=0}')
RW('stx pending row R1201A',"    var f=x.f,p=x.p,ac='';try{ac=acftNameOf(Object.assign({},f,{date:d}))}catch(_){ac=f.acft||''}",'    var f=x.f,p=x.p,ac=\'\';if(!p)return \'<tr class="k1201-pend"><td class="k6ss-f"><b>\'+E(f.code)+\'</b><span>\'+E(f.fr)+\' → \'+E(f.to)+\'</span><small>\'+E(f.dep||\'\')+\'</small></td><td colspan="9" style="color:#8A8578;font-size:12px">\'+(z()?\'計算中…\':\'Computing…\')+\'</td></tr>\';   /* 1201A */\n    try{ac=acftNameOf(Object.assign({},f,{date:d}))}catch(_){ac=f.acft||\'\'}')
RW('pair date R1201A','      /* 去程跨日的話，回程掛在抵達那一天 */\n      return {code:pair,date:D9(date,+out.dd||0),fr:back.fr,to:back.to,out:out,back:back};',"      /* 去程跨日的話，回程掛在抵達那一天 */\n      /* 1201A（使用者：「12/07 KX35 換 B789，回程換到 12/07 的而非 12/08」）：KX35 TPE 21:40 → YYZ 23:15 同一天，KX36 YYZ 02:35 是隔天 →\n         不能只看「抵達那一天」：從抵達那天起找回程有飛、而且起飛比去程落地晚 30 分以上的第一天（最多往後 3 天；都用當天的季節時刻） */\n      try{var so=window.kgmSeasonFlightR48?(window.kgmSeasonFlightR48(out,date)||out):out,ad=D9(date,+so.dd||0),ta=_utcOf(ad,so.arr,out.to);\n        for(var k=0;k<=3;k++){var dk=D9(ad,k),sb=window.kgmSeasonFlightR48?(window.kgmSeasonFlightR48(back,dk)||back):back,fl=true;\n          try{fl=!!flyOn(back,new Date(dk+'T00:00:00'))}catch(_){}\n          if(fl&&_utcOf(dk,sb.dep,back.fr)>=ta+30*60000)return {code:pair,date:dk,fr:back.fr,to:back.to,out:out,back:back}}}catch(_){}\n      return {code:pair,date:D9(date,+out.dd||0),fr:back.fr,to:back.to,out:out,back:back};")
RW('fair rot R1201A','Object.keys(newPeople).forEach(function(k){newPeople[k].sort(function(a,b){return a.reserve-b.reserve||String(a.empId).localeCompare(String(b.empId))})});Object.keys(localPeople).forEach(function(k){localPeople[k].sort(function(a,b){return monthLoads[a.empId]-monthLoads[b.empId]})});',"var RL1201={},R10_1201=D(date,-10);people.forEach(function(p){var st=DUTY121[p.empId],n=0;if(st&&st.days)for(var i=st.days.length-1;i>=0&&st.days[i].date>=R10_1201;i--)n++;RL1201[p.empId]=n*100000+(monthLoads[p.empId]||0)*10+(H(p.empId+'|'+date)%1000)/1000});   /* 1201A（使用者：圖三曼谷組員 12/18～12/31 連休兩週「跟其他同仁不公平」→ 選「只要工時公平」）：原本依「這個日曆月」工時排、同分照員編 →\n     月初飛很多的人整個月剩下都排不到（連休兩週）、月初大家都 0 時永遠是員編小的先飛。改成：近 10 天執勤天數少的先，再看本月工時，同分用每天換的雜湊（不固定偏誰）。\n     只改「先判誰」，合不合格（休息、資格、外站回程、國籍）照舊由 eligible 判。 */\n  Object.keys(newPeople).forEach(function(k){newPeople[k].sort(function(a,b){return a.reserve-b.reserve||RL1201[a.empId]-RL1201[b.empId]})});Object.keys(localPeople).forEach(function(k){localPeople[k].sort(function(a,b){return RL1201[a.empId]-RL1201[b.empId]})});")
# ══ 新長程式嵌入 ══
_ch27=open('../1026C/js/ch27.js',encoding='utf-8').read()
RW('r28 embed',_ch27,_ch27+''.join(JS(n) for n in EMB28))
open('p_h_r28.js','w',encoding='utf-8').write('\n'.join(out)+'\n')
print('ops',len(out))
