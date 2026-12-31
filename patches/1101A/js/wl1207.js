/* ══ 1207A 第八輪（使用者：「候補頁面要長這樣喔 套上kgm色調」，附參考圖：已訂艙等一張航班卡＋候補艙等一張航班卡，第二張底下「您已進入 X 至 Y 航班的候補名單」）══
   只換「哩程升等送出後是候補」那一頁的航班表格（立即升等成功那頁照舊）；會員卡號、訂位代號、哩程、注意事項、按鈕都保留。
   右邊箭頭展開班號／機型／訂位代號（展開狀態放在 S，重畫不會不見）。 */
function wlCab7(c){return z()?({Economy:'經濟艙',Premium:'豪華經濟艙',Business:'商務艙',First:'頭等艙',Resident:'Residence'}[c]||c):({Economy:'Economy',Premium:'Premium Economy',Business:'Business',First:'First',Resident:'Residence'}[c]||c)}
function wlCabKey7(c){return {Economy:'eco',Premium:'prem',Business:'biz',First:'first',Resident:'first'}[c]||'eco'}
function wlDate7(iso){var d=new Date(String(iso||T())+'T12:00:00');if(isNaN(d))return E(iso||'');var w=d.getDay();
  return z()?(d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日 星期'+'日一二三四五六'.charAt(w))
            :(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][w]+', '+d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getFullYear())}
function wlTerm7(code,fr,to){var t='';try{t=String(terminalForFlight({code:code,fr:fr,to:to})||'')}catch(_){t=''}if(!t||t==='-')return '';var m=/(\d+)/.exec(t);
  if(!m&&/^(T\s*)?INT(L|ERNATIONAL)?$/i.test(t.trim()))return z()?'國際線航廈':'International Terminal';   /* 1207A 第九輪：新千歲等寫 INT 的機場 */
  return m?(z()?m[1]+'航廈':'Terminal '+m[1]):t}
function wlFlight7(x){var all=[];try{all=[].concat(FLIGHTS,S.customFlights||[])}catch(_){}return all.filter(function(f){return f&&f.code===x.code&&f.fr===x.fr&&f.to===x.to})[0]||all.filter(function(f){return f&&f.code===x.code})[0]||null}
window.kgmWlToggleR1207A=function(i){S.wlOpenR1207A=S.wlOpenR1207A||{};S.wlOpenR1207A[i]=!S.wlOpenR1207A[i];try{render()}catch(_){}};
/* 1207A 第九輪：航班卡抽成同一個（候補頁、酬賓機票開票完成頁共用，不另做一套）。o.key＝展開狀態的鍵，o.more＝展開內容，o.badge／o.note 可省略 */
function k7wCardR1207A(o){var on=!!(S.wlOpenR1207A||{})[o.key],arg=typeof o.key==='number'?o.key:"'"+o.key+"'";
  return '<article class="k7w-card'+(o.cls?' '+o.cls:'')+'">'
    +'<h3>'+E(cityOf(o.fr))+(z()?' 到 ':' to ')+E(cityOf(o.to))+'</h3><p class="k7w-date">'+wlDate7(o.date)+'</p>'
    +'<div class="k7w-row"><div class="k7w-end"><b>'+E(o.dep)+'</b><span>'+E(o.fr)+'</span>'+(o.tFr?'<small>'+E(o.tFr)+'</small>':'')+'</div>'
    +'<div class="k7w-mid"><em>'+(o.via?(o.viaLbl||(z()?'經停 '+E(cityOf(o.via)):'Via '+E(o.via))):(z()?'直飛':'Nonstop'))+'</em><i></i></div>'
    +'<div class="k7w-end r"><b>'+E(o.arr)+(o.dd?'<sup>+'+E(o.dd)+'</sup>':'')+'</b><span>'+E(o.to)+'</span>'+(o.tTo?'<small>'+E(o.tTo)+'</small>':'')+'</div>'
    +'<button type="button" class="k7w-tg'+(on?' on':'')+'" aria-expanded="'+on+'" aria-label="'+(z()?'航班詳情':'Flight details')+'" onclick="kgmWlToggleR1207A('+arg+')"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>'
    +'<div class="k7w-cab c-'+wlCabKey7(o.cabin)+'">'+E(wlCab7(o.cabin))+(o.badge?'<span'+(o.badge.ok?' class="ok"':'')+'>'+o.badge.t+'</span>':'')+'</div>'
    +(on?(o.more||''):'')
    +(o.note||'')
    +'</article>'}
