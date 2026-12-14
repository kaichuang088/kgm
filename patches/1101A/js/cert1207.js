/* ══ 1207A：旅客證明文件（使用者：「也要可以開什麼航段延誤證明 非自願降等 等等等都要」）
   一份清單 kgmPaxCertsR1207A(b)：依訂位每一段（segs7 實體段）＋這張訂位上已經存在的紀錄判斷可以開哪些證明，不另外建資料：
     搭乘證明　　　　：航段已實際抵達、旅客沒有被移出
     航班延誤證明　　：實際出發或抵達比表定晚 15 分以上（已經發生）
     航班取消證明　　：S.flightOverrides 取消，或訂位的 irrops（取消改訂／退費）、被改訂前的原航班（certOrigR1207A）
     航班轉降證明　　：Diverted＋已出發
     時刻異動證明　　：後台人工改時刻（不含系統預估延誤；狀態是 Delayed 的算延誤）或改為經停
     非自願降艙證明　：dhBumpR1007A basic／award／upgrade（組員調位）、compR929 ovbseat（超賣換艙）
     拒絕登機／改搭證明：dhBumpR1007A offload、compR929 ovbflight／rebook／comp
     非自願換座位證明：plMoveR1101A（載重平衡／營運）
     行李延誤（改運）證明：S.bagMovesR1023A（未撤回）
   時刻一律讀 kgmCertTimesR1108B（跟航班動態、原本的航班證明同一份）。
   開立紀錄 S.certLogR1207A（kgm1207_certlog）；證明編號由內容算出（同一份證明編號固定），後台可用編號查驗。
   前台：行程管理／我的行程頁行程卡下方「證明文件」；後台：定位管理頁上方「開立旅客證明」。 */
