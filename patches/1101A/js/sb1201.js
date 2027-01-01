/* ══ 1201A 第七輪 B（使用者：「A and B，減少一點組員人數加入待命」）：閒置組員排「在家待命」══
   原本組員池約四成 45 天沒飛，班表整片「休」（圖三那位 12/18～12/31 連休兩週）。
   規則（每一位組員、班表上已算好的每一天；只動沒有任何勤務的日子）：
     · 有航段／DH／引擎待命／外站停留／請假的那天不動；
     · 飛完（含 DH）之後 2 天是休息、下一次飛之前 1 天休息，不排待命；
     · 人在基地（跟班表頁「外站」同一套推算：最後一段落地的城市；第一段之前看第一段從哪裡出發）才排；
     · 每週（一～日）至少留 2 天整天不排班，待命每週最多 3 天。
   待命＝在家待命 08:00–20:00、接到通知 2 小時內報到；班表頁顯示「待命」。中停換組員挑人時，引擎待命名單之後先挑「在家待命」的人。
   只包 kgmRosterR196 的結果（最外層），引擎排班不變。 */
(function(){
  var SC={TPE:'TPE',TSA:'TPE',NRT:'TYO',HND:'TYO',KIX:'OSA',UKB:'OSA',ICN:'SEL',GMP:'SEL',PVG:'SHA',SHA:'SHA',LAX:'LAX',ONT:'LAX',HKG:'HKG',MFM:'HKG',BKK:'BKK',DMK:'BKK'};
  function cty(a){return SC[a]||a}
  function z(){try{return LANG!=='en'}catch(_){return true}}
  function legsOf(x){return (x.legs||[]).concat(x.dh||[]).filter(Boolean)}
  function wkKey(d){var t=new Date(d+'T12:00:00Z'),w=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-w);return t.toISOString().slice(0,10)}
  function leaveOn(id,d){try{return !!(window.kgmCrewOffR928&&window.kgmCrewOffR928(id,d))}catch(_){return false}}
  function baseOf(id){try{var w=window.kgmCrewWhoR1201A&&window.kgmCrewWhoR1201A(id);if(w)return {base:w.base||'TPE',crew:true}}catch(_){}try{var s=(S.staff||[]).filter(function(x){return x&&x.empId===id})[0];if(s&&(s.role==='pilot'||s.role==='cabin'))return {base:s.base||'TPE',crew:true}}catch(_){}return null}
  function apply(id,ros){
    if(!Array.isArray(ros)||!ros.length)return ros;var who=baseOf(id);if(!who)return ros;var base=cty(who.base),n=ros.length,Z=z();
    /* ① 每天：有沒有勤務、人在不在基地 */
    var duty=new Array(n),fly=new Array(n),at=new Array(n),loc=null,first=-1;
    for(var i=0;i<n;i++){var x=ros[i],L=legsOf(x).slice().sort(function(a,b){return (+a.depUTC||0)-(+b.depUTC||0)});
      if(L.length){if(first<0)first=i;loc=L[L.length-1].to;duty[i]=true;fly[i]=true;at[i]=null;continue}
      fly[i]=false;duty[i]=!!(x.standby||x.awayAt||leaveOn(id,x.date));at[i]=loc}
    var lead=first<0?base:cty((legsOf(ros[first]).slice().sort(function(a,b){return (+a.depUTC||0)-(+b.depUTC||0)})[0]||{}).fr||base);
    /* ② 可以排待命的日子 */
    var cand=new Array(n);
    for(var j=0;j<n;j++){if(duty[j]){cand[j]=false;continue}var l=at[j]==null?lead:cty(at[j]);if(l!==base){cand[j]=false;continue}
      var rest=false;for(var b=1;b<=2;b++)if(j-b>=0&&fly[j-b])rest=true;if(j+1<n&&fly[j+1])rest=true;cand[j]=!rest}
    /* ③ 每週至少留 2 天整天不排、待命最多 3 天 */
    var wk={},out=ros.slice(),ch=0;
    for(var k=0;k<n;k++){var w=wkKey(ros[k].date),g=wk[w]||(wk[w]={free:0,sb:0});if(!duty[k])g.free++}
    for(var m=0;m<n;m++){if(!cand[m])continue;var g2=wk[wkKey(ros[m].date)];if(g2.sb>=3||g2.free-1<2)continue;
      g2.sb++;g2.free--;ch++;out[m]=Object.assign({},ros[m],{standby:{homeR1201A:true,text:Z?'在家待命':'Home standby',from:'08:00',to:'20:00',calloutMin:120}})}
    return ch?out:ros}
  window.kgmCrewHomeSbR1201A=function(id,date){try{var r=window.kgmRosterR196(id,62),x=(r||[]).filter(function(q){return q&&q.date===date})[0];return !!(x&&x.standby&&x.standby.homeR1201A)}catch(_){return false}};
  function wrap(){var O=window.kgmRosterR196;if(typeof O!=='function'||O.__sb1201)return;var w=function(empId){return apply(empId,O.apply(this,arguments))};try{Object.keys(O).forEach(function(k){if(!(k in w))w[k]=O[k]})}catch(_){}w.__sb1201=1;window.kgmRosterR196=w}
  wrap();[0,3000,9000,25000,60000,100000,150000].forEach(function(t){setTimeout(wrap,t)});setInterval(wrap,15000);
})();