function wlCardsR1207A(x){
  var cur='Economy';try{cur=(FARES[x.fromClass]||{}).cabin||'Economy'}catch(_){}
  var f=wlFlight7(x)||{},via=f.via||'',ac='';try{ac=acftOfFlight(x.code,x.date)||f.acft||''}catch(_){ac=f.acft||''}var acNm='';try{acNm=(AC[ac]||{}).nm||ac}catch(_){acNm=ac}
  var tFr=wlTerm7(x.code,x.fr,x.to),tTo=wlTerm7(x.code,x.to,x.fr);
  var more='<dl class="k7w-more"><div><dt>'+(z()?'班號':'Flight')+'</dt><dd>'+E(x.code)+'</dd></div><div><dt>'+(z()?'機型':'Aircraft')+'</dt><dd>'+E(acNm||'—')+'</dd></div><div><dt>'+(z()?'訂位代號':'Booking ref.')+'</dt><dd>'+E(x.pnr)+'</dd></div><div><dt>'+(z()?'旅客':'Passengers')+'</dt><dd>'+E(x.pax)+(z()?' 位':'')+'</dd></div></dl>';
  var base={fr:x.fr,to:x.to,date:x.date,dep:x.dep,arr:x.arr,dd:x.dd,tFr:tFr,tTo:tTo,via:via,more:more};
  return '<section class="k7w"><h2>'+(z()?'您的航班':'Your flights')+'</h2><div class="k7w-grid">'
    +k7wCardR1207A(Object.assign({},base,{key:0,cabin:cur,badge:{t:z()?'已確認':'Confirmed',ok:1}}))
    +k7wCardR1207A(Object.assign({},base,{key:1,cabin:x.toCabin,cls:'wait',badge:{t:z()?'候補中':'Waitlisted'},
      note:'<p class="k7w-note"><b>▲</b>'+(z()?'您已進入 '+E(cityOf(x.fr))+' 至 '+E(cityOf(x.to))+' 航班的候補名單':'You are on the waitlist for the '+E(cityOf(x.fr))+' – '+E(cityOf(x.to))+' flight')+'</p>'}))
    +'</div></section>';
}
/* 1207A 第九輪（使用者附參考圖：「award ticket訂購後手機頁面也長這樣」）：酬賓機票付款完成頁＝「酬賓機票－開票完成」＋六個點＋「線上開票完成」＋灰底打勾「您的機票已購買成功！」，
   下面「您的訂位」每個方向一張航班卡（跟候補頁同一個 k7wCardR1207A），箭頭展開「行程明細」（時間軸、班號、營運航空、機型）與「票價規則」（更改／退票／行李）。
   航段讀電子機票同一份 kgmPhysicalSegments0810K；更改／退票費讀實際收費的 changeFeeOf／refundPolicyOf；PNR、使用哩程、按鈕、員工驗證、電子機票收據照舊保留。只有酬賓機票（b.isAward）換，現金訂位完成頁不動。 */
function k7wUtc7(date,time,tz){var d=String(date||''),t=String(time||'').split(':'),g=Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),+t[0]||0,+t[1]||0);if(!tz)return NaN;
  try{var q={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(g)).forEach(function(x){q[x.type]=x.value});
    var loc=Date.UTC(+q.year,+q.month-1,+q.day,(+q.hour)%24,+q.minute);return g-(loc-g)}catch(_){return NaN}}