(function(){
  if(window.__cert1207)return;window.__cert1207=1;
  function z(){try{return typeof LANG==='undefined'||LANG!=='en'}catch(_){return true}}
  function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function T(){try{return todayISO()}catch(_){return new Date().toISOString().slice(0,10)}}
  function mn(t){var p=String(t||'0:0').split(':');return (+p[0]||0)*60+(+p[1]||0)}
  function tz(ap){try{return (typeof TZ!=='undefined'&&TZ[ap]!=null)?TZ[ap]:8}catch(_){return 8}}
  function ep(d,hm,ap,dd){var q=String(d).split('-');return Date.UTC(+q[0],+q[1]-1,+q[2])+(mn(hm)-tz(ap)*60+(+dd||0)*1440)*60000}
  function addD(d,n){try{return addDays(d,n)}catch(_){var x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}}
  function city(ap){try{return CITY(ap)||ap}catch(_){return ap}}
  function h32(s){var x=2166136261;s=String(s);for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0}
  var CZ={First:'頭等艙',Business:'商務艙',Premium:'豪華經濟艙','Premium Economy':'豪華經濟艙',Economy:'經濟艙'};
  function cabOf(c){try{if(FARES[c])return FARES[c].cabin||c}catch(_){}return c||''}
  function cabTxt(c){c=cabOf(c);return (CZ[c]||c||'—')+(CZ[c]?(' '+c):'')}
  function nrm(s){return String(s||'').toUpperCase().replace(/^(MR|MRS|MS|MISS|MSTR|DR)[\s.\/]+|[\s.\/,_-]+(MR|MRS|MS|MISS|MSTR|DR)$/g,'').replace(/[^A-Z0-9一-鿿]/g,'')}
  function paxName(p){if(!p)return '';var l=String(p.lastName||'').trim(),f=String(p.firstName||'').trim();return ((l+'/'+f).replace(/^\/|\/$/g,'')||p.name||'').toUpperCase()+(p.title?(' '+String(p.title).toUpperCase()):'')}
  function paxKey(p){return nrm((p&&(p.lastName||'')+(p.firstName||''))||(p&&p.name)||'')}
  function sameName(a,b){a=nrm(a);b=nrm(b);if(!a||!b)return false;return a===b||a.indexOf(b)>=0||b.indexOf(a)>=0}
  function baseF(code,fr,to){var A=[].concat(typeof FLIGHTS!=='undefined'?FLIGHTS:[],S.customFlights||[]);var hit=null;for(var i=0;i<A.length;i++){var x=A[i];if(!x||x.code!==code||x.via)continue;if(fr&&to&&x.fr===fr&&x.to===to)return x;if(!hit&&(!fr||x.fr===fr))hit=x}return hit}
  function bkOf(p){p=String(p||'').trim().toUpperCase();if(!p)return null;try{if(window.kgmBkPnrR1118A){var x=window.kgmBkPnrR1118A(p);if(Array.isArray(x))x=x[0];if(x)return x}}catch(_){}return (S.bookings||[]).filter(function(b){return b&&String(b.pnr||'').toUpperCase()===p})[0]||null}
  function bCancelled(b){return /cancel|refund/i.test(String(b&&b.status||''))}
  /* 被改訂前的原航班：取消改訂（irropsReplaceBookingSeg0815）會直接蓋掉訂位上的航段 → 蓋之前記一筆 */
  function segF(b,seg){if(!b)return null;if(seg==='out')return b.outF;if(seg==='inb')return b.inbF;if(seg==='out2')return b.outF&&b.outF.connF2;if(seg==='inb2')return b.inbF&&b.inbF.connF2;var m=String(seg).match(/^mc(\d+)(b)?$/);if(m&&b.mcFlights&&b.mcFlights[+m[1]]){var x=b.mcFlights[+m[1]],f=x.f||x;return m[2]?f.connF2:f}return null}
  function wrapRep(){var O=window.irropsReplaceBookingSeg0815;if(typeof O!=='function'||O.__cert1207)return;var w=function(b,seg,nf){try{var o=segF(b,seg);if(o&&o.code&&nf&&(o.code!==nf.code||(o.date&&nf.date&&o.date!==nf.date))){var L=b.certOrigR1207A=b.certOrigR1207A||[];if(!L.some(function(x){return x.code===o.code&&x.date===o.date&&x.fr===o.fr}))L.push({seg:seg,code:o.code,fr:o.fr,to:o.to,date:o.date||'',dep:o.dep||'',arr:o.arr||'',dd:+o.dd||0,newCode:nf.code||'',newDate:nf.date||'',newDep:nf.dep||'',at:new Date().toISOString()})}}catch(_){}return O.apply(this,arguments)};
    try{Object.keys(O).forEach(function(k){if(!(k in w))w[k]=O[k]})}catch(_){}w.__cert1207=1;window.irropsReplaceBookingSeg0815=w;try{irropsReplaceBookingSeg0815=w}catch(_){}}
  wrapRep();[2000,8000,20000].forEach(function(t){setTimeout(wrapRep,t)});
  /* 一段的時刻與狀態 */
  function legInfo(f0,code,date){var f=baseF(code,f0&&f0.fr,f0&&f0.to)||f0;var ct=null;try{if(window.kgmCertTimesR1108B)ct=window.kgmCertTimesR1108B(f,code,date)}catch(_){}
    if(!ct){var O=S.flightOverrides||{},ov=O[code+'_'+f.fr+'_'+f.to+'_'+date]||O[code+'_'+date]||{};ct={f:f,ov:ov,schDep:f.dep,schArr:f.arr,schArrDD:+f.dd||0,actDep:ov.dep||f.dep,actArr:ov.arr||f.arr,actArrDD:(ov.arrDD!=null&&ov.arrDD!=='')?+ov.arrDD:(+f.dd||0)}}
    var F=ct.f||f,ov=ct.ov||{},st=String(ov.status||''),dDD=+ov.depDD||0;
    var sD=ep(date,ct.schDep,F.fr,0),sA=ep(date,ct.schArr,F.to,ct.schArrDD),aD=ep(date,ct.actDep,F.fr,dDD),aA=ep(date,ct.actArr,F.to,ct.actArrDD);
    if(aA<aD)aA+=1440*60000;var now=Date.now();
    var man=!!(ov.dep&&!ov.autoDelayR1023A&&!/^(Cancelled|Diverted)$/.test(st)&&ov.dep!==ct.schDep),stop=(ov.stopR1201A&&ov.stopR1201A.ap)||'';
    return {f:F,ov:ov,ct:ct,code:code,date:date,fr:F.fr,to:F.to,st:st,cancelled:st==='Cancelled',diverted:st==='Diverted',divertTo:ov.divertTo||'',
      sD:sD,sA:sA,aD:aD,aA:aA,depLate:Math.round((aD-sD)/60000),arrLate:Math.round((aA-sA)/60000),departed:aD<=now,arrived:aA<=now,man:man,stop:stop,dDD:dDD,
      remark:[ov.reason,ov.cancelReason,ov.depRemark,ov.arrRemark].filter(Boolean).join('；')}}
  /* 這張訂位上屬於這一段的紀錄 */
  function recsFor(b,s){var out={bump:[],comp:[],move:[],bag:[]},code=s.f.code,date=s.date;
    ((b.dhBumpR1007A)||[]).forEach(function(a){if(a&&a.code===code&&a.date===date&&a.status!=='reverted')out.bump.push(a)});
    ((b.compR929)||[]).forEach(function(c){if(!c)return;var k=c.seg;if(k===s.key||k===s.rootKey||(c.from&&c.from===code+' '+date))out.comp.push(c)});
    ((b.plMoveR1101A)||[]).forEach(function(m,i){if(m&&m.code===code&&m.date===date)out.move.push(Object.assign({idx:i},m))});
    ((S.bagMovesR1023A)||[]).forEach(function(m){if(m&&!m.undone&&m.pnr===b.pnr&&m.code===code&&m.date===date)out.bag.push(m)});
    return out}
  var TY={board:{c:'BD',zh:'搭乘證明',en:'Certificate of Flight Travel'},delay:{c:'DL',zh:'航班延誤證明',en:'Flight Delay Certificate'},cancel:{c:'CX',zh:'航班取消證明',en:'Flight Cancellation Certificate'},
    divert:{c:'DV',zh:'航班轉降證明',en:'Flight Diversion Certificate'},sched:{c:'SC',zh:'時刻異動證明',en:'Schedule Change Certificate'},down:{c:'DG',zh:'非自願降艙證明',en:'Involuntary Downgrade Certificate'},
    deny:{c:'DB',zh:'拒絕登機／非自願改搭證明',en:'Denied Boarding / Involuntary Rebooking Certificate'},seat:{c:'SM',zh:'非自願換座位證明',en:'Involuntary Seat Change Certificate'},bag:{c:'BG',zh:'行李延誤（改運）證明',en:'Delayed Baggage Certificate'}};
  window.KGM_CERT_TYPES_R1207A=TY;
  function certNo(t,pnr,code,date,who,extra){return 'KC'+TY[t].c+'-'+String(date||'').slice(2).replace(/-/g,'')+'-'+String(h32([t,pnr,code,date,nrm(who),extra||''].join('|'))%100000).padStart(5,'0')}
  /* ── 清單 ── */
  window.kgmPaxCertsR1207A=function(b){var out=[];if(!b)return out;var pax=(b.paxList&&b.paxList.length?b.paxList:[{name:(b.name||'')}]),names=pax.map(paxName),gone=bCancelled(b);
    var segs=[];try{segs=(window.segs7?window.segs7(b,true):[])||[]}catch(_){segs=[]}
    if(!segs.length)[['out',b.outF],['inb',b.inbF]].forEach(function(x){if(x[1]&&x[1].code)segs.push({f:x[1],key:x[0],date:x[1].date||(b.search&&b.search.dep)})});
    var seen={};
    function add(t,s,L,who,data){var k=t+'|'+s.f.code+'|'+s.date+'|'+(who||'*')+'|'+(data&&data.k||'');if(seen[k])return;seen[k]=1;
      out.push({t:t,name:z()?TY[t].zh:TY[t].en,pnr:b.pnr,seg:s.key||'',code:s.f.code,date:s.date,fr:L?L.fr:s.f.fr,to:L?L.to:s.f.to,who:who||'',fare:s.c||'',data:data||{},no:certNo(t,b.pnr,s.f.code,s.date,who||names.join(','),data&&data.k)})}
    function each(fn){names.forEach(function(n,i){fn(n,i)})}
    segs.forEach(function(s){if(!s||!s.f||!s.f.code||!s.date)return;var L=legInfo(s.f,s.f.code,s.date),R=recsFor(b,s);
      var off={};R.bump.forEach(function(a){if(a.kind==='offload')names.forEach(function(n){if(sameName(n,a.name))off[n]=1})});
      R.comp.forEach(function(c){if(/^(ovbflight|rebook)$/.test(c.act))names.forEach(function(n){off[n]=1})});
      if(!gone&&!L.cancelled&&L.arrived)each(function(n){if(!off[n])add('board',s,L,n,{L:L})});
      if(!L.cancelled&&L.departed&&(L.depLate>=15||L.arrLate>=15))each(function(n){if(!off[n])add('delay',s,L,n,{L:L})});
      if(L.cancelled)each(function(n){add('cancel',s,L,n,{L:L,irr:(b.irrops&&b.irrops.flight===s.f.code&&b.irrops.date===s.date)?b.irrops:null})});
      if(L.diverted&&L.departed)each(function(n){if(!off[n])add('divert',s,L,n,{L:L})});
      if(!gone&&(L.stop||(L.man&&!/Delayed/i.test(L.st))))each(function(n){add('sched',s,L,n,{L:L})});
      R.bump.forEach(function(a,i){var who=a.name||names[0];if(a.kind==='offload')add('deny',s,L,who,{L:L,bump:a,k:'b'+(a.at||i)});else add('down',s,L,who,{L:L,bump:a,k:'b'+(a.at||i)})});
      R.comp.forEach(function(c,i){if(c.act==='ovbseat')add('down',s,L,names[0],{L:L,comp:c,k:'c'+(c.at||i)});else if(/^(ovbflight|rebook|comp)$/.test(c.act))add('deny',s,L,names.length>1?'':names[0],{L:L,comp:c,k:'c'+(c.at||i)})});
      R.move.forEach(function(m){add('seat',s,L,m.name||names[0],{L:L,move:m,k:'m'+m.idx})});
      R.bag.forEach(function(m){var who=m.name||names[0];add('bag',s,L,who,{L:L,bag:m,k:'g'+(m.id||m.tag||'')})})});
    /* 已經被改訂掉／退費的原航班（訂位上已經不是這一段）→ 取消證明 */
    var orig=[].concat(b.certOrigR1207A||[]);if(b.irrops&&b.irrops.flight&&b.irrops.date)orig.push({code:b.irrops.flight,date:b.irrops.date,irr:b.irrops});
    orig.forEach(function(o){var f=baseF(o.code,o.fr,o.to);if(!f)return;var s={f:f,date:o.date,key:o.seg||'',c:''};var L=legInfo(f,o.code,o.date);
      var irr=o.irr||((b.irrops&&b.irrops.flight===o.code&&b.irrops.date===o.date)?b.irrops:null);
      if(L.cancelled||irr)each(function(n){add('cancel',s,L,n,{L:L,irr:irr,orig:o})})});
    return out};
  /* ── 文件 ── */
  function fmtDT(ms,ap){if(!isFinite(ms))return '—';var d=new Date(ms+tz(ap)*3600000),mo=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getUTCMonth()];
    return String(d.getUTCDate()).padStart(2,'0')+'/'+mo+'/'+d.getUTCFullYear()+' '+String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')}
  function dur(m){m=Math.abs(Math.round(m));var h=Math.floor(m/60),r=m%60;return (h?(h+' 小時 '):'')+r+' 分 / '+(h?(h+'h '):'')+r+'m'}
  function row(l,v){return '<tr><td class="l">'+l+'</td><td>'+v+'</td></tr>'}
  function money(n){return 'NT$'+Number(n||0).toLocaleString()}
  function docHtml(c,b){var t=TY[c.t],L=c.data.L||legInfo(baseF(c.code,c.fr,c.to)||{code:c.code,fr:c.fr,to:c.to},c.code,c.date),D=c.data,h='';
    var who=c.who||((b.paxList||[]).map(paxName).join('、'))||'—';
    var cab=c.fare?cabTxt(c.fare):'';
    var issued=(function(){var d=new Date(),mo=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()];return String(d.getDate()).padStart(2,'0')+'/'+mo+'/'+d.getFullYear()})();
    var rows='';
    rows+=row('旅客姓名 Passenger',E(who));
    rows+=row('訂位代號 Booking Ref.',E(c.pnr)+(b.ticketNumber?('　·　電子機票 E-Ticket '+E(b.ticketNumber)):''));
    rows+=row('航班 Flight',E(c.code)+(L.f&&L.f.acft?('　<span class="m">'+E(L.f.acft)+'</span>'):''));
    rows+=row('出發／抵達 From / To',E(L.fr)+' '+E(city(L.fr))+' → '+E(L.to)+' '+E(city(L.to)));
    if(cab&&c.t!=='down')rows+=row('艙等 Cabin',E(cab));
    var sched=row('表定出發 Scheduled Departure',fmtDT(L.sD,L.fr))+row('表定抵達 Scheduled Arrival',fmtDT(L.sA,L.to));
    var act=row('實際出發 Actual Departure',L.departed?fmtDT(L.aD,L.fr):'—')+row('實際抵達 Actual Arrival',L.arrived&&!L.diverted?fmtDT(L.aA,L.to):'—');
    var body='',note='',stamp='';
    if(c.t==='board'){rows+=sched+act;var seat=(function(){try{var o=(b.seats||{})[c.seg]||{},ids=Object.keys(o).filter(function(k){return o[k]}),i=(b.paxList||[]).map(paxName).indexOf(c.who);return ids[i>=0?i:0]||''}catch(_){return ''}})();
      if(seat)rows+=row('座位 Seat',E(seat));rows+=row('搭乘狀態 Status','已搭乘 Flown');
      body='茲證明上列旅客確實搭乘本公司上列航班。<br>This is to certify that the above passenger travelled on the above KGM Airways flight.'}
    else if(c.t==='delay'){rows+=sched+act;rows+=row('出發延誤 Departure Delay',L.depLate>=1?dur(L.depLate):'—')+row('抵達延誤 Arrival Delay',L.arrLate>=1?dur(L.arrLate):'—');
      body='茲證明上列航班於當日延誤，延誤時間如上。<br>This is to certify that the above flight was delayed as shown.';
      note='延誤定義為實際出發或抵達時間晚於表定 15 分鐘以上；出發以航空器後推（off-block）時間、抵達以停妥（on-block）時間為準。<br>A delay is defined as a departure or arrival 15 minutes or more later than scheduled (off-block / on-block times).'}
    else if(c.t==='cancel'){rows+=sched;var irr=D.irr,o=D.orig,res='';
      if(irr&&irr.status==='refunded')res='已辦理退費 Refunded：'+money(irr.cashRefund)+(irr.milesRefund?('＋'+Number(irr.milesRefund).toLocaleString()+' 哩 miles'):'');
      else if(irr&&irr.replacement&&irr.replacement.code)res='已改訂 Rebooked：'+E(irr.replacement.code)+' '+E(irr.replacement.date||'')+' '+E(irr.replacement.dep||'');
      else if(o&&o.newCode)res='已改訂 Rebooked：'+E(o.newCode)+' '+E(o.newDate||'')+' '+E(o.newDep||'');
      else if(irr&&irr.status)res=E(irr.status);
      if(res)rows+=row('處理方式 Resolution',res);
      if(b.compR1023A&&irr)rows+=row('補償 Compensation',(b.compR1023A.miles?(Number(b.compR1023A.miles).toLocaleString()+' 哩 miles'):'')+(b.compR1023A.voucher?'　餐券 Meal voucher':''));
      body='茲證明上列航班已由本公司取消。<br>This is to certify that the above flight was cancelled by KGM Airways.'}
    else if(c.t==='divert'){rows+=sched+row('實際出發 Actual Departure',fmtDT(L.aD,L.fr))+row('轉降機場 Diverted to',E(L.divertTo||'—')+(L.divertTo?(' '+E(city(L.divertTo))):''));
      body='茲證明上列航班因故轉降至上列機場。<br>This is to certify that the above flight diverted to the airport shown.'}
    else if(c.t==='sched'){var ct=L.ct||{};rows+=row('原表定 Original Schedule',E(ct.schDep||'')+' → '+E(ct.schArr||'')+((+ct.schArrDD)?(' (+'+ct.schArrDD+'d)'):'')+'（當地 local）');
      if(L.man)rows+=row('異動後 Revised Schedule',E(L.ov.dep||'')+(L.dDD?(' (+'+L.dDD+'d)'):'')+(L.ov.arr?(' → '+E(L.ov.arr)+((L.ov.arrDD!=null&&+L.ov.arrDD)?(' (+'+L.ov.arrDD+'d)'):'')):'')+'（當地 local）');
      if(L.stop)rows+=row('經停 Technical Stop',E(L.stop)+' '+E(city(L.stop)));
      body='茲證明上列航班之時刻經本公司異動如上。<br>This is to certify that the schedule of the above flight was changed by KGM Airways as shown.'}
    else if(c.t==='down'){var a=D.bump,cp=D.comp;rows+=sched;
      if(a){rows+=row('原訂艙等 Booked Cabin',E(cabTxt(a.from)))+row('實際艙等 Cabin Flown',E(a.kind==='upgrade'?cabTxt(a.to||'Economy'):cabTxt(a.to))+(a.seat?('　座位 Seat '+E(a.seat)):''));
        rows+=row('原因 Reason',a.kind==='upgrade'?'組員調位需要座位，里程升等取消 Mileage upgrade cancelled (crew positioning)':'組員調位需要座位 Seat required for crew positioning');
        var rf=[];if(a.refund)rf.push('票價差額 Fare difference '+money(a.refund));if(a.miles)rf.push(Number(a.miles).toLocaleString()+' 哩 miles');if(rf.length)rows+=row('退還 Refund',rf.join('；'))}
      else if(cp){rows+=row('原因 Reason','航班超賣，改至其他艙等 Oversale — moved to another cabin')+(cp.seat?row('新座位 New Seat',E(cp.seat)):'');var r2=[];if(cp.amount)r2.push(money(cp.amount));if(cp.miles)r2.push(Number(cp.miles).toLocaleString()+' 哩 miles');if(r2.length)rows+=row('退還／補償 Refund / Compensation',r2.join('；'))}
      body='茲證明上列旅客於上列航班非因個人因素被安排至較原訂為低之艙等。<br>This is to certify that the above passenger was involuntarily downgraded on the above flight.'}
    else if(c.t==='deny'){var a2=D.bump,c2=D.comp;rows+=sched;
      if(a2){rows+=row('原因 Reason','組員調位需要座位，已無其他艙等座位 No seat available (crew positioning)')+row('後續安排 Arrangement','免費改搭其他班次 Free change to another flight')}
      if(c2){rows+=row('原因 Reason',c2.act==='ovbflight'?'航班超賣 Oversale':'地勤作業調整 Ground operations');if(c2.to)rows+=row('改搭 Rebooked to',E(c2.to));
        var r3=[];if(c2.amount)r3.push(money(c2.amount));if(c2.usd)r3.push('USD '+Number(c2.usd).toLocaleString());if(c2.miles)r3.push(Number(c2.miles).toLocaleString()+' 哩 miles');if(c2.meal)r3.push('餐券 Meal voucher');if(c2.hotel)r3.push('住宿 Hotel');if(r3.length)rows+=row('補償 Compensation',r3.join('；'))}
      body='茲證明上列旅客已報到但非因個人因素未能搭乘上列航班。<br>This is to certify that the above passenger was denied boarding on the above flight for reasons not attributable to the passenger.'}
    else if(c.t==='seat'){var m=D.move;rows+=sched+row('原座位 Original Seat',E(m.fromShow||m.from||''))+row('新座位 New Seat',E(m.toShow||m.to||''))+row('原因 Reason',m.reason==='payload'?'載重平衡 Weight and balance':'營運需要 Operational requirement');
      if(m.comp){var r4=[];if(m.comp.miles)r4.push(Number(m.comp.miles).toLocaleString()+' 哩 miles');if(m.comp.usd)r4.push('USD '+m.comp.usd);if(m.comp.refund)r4.push(money(m.comp.refund));if(r4.length)rows+=row('補償 Compensation',r4.join(' / ')+(m.comp.choice?('（已選 chosen：'+E(m.comp.choice)+'）'):''))}
      body='茲證明上列旅客於上列航班之座位非因個人因素被調整。<br>This is to certify that the above passenger\'s seat was changed involuntarily on the above flight.'}
    else if(c.t==='bag'){var g=D.bag;rows+=sched+act+row('行李條 Bag Tag',E(g.tag||'—')+(g.kg?('　'+E(g.kg)+' kg'):''))+row('改由 Forwarded on',E(g.toCode||'')+' '+E(g.toDate||'')+' → '+E(g.to||L.to))+row('原因 Reason','載重限制 Payload restriction');
      body='茲證明上列旅客之托運行李未隨上列航班抵達，已改由上列航班運送。<br>This is to certify that the passenger\'s checked baggage did not arrive on the above flight and was forwarded as shown.'}
    if(L.remark&&c.t!=='board')rows+=row('備註 Remarks',E(L.remark));
    h='<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+E(t.en)+' '+E(c.code)+' '+E(c.date)+'</title><style>'
      +'body{font-family:"Noto Sans TC",Arial,sans-serif;padding:32px;max-width:760px;margin:0 auto;color:#16201c}'
      +'.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #0B3A2E;padding-bottom:12px;margin-bottom:6px}'
      +'.b{font-family:Georgia,serif;font-size:24px;font-weight:900;color:#0B3A2E;letter-spacing:.02em}.b span{color:#B08A3E}.no{text-align:right;font:12px ui-monospace,Menlo,monospace;color:#555}.no b{display:block;font-size:14px;color:#0B3A2E}'
      +'.tt{text-align:center;margin:18px 0 14px}.tt div{font-size:19px;font-weight:800;letter-spacing:.04em}.tt small{display:block;font-size:12px;color:#6b6455;letter-spacing:.12em;text-transform:uppercase;margin-top:3px}'
      +'table{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}td{padding:8px 11px;border:1px solid #d6d1c4;vertical-align:top}td.l{background:#F2F6F3;font-weight:600;width:36%;color:#233}.m{color:#7a7468;font-size:12px}'
      +'.bd{margin:16px 0;font-size:13.5px;line-height:1.8;padding:12px 14px;border-left:4px solid #C9A661;background:#FFFCF3}'
      +'.fine{font-size:10.5px;color:#666;line-height:1.7;margin-top:12px}.sg{display:flex;justify-content:space-between;align-items:flex-end;margin-top:26px}'
      +'.stp{width:132px;height:132px;border:3px double #9B2C2C;border-radius:50%;color:#9B2C2C;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;transform:rotate(-8deg);opacity:.85;font-size:11px;text-align:center;line-height:1.35}.stp b{font-family:Georgia,serif;font-size:15px}'
      +'.ft{display:flex;justify-content:space-between;font-size:10px;color:#888;margin-top:18px;border-top:1px solid #ddd;padding-top:8px}@media print{.pb{display:none}body{padding:0}}'
      +'</style></head><body><div class="pb" style="text-align:center;margin-bottom:14px"><button onclick="window.print()" style="padding:8px 22px;font-size:14px;cursor:pointer">列印 / 存成 PDF　Print / Save PDF</button></div>'
      +'<div class="hd"><div class="b">KGM <span>AIRWAYS</span></div><div class="no">證明編號 Certificate No.<b>'+E(c.no)+'</b>開立日期 Issued '+issued+'</div></div>'
      +'<div class="tt"><div>'+E(t.zh)+'</div><small>'+E(t.en)+'</small></div><table>'+rows+'</table>'
      +'<div class="bd">'+body+'</div>'
      +'<div class="fine">以上時間皆為當地時間。All times are local times.<br>'+(note?(note+'<br>'):'')
      +'本證明僅證明上列事實，不代表本公司承認任何賠償責任；賠償依運送條款及適用法規辦理。This certificate states facts only and does not constitute an admission of liability.<br>'
      +'本證明需搭配電子機票或登機證使用；可憑證明編號向 KGM Airways 查驗。Valid with e-ticket or boarding pass. Verify with KGM Airways by certificate number.</div>'
      +'<div class="sg"><div style="font-size:12px;color:#444">KGM Airways 旅客服務部<br>Customer Relations Department<br><span class="m">本文件由系統開立，毋須簽名 System-issued, no signature required</span></div><div class="stp">KGM AIRWAYS<b>'+E(t.c)+'</b>'+E(c.date)+'</div></div>'
      +'<div class="ft"><span>FORM CED-0031-'+E(t.c)+'</span><span>Rev. 1207A</span></div>'
      +'<scr'+'ipt>window.onload=function(){setTimeout(function(){try{window.print()}catch(e){}},400)}</scr'+'ipt></body></html>';
    return h}
  function log(c,by){try{var L=S.certLogR1207A=Array.isArray(S.certLogR1207A)?S.certLogR1207A:[];var hit=L.filter(function(x){return x&&x.no===c.no})[0],now=new Date().toISOString();
      if(hit){hit.n=(+hit.n||1)+1;hit.last=now;hit.lastBy=by}else{L.unshift({no:c.no,t:c.t,pnr:c.pnr,code:c.code,date:c.date,fr:c.fr,to:c.to,who:c.who,at:now,by:by,n:1});if(L.length>3000)L.length=3000}
      if(typeof save==='function')save()}catch(_){}}
  var LAST={};   /* 畫面上的清單（按鈕用索引取，避免把資料塞進 onclick） */
  window.kgmPaxCertOpenR1207A=function(pnr,i,by){var b=bkOf(pnr);if(!b)return false;var L=LAST[b.pnr]||window.kgmPaxCertsR1207A(b),c=L[+i];if(!c)return false;
    var h=docHtml(c,b);log(c,by||((S.view==='admin'&&S.adminUser)?(S.adminUser.empId||S.adminUser.name||'staff'):'pax'));window.KGM_CERT_LAST_R1207A={no:c.no,t:c.t,html:h};
    try{var w=window.open('','_blank');if(w){w.document.write(h);w.document.close();return true}}catch(_){}
    try{if(typeof _printAsPDF==='function'){_printAsPDF(h,'KGM_'+TY[c.t].c+'_'+c.code+'_'+c.date);return true}}catch(_){}return false};
  window.kgmPaxCertVerifyR1207A=function(no){no=String(no||'').trim().toUpperCase();return ((S.certLogR1207A)||[]).filter(function(x){return x&&x.no===no})[0]||null};
  /* ── 清單畫面（前台、後台共用） ── */
  function listHtml(b,admin){var L=window.kgmPaxCertsR1207A(b);LAST[b.pnr]=L;var Z=z();
    if(!L.length)return '<div class="cert1207-empty">'+(Z?'這張訂位目前沒有可開立的證明。航段抵達後可開「搭乘證明」；航班延誤、取消、轉降、時刻異動，或您被非自願降艙、改搭、換座位、行李改運時，這裡會出現對應的證明。':'No certificates available yet. They appear here after your flight, or when a delay, cancellation, diversion, schedule change, downgrade, denied boarding, seat change or baggage forwarding affects this booking.')+'</div>';
    var by={};L.forEach(function(c,i){var k=c.code+'|'+c.date+'|'+c.fr;(by[k]=by[k]||{c:c,items:[]}).items.push({c:c,i:i})});
    return Object.keys(by).map(function(k){var g=by[k],c=g.c,md=String(c.date).slice(5).replace('-','/');
      return '<div class="cert1207-seg"><div class="cert1207-sh"><b>'+E(c.code)+'</b><span>'+E(md)+'</span><span>'+E(c.fr)+' → '+E(c.to)+'</span></div><div class="cert1207-bt">'
        +g.items.map(function(x){var c2=x.c;return '<button type="button" class="cert1207-b cert1207-'+c2.t+'" onclick="kgmPaxCertOpenR1207A(\''+E(b.pnr)+'\','+x.i+')" title="'+E(c2.no)+'"><b>'+E(c2.name)+'</b>'+(c2.who?('<small>'+E(c2.who)+'</small>'):'')+'</button>'}).join('')+'</div></div>'}).join('')}
  function curPnr(){try{return (S.mgResult&&S.mgResult.pnr)||S.mtOnly||''}catch(_){return ''}}
  function sigOf(b){var L=window.kgmPaxCertsR1207A(b);return L.map(function(c){return c.no}).join(',')+(z()?'z':'e')}
  function front(){try{var app=document.getElementById('app');if(!app)return;var old=app.querySelector('.cert1207-pax'),v=S.view,p=curPnr();
      if(!(v==='manage'||v==='mytrip')||!p){if(old)old.remove();return}var b=bkOf(p);if(!b){if(old)old.remove();return}
      var sig=b.pnr+'|'+sigOf(b);if(old&&old.getAttribute('data-sig')===sig&&old.isConnected)return;
      var d=document.createElement('section');d.className='cert1207 cert1207-pax';d.setAttribute('data-sig',sig);var Z=z();
      d.innerHTML='<div class="cert1207-hd"><span class="cert1207-chip">'+(Z?'證明文件':'CERTIFICATES')+'</span><span class="cert1207-sub">'+(Z?'可列印或存成 PDF，供保險理賠、公司請假或報帳使用':'Print or save as PDF for insurance, employer or expense claims')+'</span></div>'+listHtml(b,false);
      var host=app.querySelector('.k56-trip');if(old)old.remove();
      if(host&&host.parentNode)host.parentNode.insertBefore(d,host.nextSibling);else{var m=app.querySelector('main')||app;m.appendChild(d)}}catch(e){try{console.warn('cert1207 front',e&&e.message)}catch(_){}}}
  /* 後台：定位管理頁上方工具卡（輸入 PNR 或證明編號） */
  var ADQ='';
  window.kgmCertAdminFindR1207A=function(){var i=document.getElementById('cert1207-q');ADQ=i?String(i.value||'').trim().toUpperCase():'';var o=document.querySelector('.cert1207-adm .cert1207-res');if(o)o.innerHTML=admRes();return false};
  function admRes(){var Z=z();if(!ADQ)return '';if(/^KC[A-Z]{2}-/.test(ADQ)){var v=window.kgmPaxCertVerifyR1207A(ADQ);
      return v?('<div class="cert1207-ok">✓ '+(Z?'查驗相符：':'Verified: ')+E((TY[v.t]||{})[Z?'zh':'en']||v.t)+'　'+E(v.code)+' '+E(v.date)+' '+E(v.fr||'')+'→'+E(v.to||'')+'　PNR '+E(v.pnr)+(v.who?('　'+E(v.who)):'')+'　'+(Z?'首次開立 ':'issued ')+E(String(v.at||'').slice(0,16).replace('T',' '))+'（'+E(v.by||'')+'）</div>')
        :('<div class="cert1207-ng">'+(Z?'查無此證明編號（可能不是本公司開立，或尚未開立過）':'No certificate with this number')+'</div>')}
    var b=bkOf(ADQ);if(!b)return '<div class="cert1207-ng">'+(Z?'查無此訂位代號':'Booking not found')+'</div>';
    return '<div class="cert1207-who">PNR <b>'+E(b.pnr)+'</b>　'+E((b.paxList||[]).map(paxName).join('、'))+'</div>'+listHtml(b,true)}
  function admin(){try{if(!(S.view==='admin'&&S.adminAuthed&&S.adminTab==='bookings'))return;var m=document.querySelector('#app .p-admin-main');if(!m)return;var old=m.querySelector('.cert1207-adm');if(old&&old.isConnected)return;
      var Z=z(),d=document.createElement('section');d.className='cert1207 cert1207-adm';
      d.innerHTML='<div class="cert1207-hd"><span class="cert1207-chip">'+(Z?'開立旅客證明':'PASSENGER CERTIFICATES')+'</span><span class="cert1207-sub">'+(Z?'輸入訂位代號開立延誤、取消、轉降、時刻異動、降艙、拒絕登機、換座位、行李、搭乘證明；輸入證明編號（KC…）查驗':'Enter a PNR to issue, or a certificate number (KC…) to verify')+'</span></div>'
        +'<form class="cert1207-f" onsubmit="return kgmCertAdminFindR1207A()"><input id="cert1207-q" class="inp" placeholder="'+(Z?'訂位代號或證明編號':'PNR or certificate no.')+'" value="'+E(ADQ)+'" autocomplete="off"><button type="submit" class="btn btn-sm">'+(Z?'查詢':'Find')+'</button></form><div class="cert1207-res">'+admRes()+'</div>';
      var first=m.firstElementChild;if(first&&first.nextSibling)m.insertBefore(d,first.nextSibling);else m.insertBefore(d,m.firstChild)}catch(e){try{console.warn('cert1207 admin',e&&e.message)}catch(_){}}}
  function tick(){front();admin()}
  window.kgmCertTickR1207A=tick;
  (function hook(){var r0=window.render;if(typeof r0!=='function'||r0.__cert1207){return}var w=function(){var x=r0.apply(this,arguments);try{tick()}catch(_){}return x};try{Object.keys(r0).forEach(function(k){if(!(k in w))w[k]=r0[k]})}catch(_){}w.__cert1207=1;window.render=w;try{render=w}catch(_){}})();
  setInterval(tick,1500);
  try{var cs=document.createElement('style');cs.id='cert1207-css';cs.textContent=''
    +'.cert1207{margin:18px auto 0;max-width:1040px;width:calc(100% - 32px);box-sizing:border-box;border:1px solid #DCE5DF;border-radius:16px;background:#fff;padding:16px 18px;box-shadow:0 6px 18px rgba(11,58,46,.06)}'
    +'.cert1207-adm{width:auto;max-width:none;margin:0 0 18px}'
    +'.cert1207-hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin-bottom:10px}.cert1207-chip{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.12em;padding:3px 11px;border-radius:999px;background:#E9F2ED;color:#0B3A2E;border:1px solid #CFE0D6}'
    +'.cert1207-sub{font-size:12px;color:#6B7069}'
    +'.cert1207-seg{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:10px 0;border-top:1px dashed #E3E0D6}.cert1207-seg:first-of-type{border-top:0}'
    +'.cert1207-sh{display:flex;gap:10px;align-items:baseline;min-width:200px;font-size:13px;color:#33443C}.cert1207-sh b{font:700 14px ui-monospace,Menlo,monospace;color:#0B3A2E}'
    +'.cert1207-bt{display:flex;flex-wrap:wrap;gap:8px}'
    +'.cert1207-b{display:inline-flex;flex-direction:column;align-items:flex-start;gap:1px;border:1px solid #D6CFBC;background:#FFFCF3;border-radius:10px;padding:6px 12px;cursor:pointer;font:inherit;color:#3B3221;text-align:left}'
    +'.cert1207-b b{font-size:12.5px;font-weight:700}.cert1207-b small{font-size:10.5px;color:#7A7468;font-family:ui-monospace,Menlo,monospace}.cert1207-b:hover{border-color:#B08A3E;background:#FBF3DE}'
    +'.cert1207-board{background:#F3F8F5;border-color:#CFE0D6;color:#0B3A2E}.cert1207-cancel,.cert1207-deny,.cert1207-divert{background:#FDF3F2;border-color:#EBC9C5;color:#7E2A22}'
    +'.cert1207-empty{font-size:12.5px;color:#6B7069;line-height:1.7}'
    +'.cert1207-f{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.cert1207-f .inp{max-width:280px;flex:1 1 200px}'
    +'.cert1207-ok{font-size:12.5px;color:#0B5A3A;background:#EEF7F1;border:1px solid #CFE6D7;border-radius:10px;padding:8px 12px}.cert1207-ng{font-size:12.5px;color:#8A2B22;background:#FDF3F2;border:1px solid #EBC9C5;border-radius:10px;padding:8px 12px}'
    +'.cert1207-who{font-size:12.5px;color:#33443C;margin:4px 0 2px}'
    +'@media (max-width:640px){.cert1207{padding:14px}.cert1207-sh{min-width:0}.cert1207-b{flex:1 1 calc(50% - 8px)}}';
    (document.head||document.documentElement).appendChild(cs)}catch(_){}
})();
