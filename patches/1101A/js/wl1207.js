/* ══ 1207A 第八輪（使用者：「候補頁面要長這樣喔 套上kgm色調」，附參考圖：已訂艙等一張航班卡＋候補艙等一張航班卡，第二張底下「您已進入 X 至 Y 航班的候補名單」）══
   只換「哩程升等送出後是候補」那一頁的航班表格（立即升等成功那頁照舊）；會員卡號、訂位代號、哩程、注意事項、按鈕都保留。
   右邊箭頭展開班號／機型／訂位代號（展開狀態放在 S，重畫不會不見）。 */
function wlCab7(c){return z()?({Economy:'經濟艙',Premium:'豪華經濟艙',Business:'商務艙',First:'頭等艙',Resident:'Residence'}[c]||c):({Economy:'Economy',Premium:'Premium Economy',Business:'Business',First:'First',Resident:'Residence'}[c]||c)}
function wlCabKey7(c){return {Economy:'eco',Premium:'prem',Business:'biz',First:'first',Resident:'first'}[c]||'eco'}
function wlDate7(iso){var d=new Date(String(iso||T())+'T12:00:00');if(isNaN(d))return E(iso||'');var w=d.getDay();
  return z()?(d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日 星期'+'日一二三四五六'.charAt(w))
            :(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][w]+', '+d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getFullYear())}
function wlTerm7(code,fr,to){var t='';try{t=String(terminalForFlight({code:code,fr:fr,to:to})||'')}catch(_){t=''}if(!t||t==='-')return '';var m=/(\d+)/.exec(t);
  return m?(z()?m[1]+'航廈':'Terminal '+m[1]):t}
function wlFlight7(x){var all=[];try{all=[].concat(FLIGHTS,S.customFlights||[])}catch(_){}return all.filter(function(f){return f&&f.code===x.code&&f.fr===x.fr&&f.to===x.to})[0]||all.filter(function(f){return f&&f.code===x.code})[0]||null}
window.kgmWlToggleR1207A=function(i){S.wlOpenR1207A=S.wlOpenR1207A||{};S.wlOpenR1207A[i]=!S.wlOpenR1207A[i];try{render()}catch(_){}};
function wlCardsR1207A(x){
  var cur='Economy';try{cur=(FARES[x.fromClass]||{}).cabin||'Economy'}catch(_){}
  var f=wlFlight7(x)||{},via=f.via||'',ac='';try{ac=acftOfFlight(x.code,x.date)||f.acft||''}catch(_){ac=f.acft||''}var acNm='';try{acNm=(AC[ac]||{}).nm||ac}catch(_){acNm=ac}
  var tFr=wlTerm7(x.code,x.fr,x.to),tTo=wlTerm7(x.code,x.to,x.fr),open=S.wlOpenR1207A||{};
  var card=function(i,cab,wait){var on=!!open[i];
    return '<article class="k7w-card'+(wait?' wait':'')+'">'
      +'<h3>'+E(cityOf(x.fr))+(z()?' 到 ':' to ')+E(cityOf(x.to))+'</h3><p class="k7w-date">'+wlDate7(x.date)+'</p>'
      +'<div class="k7w-row"><div class="k7w-end"><b>'+E(x.dep)+'</b><span>'+E(x.fr)+'</span>'+(tFr?'<small>'+E(tFr)+'</small>':'')+'</div>'
      +'<div class="k7w-mid"><em>'+(via?(z()?'經停 '+E(cityOf(via)):'Via '+E(via)):(z()?'直飛':'Nonstop'))+'</em><i></i></div>'
      +'<div class="k7w-end r"><b>'+E(x.arr)+(x.dd?'<sup>+'+E(x.dd)+'</sup>':'')+'</b><span>'+E(x.to)+'</span>'+(tTo?'<small>'+E(tTo)+'</small>':'')+'</div>'
      +'<button type="button" class="k7w-tg'+(on?' on':'')+'" aria-expanded="'+on+'" aria-label="'+(z()?'航班詳情':'Flight details')+'" onclick="kgmWlToggleR1207A('+i+')"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>'
      +'<div class="k7w-cab c-'+wlCabKey7(cab)+'">'+E(wlCab7(cab))+(wait?'<span>'+(z()?'候補中':'Waitlisted')+'</span>':'<span class="ok">'+(z()?'已確認':'Confirmed')+'</span>')+'</div>'
      +(on?'<dl class="k7w-more"><div><dt>'+(z()?'班號':'Flight')+'</dt><dd>'+E(x.code)+'</dd></div><div><dt>'+(z()?'機型':'Aircraft')+'</dt><dd>'+E(acNm||'—')+'</dd></div><div><dt>'+(z()?'訂位代號':'Booking ref.')+'</dt><dd>'+E(x.pnr)+'</dd></div><div><dt>'+(z()?'旅客':'Passengers')+'</dt><dd>'+E(x.pax)+(z()?' 位':'')+'</dd></div></dl>':'')
      +(wait?'<p class="k7w-note"><b>▲</b>'+(z()?'您已進入 '+E(cityOf(x.fr))+' 至 '+E(cityOf(x.to))+' 航班的候補名單':'You are on the waitlist for the '+E(cityOf(x.fr))+' – '+E(cityOf(x.to))+' flight')+'</p>':'')
      +'</article>'};
  return '<section class="k7w"><h2>'+(z()?'您的航班':'Your flights')+'</h2><div class="k7w-grid">'+card(0,cur,false)+card(1,x.toCabin,true)+'</div></section>';
}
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
  +'@media(max-width:640px){.k7w-card{padding:16px 16px 14px}.k7w-card h3{font-size:20px}.k7w-date{font-size:16px}.k7w-end{min-width:62px}.k7w-end b{font-size:19px}.k7w-end span{font-size:19px}.k7w-more{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  (document.head||document.documentElement).appendChild(st)}catch(_){}})();