function k7wDur7(m){m=Math.round(+m);if(!(m>0))return '';var h=Math.floor(m/60),n=m%60;return z()?(h?h+'小時':'')+(n?n+'分':''):(h?h+'h ':'')+(n?n+'m':'').trim()}
function k7wMins7(a,b){var x=k7wUtc7(a.arrDate||a.date,a.arrTime,a.arrTimeZone),y=k7wUtc7(b.date,b.depTime,b.depTimeZone);return (y-x)/60000}
function k7wLegMin7(g){return (k7wUtc7(g.arrDate||g.date,g.arrTime,g.arrTimeZone)-k7wUtc7(g.date,g.depTime,g.depTimeZone))/60000}
function k7wFee7(n,cur,kind){if(n==null||n<0)return z()?(kind==='r'?'不可退票':'不可更改'):'Not allowed';if(!n)return z()?'免費':'Free';try{return fmtAmt(n,cur)}catch(_){return 'NT$'+Number(n).toLocaleString('en-US')}}
window.kgmAwardDoneR1207A=function(b,staffHtml,ticket){
  var segs=[];try{segs=kgmPhysicalSegments0810K(b)||[]}catch(_){segs=[]}if(!segs.length)return null;
  var cur=b.curr||'TWD',groups=[],gk={};
  var pk7='';segs.forEach(function(g){var k=String(g.segmentKey||'out');if(pk7&&(k===pk7+'v'||k===pk7+'2'))k=pk7;else pk7=k;if(!gk[k]){gk[k]=[];groups.push(gk[k])}gk[k].push(g)});   /* 經停（key+v）、轉機（key+2）跟前一段同一張卡 */
  var cards=groups.map(function(L,i){var a=L[0],z2=L[L.length-1],code=a.fareCode||'',fare=(typeof AWARD_FARES!=='undefined'&&AWARD_FARES[code])||FARES[code]||{};
    var tot=k7wUtc7(z2.arrDate||z2.date,z2.arrTime,z2.arrTimeZone)-k7wUtc7(a.date,a.depTime,a.depTimeZone),dd=0;
    try{dd=Math.round((Date.parse((z2.arrDate||z2.date)+'T00:00:00Z')-Date.parse(a.date+'T00:00:00Z'))/864e5)}catch(_){dd=0}
    var tl=L.map(function(g,j){var tF=wlTerm7(g.flight,g.from,g.to),tT=wlTerm7(g.flight,g.to,g.from),op=g.operator||'KGM Airways';
      var lay=j<L.length-1?k7wDur7(k7wMins7(g,L[j+1])):'';
      return '<div class="k7aw-leg"><div class="k7aw-lt">'+E(k7wDur7(k7wLegMin7(g)))+'</div><div class="k7aw-line"><i></i><i></i></div><div class="k7aw-pts">'
        +'<p class="k7aw-pt"><b>'+E(g.depTime)+'　'+E(cityOf(g.from))+'</b><span>'+E(g.from)+(tF?'・'+E(tF):'')+'</span></p>'
        +'<p class="k7aw-pt"><b>'+E(g.arrTime)+(g.dd?'<sup>+'+E(g.dd)+'</sup>':'')+'　'+E(cityOf(g.to))+'</b><span>'+E(g.to)+(tT?'・'+E(tT):'')+'</span></p></div></div>'
        +'<p class="k7aw-fl">'+(z()?'班號：':'Flight: ')+'<b>'+E(g.flight)+'</b><br>'+(z()?'營運航空：':'Operated by: ')+E(op)+(g.operatorFlight?'（'+E(g.operatorFlight)+'）':'')+(g.aircraft?'<br>'+E(g.aircraft):'')+'</p>'
        +(lay?'<p class="k7aw-lay">'+(z()?'於 '+E(cityOf(g.to))+(L[j+1].flight===g.flight?' 經停・停留 ':' 轉機・停留 ')+E(lay):(L[j+1].flight===g.flight?'Stop in ':'Connection in ')+E(cityOf(g.to))+' · '+E(lay))+'</p>':'')});
    var chg=null,ref=null;try{chg=changeFeeOf(code)}catch(_){}try{var rp=refundPolicyOf(code);ref=rp&&rp.allowed===false?-1:(rp?+rp.fee||0:null)}catch(_){}
    var ico=function(d){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'};
    var rules='<ul class="k7aw-rl">'
      +'<li>'+ico('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>')+'<b>'+(z()?'更改':'Change')+'</b><span>'+E(k7wFee7(chg,cur,'c'))+'</span></li>'
      +'<li>'+ico('<path d="M9 14l-5-5 5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>')+'<b>'+(z()?'退票':'Refund')+'</b><span>'+E(k7wFee7(ref,cur,'r'))+'</span></li>'
      +'<li>'+ico('<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v6M12 11v6M15 11v6"/>')+'<b>'+(z()?'行李':'Baggage')+'</b><span>'+E(a.baggage||fare.bag||'—')+'</span></li></ul>';
    var more='<div class="k7aw-more"><div class="k7aw-it"><h4>'+(z()?'行程明細':'Itinerary details')+'</h4>'+(tot>0?'<p class="k7aw-tot">'+(z()?'總飛行時間：':'Total duration: ')+E(k7wDur7(tot/60000))+'</p>':'')+tl.join('')+'</div>'
      +'<div class="k7aw-fr"><h4>'+(z()?'票價規則':'Fare details')+'</h4>'+rules+'</div></div>';
    return k7wCardR1207A({key:'aw'+i,fr:a.from,to:z2.to,date:a.date,dep:a.depTime,arr:z2.arrTime,dd:dd>0?dd:0,tFr:wlTerm7(a.flight,a.from,a.to),tTo:wlTerm7(z2.flight,z2.to,z2.from),
      via:L.length>1?L[0].to:'',viaLbl:L.length>1&&L[1].flight!==a.flight?(z()?'轉機 '+E(cityOf(L[0].to)):'Connect '+E(L[0].to)):'',cabin:a.cabin||fare.cabin||'Economy',more:more})});
  var dots='';for(var k=0;k<6;k++)dots+=(k?'<i class="k7aw-dl"></i>':'')+'<i class="k7aw-dt"></i>';
  var used=+b.milesDeducted||0;
  return '<div class="k7aw">'
    +'<style>.step-bar{display:none!important}</style>'   /* 1207A：只在這頁存在（不用 #app:has()，整個 #app 每次變動都要重算） */
    +'<h1 class="k7aw-h">'+(z()?'酬賓機票－開票完成':'Award Ticket – Ticketing Completed')+'</h1>'
    +'<div class="k7aw-dots" aria-hidden="true">'+dots+'</div><p class="k7aw-sub">'+(z()?'線上開票完成':'Online ticketing completed')+'</p>'
    +'<div class="k7aw-ok"><svg class="k7aw-ck" viewBox="0 0 64 64" width="72" height="72" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" stroke-width="5"/><path d="M19 33l9 9 17-18" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    +'<p class="k7aw-okt">'+(z()?'您的機票已購買成功！':'Your ticket purchase was successful!')+'</p>'
    +'<p class="k7aw-meta"><span>'+(z()?'訂位代號':'Booking ref.')+' <b>'+E(b.pnr)+'</b></span>'+(used?'<span>'+(z()?'使用哩程 ':'Miles used ')+'<b>'+used.toLocaleString('en-US')+(z()?' 哩':' mi')+'</b></span>':'')+'<span>'+(z()?'稅金及費用 ':'Taxes & fees ')+'<b>'+E(fmtAmt(b.total||0,cur))+'</b></span></p>'
    +'<div class="k7aw-btns"><button class="btn btn-g" onclick="nav(\'manage\')">'+(z()?'我的行程':'My Trips')+'</button> <button class="btn" onclick="nav(\'home\')">'+(z()?'回首頁':'Home')+'</button></div></div>'
    +(staffHtml||'')
    +'<section class="k7w k7aw-sec"><h2>'+(z()?'您的訂位':'Your booking')+'</h2><div class="k7w-grid'+(cards.length<2?' one':'')+'">'+cards.join('')+'</div></section>'
    +(ticket||'')+'</div>';
};
(function(){try{if(document.getElementById('k7w-css'))return;var st=document.createElement('style');st.id='k7w-css';st.textContent=
  '.r27-doc:has(.k7w) .r27-doc-bar{background:linear-gradient(90deg,#0B3D2E,#14513D)!important;color:#F3E3B5!important}.r27-doc:has(.k7w) .r27-lead{color:#0B3D2E!important}'
  +'.k7w{margin:6px 0 18px}.k7w h2{text-align:center;font-family:Georgia,serif;font-size:24px;color:#0B3D2E;margin:6px 0 16px;letter-spacing:.04em}'
  +'.k7w-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}.k7w-card{position:relative;min-width:0;margin:0;padding:20px 24px 18px;border-radius:14px;border:3px solid transparent;border-left-width:1px;border-bottom-width:1px;'
  +'background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#ECE6D8 0%,#ECE6D8 40%,#D7BE8C 72%,#A8823F 100%) border-box;box-shadow:0 3px 10px rgba(11,61,46,.08)}'
  +'.k7w-card h3{margin:0;font-size:22px;font-weight:800;color:#1F2A26;letter-spacing:.02em}.k7w-date{margin:2px 0 14px;padding-bottom:12px;border-bottom:1px solid #6F7A75;font-size:19px;color:#5F6B66;font-weight:600}'
  +'.k7w-row{display:flex;align-items:flex-start;gap:12px}.k7w-end{flex:none;display:flex;flex-direction:column;min-width:76px}.k7w-end.r{text-align:right;align-items:flex-end}'
  +'.k7w-end b{font-size:22px;font-weight:800;color:#1F2A26;line-height:1.2}.k7w-end b sup{font-size:11px;color:#9A7A2E;margin-left:2px}.k7w-end span{font-size:22px;color:#5F6B66;letter-spacing:.03em;line-height:1.3}.k7w-end small{font-size:13px;color:#2E6B57;margin-top:2px}'
  +'.k7w-mid{flex:1;text-align:center;padding-top:0}.k7w-mid em{display:block;font-style:normal;font-weight:800;font-size:15px;color:#1F2A26;margin-bottom:6px}.k7w-mid i{display:block;border-top:2px dashed #7FA897;margin:0 4px}'
  +'.k7w-tg{flex:none;align-self:center;width:38px;height:38px;margin-left:4px;border:2px solid transparent;border-radius:6px;background:transparent;color:#2E6B57;cursor:pointer;display:flex;align-items:center;justify-content:center}.k7w-tg:hover,.k7w-tg:focus-visible{border-color:#2E6B57;outline:none}.k7w-tg.on svg{transform:rotate(180deg)}'
  +'.k7w-cab{margin-top:14px;font-size:19px;font-weight:800;display:flex;align-items:center;gap:10px}.k7w-cab span{font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:#FDEEE4;color:#B4541E;letter-spacing:.04em}.k7w-cab span.ok{background:#E6F2EC;color:#1E6A4E}'
  +'.k7w-cab.c-eco{color:var(--cab-eco,#9E4034)}.k7w-cab.c-prem{color:var(--cab-prem,#2B5A79)}.k7w-cab.c-biz{color:#9A7A2E}.k7w-cab.c-first{color:var(--cab-first,#7F6029)}'
  +'.k7w-more{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 14px;margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#F6F3EB}.k7w-more div{min-width:0}.k7w-more dt{font-size:11px;color:#7A857F}.k7w-more dd{margin:2px 0 0;font-size:13.5px;font-weight:700;color:#0B3D2E;overflow-wrap:anywhere}'
  +'.k7w-note{margin:14px 0 0;font-size:13.5px;color:#B4541E;display:flex;gap:6px;align-items:baseline}.k7w-note b{font-size:12px}'
  /* 1207A 電腦版（使用者：「我給你的是手機版電腦版要對好喔」）：兩張卡並排、左右邊跟上面的會員資料框、下面的注意事項對齊；標題靠左跟說明文字同一條線 */
  +'@media(min-width:900px){.k7w-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.k7w h2{text-align:left;font-size:22px;margin:8px 0 14px}}'
  +'@media(max-width:640px){.k7w-card{padding:16px 16px 14px}.k7w-card h3{font-size:20px}.k7w-date{font-size:16px}.k7w-end{min-width:62px}.k7w-end b{font-size:19px}.k7w-end span{font-size:19px}.k7w-more{grid-template-columns:repeat(2,minmax(0,1fr))}}'
  /* 1207A 第九輪：酬賓機票開票完成頁 */
  +'.k7aw{max-width:880px;margin:20px auto;padding:0 18px 45px}.k7aw-h{text-align:center;font-size:30px;font-weight:800;color:#0B3D2E;margin:22px 0 18px;line-height:1.3;letter-spacing:.02em}'
  +'.k7aw-dots{display:flex;align-items:center;max-width:470px;margin:0 auto}.k7aw-dt{flex:none;width:17px;height:17px;border-radius:50%;background:#14513D}.k7aw-dl{flex:1;border-top:2px dotted #14513D;margin:0 4px}'
  +'.k7aw-sub{text-align:center;color:#5F6B66;font-size:15px;margin:10px 0 20px}'
  +'.k7aw-ok{background:#F4F2EC;border:1px solid #E7E1D2;border-radius:12px;padding:28px 20px 22px;text-align:center;margin-bottom:24px}.k7aw-ck{color:#14513D;display:block;margin:0 auto}'
  +'.k7aw-okt{font-size:22px;font-weight:600;color:#1F2A26;margin:14px 0 12px}.k7aw-meta{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;margin:0 0 16px;font-size:13.5px;color:#5F6B66}.k7aw-meta b{color:#0B3D2E}'
  +'.k7aw-sec{margin-top:0}.k7aw .k7w-card{container-type:inline-size}.k7aw .k7w-grid{align-items:start}'
  +'@media(min-width:900px){.k7w-grid.one{grid-template-columns:minmax(0,1fr)}}'
  +'.k7aw-more{margin:16px -24px -18px;padding:18px 24px 22px;background:#F6F3EB;border-top:1px solid #ECE6D8;border-radius:0 0 11px 11px}'
  +'.k7aw-more h4{text-align:center;font-size:17px;font-weight:800;color:#1F2A26;margin:4px 0 6px}.k7aw-tot{text-align:center;color:#2E6B57;font-size:14px;margin:0 0 14px}'
  +'.k7aw-leg{display:grid;grid-template-columns:84px 15px minmax(0,1fr);column-gap:12px}.k7aw-lt{align-self:center;text-align:right;color:#5F6B66;font-size:13px}'
  +'.k7aw-line{position:relative;min-height:96px}.k7aw-line:before{content:"";position:absolute;left:6px;top:8px;bottom:8px;width:3px;background:#2E6B57}.k7aw-line i{position:absolute;left:1px;width:13px;height:13px;border-radius:50%;background:#2E6B57}.k7aw-line i:first-child{top:3px}.k7aw-line i:last-child{bottom:3px}'
  +'.k7aw-pts{display:flex;flex-direction:column;justify-content:space-between;gap:12px}.k7aw-pt{margin:0}.k7aw-pt b{display:block;font-size:17px;font-weight:800;color:#9A6A1E}.k7aw-pt b sup{font-size:10px;margin-left:1px}.k7aw-pt span{display:block;margin-top:2px;font-size:13.5px;color:#2E6B57}'
  +'.k7aw-fl{margin:10px 0 0 111px;font-size:13.5px;line-height:1.65;color:#5F6B66}.k7aw-fl b{color:#9A6A1E}.k7aw-lay{margin:10px 0 14px 111px;font-size:12.5px;color:#B4541E}'
  +'.k7aw-fr{margin-top:18px}.k7aw-rl{list-style:none;padding:0;margin:8px auto 0;max-width:330px}.k7aw-rl li{display:grid;grid-template-columns:24px 44px minmax(0,1fr);align-items:center;gap:10px;padding:7px 0;color:#2E6B57}.k7aw-rl b{font-size:15px;color:#1F2A26}.k7aw-rl span{font-size:14.5px;color:#5F6B66}'
  +'@container (min-width:620px){.k7aw-more{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:28px}.k7aw-fr{margin-top:0;border-left:1px solid #E5DECD;padding-left:24px}.k7aw-rl{margin-top:14px}}'
  +'@media(max-width:640px){.k7aw{padding:0 14px 40px;margin-top:12px}.k7aw-h{font-size:26px;margin:16px 0 16px}.k7aw-dots{max-width:none;padding:0 4px}.k7aw-okt{font-size:20px}.k7aw-ok{padding:24px 16px 20px}'
  +'.k7aw-more{margin:14px -16px -14px;padding:16px 16px 20px}.k7aw-leg{grid-template-columns:68px 15px minmax(0,1fr);column-gap:10px}.k7aw-fl,.k7aw-lay{margin-left:93px}}';
  (document.head||document.documentElement).appendChild(st)}catch(_){}})();
