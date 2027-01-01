/* 1201A S2（使用者：「航班動態schedule change edit要可以選擇是否中停其他航點 然後有的話航班動態可能JFK-TPE要拆會顯示可能JFK-KIX時間/KIX-TPE時間」）
   · 後台「航班狀態」編輯面板（直飛班）多一塊「中停其他航點」：中停機場＋抵達中停站／中停站起飛（當地時間、相對起點出發日 +0/+1/+2）。
     出發、最終抵達照舊用上面的 New Dep／New Arr（沒填就用班表）。存在 S.flightOverrides[key].stopR1201A={ap,arr,arrDD,dep,depDD}
     （跟其他欄位同一筆、同一個 save()，前後台同步、重新整理都在；doAdminSave 每次存檔整筆重寫 → 存完再寫回）。
   · 前台航班動態（fb20b find20／card20）：那一天那一班拆成兩段（JFK→KIX、KIX→TPE），卡片寫「經停 KIX · 過站 · 原定直飛」。
     取消／轉降那天不拆（照原本的取消／轉降顯示）。只有該日，其他日期照班表。
   · 後台航班狀態列表那班底下寫「中停 KIX 抵 / 起」。 */
(function(){
  function z(){try{return LANG!=='en'}catch(_){return true}}
  function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function okT(t){return /^\d{1,2}:\d{2}$/.test(String(t||'').trim())}
  function pad(t){var m=/^(\d{1,2}):(\d{2})$/.exec(String(t||'').trim());return m?(('0'+m[1]).slice(-2)+':'+m[2]):''}
  function addD(d,k){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+(+k||0));return t.toISOString().slice(0,10)}
  function parts(k){var p=String(k||'').split('_');if(p.length<2)return null;var date=p[p.length-1],code=p[0],fr=p.length>=4?p[1]:'',to=p.length>=4?p[2]:'';
    var f=[].concat(typeof FLIGHTS!=='undefined'?FLIGHTS:[],S.customFlights||[]).filter(function(x){return x&&x.code===code&&!x.via&&!x.partner&&(!fr||(x.fr===fr&&x.to===to))})[0];
    return f?{code:code,date:date,f:f}:null}
  function ddSel(id,v){var o='';[0,1,2].forEach(function(k){o+='<option value="'+k+'"'+((+v||0)===k?' selected':'')+'>'+(k?'+'+k:(z()?'當天':'same day'))+'</option>'});return '<select id="'+id+'" class="inp">'+o+'</select>'}
  /* 1201A 第三輪（使用者：「這也太醜了吧 後台操作困難 到底要改哪一個還是怎麼改 請更清楚」「最後抵達時間也沒有自動更改」「我也要可以更改起飛時間」）
     編輯面板依狀態只顯示要填的：Diverted → 轉降地＋續航；其他（Cancelled 以外）→ 一塊「時刻」：①起飛 ②中停（選填）③最後抵達，最下面一行即時預覽。
     原本的 New Dep／Dep Day Offset／New Arr／Arr Day Offset 欄位（同一個 id，存檔照舊讀它們）搬進這一塊，不另做一套欄位。
     只填中停機場 → 抵達中停站、離開中停站、最後抵達都自動估算（飛行時間 kgmBlockTargetR1026B、地面 60／75／90 分）；自己改過的欄位不再被蓋掉。 */
  window.kgmStopFieldsR1201A=function(k){try{var P=parts(k);if(!P)return '';var Z=z(),s=((S.flightOverrides||{})[k]||{}).stopR1201A||{};
      var slot=function(id){return '<span class="st1201-slot" data-slot="'+id+'"></span>'};
      return '<div class="st1201" style="grid-column:1/-1"><div class="st1201-h"><b>'+(Z?'時刻（起飛・中停・抵達）':'Times (departure · stop · arrival)')+'</b>'
        +'<small>'+(Z?'只填要改的格子（當地時間），空白＝照班表。選了中停機場，第 2 列與終點抵達會自動估算，也可以自己改；按 ✕ 取消中停。':'Local times. Pick a stop airport to add a stop; the rest is estimated and can be overridden.')+'</small></div>'
        /* 1201A 第四輪（使用者：「I feel img3 still not organized」）：三列對齊成一張表——欄位固定：航點／抵達（當地）／日／起飛（當地）／日；
           起點只有起飛、終點只有抵達（空格寫「—」），時間欄固定寬，不再一格拉滿整行。欄位 id 不變。 */
        +'<div class="st1201-g" role="table">'
        +'<div class="st1201-gh" role="row"><span></span><span>'+(Z?'航點':'Airport')+'</span><span>'+(Z?'抵達（當地）':'Arrive (local)')+'</span><span>'+(Z?'抵達日':'Day')+'</span><span>'+(Z?'起飛（當地）':'Depart (local)')+'</span><span>'+(Z?'起飛日':'Day')+'</span></div>'
        +'<div class="st1201-gr" role="row"><span class="st1201-n">1</span><div class="st1201-ap"><b>'+E(P.f.fr)+'</b><span>'+E(city(P.f.fr))+'</span><em>'+(Z?'起點':'Origin')+'</em></div><span class="st1201-na">—</span><span class="st1201-na">—</span>'+slot('adNewDep')+slot('adDepDD')+'</div>'
        +'<div class="st1201-gr stop" role="row"><span class="st1201-n">2</span><div class="st1201-ap"><div class="st1201-sp"><select id="adStopAp" class="inp"><option value="">'+(Z?'不中停':'No stop')+'</option>'+apOpts(s.ap,P)+'</select><button type="button" class="st1201-x" title="'+(Z?'取消中停':'Remove stop')+'" onclick="kgmStopClearR1201A()">✕</button></div><em>'+(Z?'中停（選填）':'Stop (optional)')+'</em></div>'
        +'<input id="adStopArr" class="inp" placeholder="'+(Z?'自動':'auto')+'" value="'+E(s.arr||'')+'">'+ddSel('adStopArrDD',s.arrDD)
        +'<input id="adStopDep" class="inp" placeholder="'+(Z?'自動':'auto')+'" value="'+E(s.dep||'')+'">'+ddSel('adStopDepDD',s.depDD)+'</div>'
        +'<div class="st1201-gr" role="row"><span class="st1201-n">3</span><div class="st1201-ap"><b>'+E(P.f.to)+'</b><span>'+E(city(P.f.to))+'</span><em>'+(Z?'終點':'Destination')+'</em></div>'+slot('adNewArr')+slot('adArrDD')+'<span class="st1201-na">—</span><span class="st1201-na">—</span></div>'
        +'</div>'
        +'<div class="st1201-pv"></div>'+(s.ap?crewHtml(s):'')+'</div>'}catch(_){return ''}};
  /* 中停機場：下拉（第一個選項「不中停」＝取消中停；ap25 會把它變成可搜尋的航點選擇器，選擇器最上面也有「不中停」） */
  function apOpts(cur,P){var A={};try{[].concat(typeof FLIGHTS!=='undefined'?FLIGHTS:[],S.customFlights||[]).forEach(function(f){if(f&&!f.partner){A[f.fr]=1;A[f.to]=1}})}catch(_){}
    try{var L=window.kgmApLibR1025B&&window.kgmApLibR1025B.regions();if(L)Object.keys(L).forEach(function(r){(L[r]||[]).forEach(function(a){A[a]=1})})}catch(_){}
    if(cur)A[cur]=1;delete A[P.f.fr];delete A[P.f.to];
    return Object.keys(A).filter(function(a){return /^[A-Z]{3}$/.test(a)}).sort().map(function(a){return '<option value="'+a+'"'+(a===cur?' selected':'')+'>'+a+' '+E(city(a))+'</option>'}).join('')}
  window.kgmStopClearR1201A=function(){var e=document.getElementById('adStopAp');if(!e)return;e.value='';try{e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}catch(_){}
    try{if(window.kgmApScanR1025B)window.kgmApScanR1025B()}catch(_){}if(e.__k25ap)e.__k25ap.innerHTML='<span class="k25ap-ph">'+(z()?'不中停':'No stop')+'</span>';
    setTimeout(syncPanel,0)};
  /* 取消航班「移動到現有航班」：首選／次選／三選下面可以直接輸入班號（存檔時確認這一天這條航線有這一班，再填進下拉） */
  function normCode(t){t=String(t||'').toUpperCase().replace(/\s+/g,'');if(/^\d{1,4}$/.test(t))t='KX'+t;return t}
  function cancelTyped(){for(var i=1;i<=3;i++){var sel=document.getElementById('cancelMovePref'+i+'R');if(!sel||document.getElementById('cancelMoveTyped'+i+'R'))continue;
      var inp=document.createElement('input');inp.id='cancelMoveTyped'+i+'R';inp.className='inp st1201-mv';inp.placeholder=z()?'或直接輸入班號（例如 KX123）':'or type a flight no.';sel.parentNode.insertBefore(inp,sel.nextSibling)}}
  function cancelTypedApply(P){var st=(document.getElementById('adStatus')||{}).value,mode=(document.getElementById('cancelResolution0815')||{}).value;if(st!=='Cancelled'||mode!=='move_existing')return true;
    var date=(document.getElementById('cancelMoveDateR')||{}).value||P.date;
    for(var i=1;i<=3;i++){var t=document.getElementById('cancelMoveTyped'+i+'R'),sel=document.getElementById('cancelMovePref'+i+'R');if(!t||!sel||!String(t.value||'').trim())continue;var code=normCode(t.value),L=[];
      try{L=sortedFlights(P.f.fr,P.f.to,date)||[]}catch(_){}var f=L.filter(function(x){return x&&x.code===code&&x.fr===P.f.fr&&x.to===P.f.to})[0];
      if(!f){alert(z()?(code+' 在 '+date+' 沒有飛 '+P.f.fr+'→'+P.f.to+'，請換一個班號或日期。'):(code+' does not operate '+P.f.fr+'→'+P.f.to+' on '+date+'.'));return false}
      if(![].some.call(sel.options,function(o){return o.value===code})){var o=document.createElement('option');o.value=code;o.textContent=code+' · '+(f.dep||'')+'–'+(f.arr||'');sel.appendChild(o)}sel.value=code}
    return true}
  var MAN={};   /* 這一班哪些欄位是自己改的（重畫後也記得） */
  function man(id){var m=MAN[S.adEditKey];return !!(m&&m[id])}
  function season(d){var q=String(d).split('-'),y=+q[0],m=+q[1],dd=+q[2];if(m>=11||m<=2)return true;if(m>=4&&m<=9)return false;
    var ls=function(mo){var t=new Date(Date.UTC(y,mo,0));return t.getUTCDate()-t.getUTCDay()};return m===3?dd<ls(3):dd>=ls(10)}
  function blk(fr,to,type,d,dep){try{var b=window.kgmBlockTargetR1026B?window.kgmBlockTargetR1026B(fr,to,type,season(d),dep,d):0;return b>0?b:0}catch(_){return 0}}
  function turnOf(t){t=String(t||'');return /388/.test(t)?90:/^A2|^A32|^B73|^B38/.test(t)?60:75}
  function loc(abs,ap,d0){var base=Math.round(Date.UTC(+d0.slice(0,4),+d0.slice(5,7)-1,+d0.slice(8,10))/60000),off=base-absM(d0,'00:00',ap),l=abs+off,dd=Math.floor((l-base)/1440),m=((l%1440)+1440)%1440;
    return {hm:('0'+Math.floor(m/60)).slice(-2)+':'+('0'+(m%60)).slice(-2),dd:dd}}
  function typeOf(P){try{return (typeof acftOfFlight==='function'&&acftOfFlight(P.code,P.date,P.f.fr,P.f.to))||P.f.acft||''}catch(_){return P.f.acft||''}}
  /* 從表單算出整段時刻（自動欄位填估算值） */
  function calc(P){var g=function(id){return document.getElementById(id)},v=function(id){return String((g(id)||{}).value||'').trim()},sea=seaF(P.f,P.date),ty=typeOf(P);
    var dep=pad(v('adNewDep'))||sea.dep,dDD=+(v('adDepDD')||0),ap=v('adStopAp').toUpperCase(),t0=absM(addD(P.date,dDD),dep,P.f.fr),o={dep:dep,dDD:dDD,ap:ap,t0:t0};
    if(ap&&/^[A-Z]{3}$/.test(ap)&&ap!==P.f.fr&&ap!==P.f.to){
      var tA,tD,b1,b2;
      if(man('adStopArr')&&pad(v('adStopArr')))tA=absM(addD(P.date,+v('adStopArrDD')||0),pad(v('adStopArr')),ap);else{b1=blk(P.f.fr,ap,ty,P.date,dep);if(b1)tA=t0+b1}
      if(man('adStopDep')&&pad(v('adStopDep')))tD=absM(addD(P.date,+v('adStopDepDD')||0),pad(v('adStopDep')),ap);else if(tA!=null)tD=tA+turnOf(ty);
      if(tA!=null){var la=loc(tA,ap,P.date);o.sArr=la.hm;o.sArrDD=la.dd}
      if(tD!=null){var ld=loc(tD,ap,P.date);o.sDep=ld.hm;o.sDepDD=ld.dd;o.tA=tA;o.tD=tD}
      if(man('adNewArr')&&pad(v('adNewArr')))o.tF=absM(addD(P.date,dDD+(+v('adArrDD')||0)),pad(v('adNewArr')),P.f.to);else if(tD!=null){b2=blk(ap,P.f.to,ty,P.date,o.sDep);if(b2)o.tF=tD+b2}
      if(o.tF!=null){var lf=loc(o.tF,P.f.to,addD(P.date,dDD));o.fArr=lf.hm;o.fArrDD=lf.dd}}
    else if(!ap){if(pad(v('adNewArr')))o.tF=absM(addD(P.date,dDD+(+v('adArrDD')||0)),pad(v('adNewArr')),P.f.to)}
    return o}
  function setV(id,val){var e=document.getElementById(id);if(!e||man(id)||val==null)return;val=String(val);if(e.tagName==='SELECT'){if(![].some.call(e.options,function(x){return x.value===val}))return}if(e.value!==val)e.value=val}
  function syncPanel(src){try{try{cancelTyped()}catch(_){}var box=document.querySelector('.k28-edit'),blk0=box&&box.querySelector('.st1201');if(!box||!blk0)return;tidy(box);var k=S.adEditKey,P=parts(k);if(!P)return;var Z=z();
      /* 原本的四個欄位搬進來（同一個元素、同一個 id） */
      [].forEach.call(blk0.querySelectorAll('.st1201-slot'),function(sl){var id=sl.getAttribute('data-slot'),el=document.getElementById(id);if(el&&el.parentNode!==sl){var wrap=el.closest('.k28-edit > div > div')||el.parentNode;sl.appendChild(el);if(wrap&&wrap!==sl&&!wrap.contains(sl)&&!wrap.querySelector('input,select,textarea'))wrap.style.display='none'}});
      ['adDepDD','adArrDD'].forEach(function(id){var e=document.getElementById(id);if(!e||e.__st1201dd)return;e.__st1201dd=1;[].forEach.call(e.options,function(o){var v=parseInt(o.value,10);if(isNaN(v))return;o.textContent=v===0?(Z?'當天':'same day'):(v>0?'+'+v:'−'+(-v))})});   /* 1201A 第四輪：日欄選項跟中停那兩格一樣短（原本 Same day (+0) 被截斷） */
      try{var nd=document.getElementById('adNewDep'),sd0=seaF(P.f,P.date);if(nd)nd.placeholder=(Z?'班表 ':'Sched ')+sd0.dep;var na0=document.getElementById('adNewArr');if(na0&&!document.getElementById('adStopAp').value)na0.placeholder=(Z?'班表 ':'Sched ')+sd0.arr}catch(_){}
      /* 依狀態顯示 */
      var st=(document.getElementById('adStatus')||{}).value||'',dv=st==='Diverted';
      var dvT=document.getElementById('adDivertTo'),dvW=dvT&&(dvT.closest('.k28-edit > div > div')||dvT.parentNode);if(dvW)dvW.style.display=dv?'':'none';
      [].forEach.call(box.querySelectorAll('.k28-dvc'),function(x){x.style.display=dv?'':'none'});
      blk0.style.display=(dv||st==='Cancelled')?'none':'';
      /* 自動估算＋預覽 */
      var o=calc(P);if(o.ap){setV('adStopArr',o.sArr);setV('adStopArrDD',o.sArrDD);setV('adStopDep',o.sDep);setV('adStopDepDD',o.sDepDD);if(o.fArr){setV('adNewArr',o.fArr);setV('adArrDD',o.fArrDD)}}
      var pv=blk0.querySelector('.st1201-pv'),t='';
      if(o.ap&&o.fArr)t=(Z?'預覽：':'Preview: ')+'<b>'+E(P.f.fr)+' '+E(o.dep)+sup(o.dDD)+'</b> → <b>'+E(o.ap)+' '+E(o.sArr)+sup(o.sArrDD)+'</b>（'+(Z?'停 ':'ground ')+hm(o.tD-o.tA)+'）<b>'+E(o.sDep)+sup(o.sDepDD)+'</b> → <b>'+E(P.f.to)+' '+E(o.fArr)+sup(o.dDD+o.fArrDD)+'</b>　'+(Z?'總時間 ':'total ')+hm(o.tF-o.t0)
      else if(o.ap)t=Z?'中停機場代碼要是三碼、而且不能是起點或終點。':'Enter a valid stop airport.';
      else t=(Z?'直飛：':'Nonstop: ')+'<b>'+E(P.f.fr)+' '+E(o.dep)+sup(o.dDD)+'</b> → <b>'+E(P.f.to)+' '+E(pad((document.getElementById('adNewArr')||{}).value)||seaF(P.f,P.date).arr)+'</b>'+(Z?'（抵達沒填就照班表）':'');
      /* 1201A 第六輪（使用者：「你確定圖四那樣不會觸發組員班表更換嗎」）：存檔前就預告組員會不會換（跟存檔後 crewEval 同一個判斷：起飛到最後落地 > 這班組員配置上限） */
      try{if(o.ap&&o.fArr&&o.tF!=null){var el=o.tF-o.t0,d1=addD(P.date,o.dDD),pf0=null;if(has(d1)){var pl0=planRaw(d1);pf0=((pl0&&pl0.flights)||[]).filter(function(x){return x&&x.code===P.code&&x.fr===P.f.fr&&x.to===P.f.to})[0]||null}
        var cp=pf0?(+((pf0.complement||{}).cap)||0):0,cn=pf0?((pf0.complement||{}).n||(pf0.pilots||[]).length):0,nn=pf0?((pf0.pilots||[]).length+(pf0.cabin||[]).length):0;
        t+='<div class="st1201-cw '+(!pf0?'wait':el>cp?'chg':'ok')+'">'+(!pf0?(Z?('組員：這天的組員班表還沒算好；存檔後算好會自動判斷（起飛到最後落地 '+hm(el)+'，超過這班組員配置的上限就在 '+E(o.ap)+' 換組員；四人制上限 18h00）。'):('Crew: roster not built yet; decided after saving ('+hm(el)+').'))
          :el>cp?(Z?('<b>存檔後會換組員</b>：起飛到最後落地 '+hm(el)+'，超過 '+cn+' 人制上限 '+hm(cp)+' → '+E(o.ap)+'→'+E(P.f.to)+' 由接手組員執飛（'+nn+' 人，先用待命），接手與原組員的 DH、員工通知、班表都會自動排。'):('<b>Crew change on save</b>: '+hm(el)+' > '+hm(cp)+' — '+nn+' crew replaced at '+E(o.ap)+'.'))
          :(Z?('組員不用換：起飛到最後落地 '+hm(el)+'，沒超過 '+cn+' 人制上限 '+hm(cp)+'，原組員飛完全程。'):('No crew change: '+hm(el)+' ≤ '+hm(cp)+'.')))+'</div>'}}catch(_){}
      if(pv&&pv.innerHTML!==t)pv.innerHTML=t}catch(e){try{console.warn('st1201 panel',e&&e.message)}catch(_){}}}
  /* 1201A 第六輪（使用者：「航班動態更改頁面還是有點亂」）：只改排版，欄位 id 與存檔邏輯不動——
     分成 ①狀態 ②換機型／換機身 ③時刻 ④備註（grid order，DOM 順序不動）；狀態與換機型同一列；換機身卡片只列可用的（時間衝突／不在場的收進「顯示其他 N 架」）；離場／到場備註左右並排。 */
  var TBALL={};
  function tidy(box){try{box.classList.add('k1205-ed');var Z=z();
    var lab=function(sel,txt){var e=box.querySelector(sel);if(!e)return;var l=e.parentNode&&e.parentNode.querySelector('label');if(l&&!l.__k1205){l.__k1205=1;l.innerHTML=txt}};
    lab('#adStatus','<span class="k1205-n">1</span>'+(Z?'狀態':'Status')+' <small>Status</small>');
    lab('#adAcft','<span class="k1205-n">2</span>'+(Z?'換機型／換機身':'Aircraft')+' <small>Change aircraft</small>');
    var hb=box.querySelector('.st1201-h b');if(hb&&!hb.__k1205){hb.__k1205=1;hb.innerHTML='<span class="k1205-n">3</span>'+hb.innerHTML}
    [].forEach.call(box.querySelectorAll('div'),function(d){if(d.__k1205r||d.childElementCount!==0)return;if(/^備註 Remarks/.test(d.textContent.trim())){d.__k1205r=1;d.innerHTML='<span class="k1205-n">4</span>'+(Z?'備註（離場／到場分開填，可略過）':'Remarks (optional)')}});
    var tb=box.querySelector('#k23TailBox .k23-tb-list');if(tb){var k=S.adEditKey||'',hid=tb.querySelectorAll('.k23-tb-t.busy:not(.cur),.k23-tb-t.away:not(.cur)').length;
      tb.classList.toggle('k1205-all',!!TBALL[k]);var bt=box.querySelector('#k23TailBox .k1205-tbt');
      if(hid){if(!bt){bt=document.createElement('button');bt.type='button';bt.className='k1205-tbt';bt.onclick=function(){TBALL[S.adEditKey||'']=!TBALL[S.adEditKey||''];tidy(box)};tb.parentNode.insertBefore(bt,tb.nextSibling)}
        bt.textContent=TBALL[k]?(Z?'收起時間衝突／不在場的機身':'Hide unavailable'):(Z?('顯示其他 '+hid+' 架（時間衝突或不在場，不能換）'):('Show '+hid+' unavailable'))}else if(bt)bt.remove()}}catch(_){}}
  window.kgmStopPanelSyncR1201A=syncPanel;
  document.addEventListener('input',function(ev){var t=ev.target;if(!t||!t.id||!(t.closest&&t.closest('.k28-edit')))return;
    if(/^(adStopArr|adStopDep|adNewArr)$/.test(t.id)&&ev.isTrusted!==false){(MAN[S.adEditKey]=MAN[S.adEditKey]||{})[t.id]=!!String(t.value||'').trim()}
    setTimeout(syncPanel,0)},true);
  document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.id||!(t.closest&&t.closest('.k28-edit')))return;
    if(/^(adStopArrDD|adStopDepDD|adArrDD)$/.test(t.id)){var m=MAN[S.adEditKey]=MAN[S.adEditKey]||{};m[t.id.replace('DD','')]=true}
    if(t.id==='adStopAp'){var m2=MAN[S.adEditKey]||{};delete m2.adStopArr;delete m2.adStopDep;
      if(!t.value){['adStopArr','adStopDep'].forEach(function(id){var x=document.getElementById(id);if(x)x.value=''});if(!m2.adNewArr){var na=document.getElementById('adNewArr');if(na){na.value='';delete na.dataset.man30}try{window.kgmEstFillR1102A&&window.kgmEstFillR1102A()}catch(_){}}}   /* 不中停 → 抵達改回直飛估算 */
      else delete m2.adNewArr}
    setTimeout(syncPanel,0)},true);
  (function(){var r0=window.render;if(typeof r0!=='function'||r0.__st1201p)return;var w=function(){var x=r0.apply(this,arguments);try{syncPanel()}catch(_){}return x};try{Object.keys(r0).forEach(function(k){if(!(k in w))w[k]=r0[k]})}catch(_){}w.__st1201p=1;window.render=w;try{render=w}catch(_){}})();
  setInterval(function(){if(document.querySelector('.k28-edit .st1201')||document.getElementById('cancelMovePref1R'))syncPanel()},1500);
  function readForm(P){var ap=String((document.getElementById('adStopAp')||{}).value||'').toUpperCase().trim();if(!ap)return {clear:true};
    var a=pad((document.getElementById('adStopArr')||{}).value),d=pad((document.getElementById('adStopDep')||{}).value);
    var aDD=+((document.getElementById('adStopArrDD')||{}).value||0),dDD=+((document.getElementById('adStopDepDD')||{}).value||0);
    if(!/^[A-Z]{3}$/.test(ap)||ap===P.f.fr||ap===P.f.to)return {err:z()?'中停機場要填三碼代碼，而且不能是起點或終點':'Stop airport must be a 3-letter code other than origin/destination'};
    if(!a||!d)return {err:z()?'估算不出中停站的時刻，請自己填抵達中停站、離開中停站（HH:MM）':'Fill arrival and departure at the stop (HH:MM)'};
    var am=aDD*1440+(+a.slice(0,2))*60+(+a.slice(3)),dm=dDD*1440+(+d.slice(0,2))*60+(+d.slice(3));
    if(dm<=am)return {err:z()?'中停站起飛要晚於抵達（同一個當地時間）':'Departure from the stop must be after arrival'};
    return {s:{ap:ap,arr:a,arrDD:aDD,dep:d,depDD:dDD,at:new Date().toISOString(),by:((S.adminUser||{}).empId||'')}}}
  function wrapSave(){var s0=window.doAdminSave;if(typeof s0!=='function'||s0.__st1201)return;
    var w=function(){try{syncPanel()}catch(_){}var k=S.adEditKey||'',P=parts(k);if(P&&!cancelTypedApply(P))return;var r0=P&&document.getElementById('adStopAp')?readForm(P):null;
      try{var stE=document.getElementById('adStatus');if(r0&&r0.s&&stE&&/^(Scheduled|On Time|)$/.test(stE.value))stE.value='Time Change'}catch(_){}   /* 加了中停就是時刻異動 */
      if(r0&&r0.err){alert(r0.err);return}
      var prev=null;try{prev=JSON.parse(JSON.stringify(((S.flightOverrides||{})[k]||{}).stopR1201A||null))}catch(_){}
      var r=s0.apply(this,arguments);
      try{if(r0){var ov=(S.flightOverrides||{})[k];if(ov){if(r0.s){if(prev&&prev.crew&&sigOf(prev,ov)===sigOf(r0.s,ov))r0.s.crew=prev.crew;ov.stopR1201A=r0.s}else delete ov.stopR1201A;
          window.__st1201v=(window.__st1201v||0)+1;
          var n=paxNotify(k,P,prev,r0.s||null);   /* 1201A 第二輪：已訂位旅客通知 */
          if(r0.s)try{crewEval(k,true)}catch(e){try{console.warn('st1201 crew',e)}catch(_){}}   /* 組員：算好班表的日子立刻決定換不換人 */
          try{save()}catch(_){}
          if(n&&S.adminSaved)S.adminSaved+=(z()?'　中停通知 '+n+' 筆訂位':' · stop notice to '+n+' bookings');try{render()}catch(_){}}}}catch(_){}
      return r};
    w.__st1201=1;try{Object.keys(s0).forEach(function(x){if(!(x in w))w[x]=s0[x]})}catch(_){}window.doAdminSave=w;try{doAdminSave=w}catch(_){}}
  wrapSave();[0,1000,5000,15000].forEach(function(t){setTimeout(wrapSave,t)});
  function ovKey(f,d){try{if(typeof _ovKey==='function')return _ovKey(f,d)}catch(_){}return f.code+'_'+f.fr+'_'+f.to+'_'+d}
  /* 前台航班動態：find20 的結果 → 有中停的那一班拆兩段 */
  window.kgmStopSplitR1201A=function(out){try{return out.map(function(j){if(!j||!j.legs||j.legs.length!==1)return j;var l=j.legs[0],f=l.f;if(!f||f.partner||f.via||f.divertContR1101A)return j;
      var ov=(S.flightOverrides||{})[ovKey(f,l.d)]||{},s=ov.stopR1201A;if(!s||!s.ap||/^(Cancelled|Diverted)$/.test(ov.status||''))return j;
      var dDD=(ov.depDD!=null&&ov.depDD!=='')?+ov.depDD:0,dep=ov.dep||f.dep,arr=ov.arr||f.arr;
      var aDD=(ov.arrDD!=null&&ov.arrDD!=='')?(+ov.arrDD+dDD):(+f.dd||0);   /* 最終抵達相對起點出發日 */
      var st=ov.status||'Time Change',d2=addD(l.d,s.depDD);
      var f1=Object.assign({},f,{to:s.ap,dep:dep,arr:s.arr,dd:(+s.arrDD||0)-dDD,stopLegR1201A:1}),
          f2=Object.assign({},f,{fr:s.ap,dep:s.dep,arr:arr,dd:aDD-(+s.depDD||0),stopLegR1201A:2});
      f1.stopOvR1201A={status:st,dep:dep,depDD:dDD,arr:s.arr,arrDD:(+s.arrDD||0)-dDD};
      f2.stopOvR1201A={status:st,dep:s.dep,depDD:0,arr:arr,arrDD:aDD-(+s.depDD||0)};
      return {legs:[{f:f1,d:l.d},{f:f2,d:d2}],via:s.ap,stopR1201A:{fr:f.fr,to:f.to,sDep:f.dep,sArr:f.arr+((+f.dd||0)?'⁺'+(+f.dd):'')}}})}catch(_){return out}};
  /* 後台航班狀態列表：那班底下寫中停 */
  function wrapNote(){var n0=window.kgmAdStNoteR1101B;if(typeof n0!=='function'||n0.__st1201)return;
    var w=function(f,date,ov,st){var h=n0.apply(this,arguments)||'';try{var s=ov&&ov.stopR1201A;if(s&&s.ap&&!/^(Cancelled|Diverted)$/.test(ov.status||'')){var Z=z();
        var t='<span class="k29st-dv" style="color:#0B3D2E">'+(Z?'中停 ':'Stop ')+E(s.ap)+(Z?'・抵 ':' · arr ')+E(s.arr)+(s.arrDD?'⁺'+s.arrDD:'')+(Z?'／起 ':' / dep ')+E(s.dep)+(s.depDD?'⁺'+s.depDD:'')+'</span>';
        if(s.crew&&s.crew.need)t+='<span class="k29st-dv">'+(Z?'中停換組員 '+((s.crew.ins||[]).length)+' 人':'Crew change at stop')+'</span>';
        h=h.replace(/<span class="k29st-(est|why)">[\s\S]*?<\/span>/g,'');   /* 直飛那套預估（EST）不適用經停 → 不寫 */
        h=h?h.replace('<div class="k29st">','<div class="k29st">'+t):'<div class="k29st">'+t+'</div>'}}catch(_){}return h};
    w.__st1201=1;window.kgmAdStNoteR1101B=w}
  wrapNote();setTimeout(wrapNote,0);setTimeout(wrapNote,3000);
  /* ══ 1201A 第二輪（使用者：「要改喔這樣就要換組員 所以可能也要準備好待命組員 你可直接更新到netlify」）══
     ① 訂位：搜尋結果那天那班寫「經停 KIX」與新時刻（gen `st1201 row *`）；已訂位的直達旅客收到站內通知＋Email（真實訂位；模擬資料一律不寄），
        行程管理／我的行程頁首寫中停與新時刻。中停站不單獨販售（技術經停：沒有 KIX→TPE 的票價與艙位），旅客不在中停站下機。
     ② 組員：起飛到最後落地（含中停地面時間）超過這班組員配置的上限（引擎排班時的 complement.cap：二人制 10h、三人制 12–16h、四人制 18h）
        → 中停站換一組新的組員飛第二段：同職級（機師同機型族），先挑當天待命名單、再挑後備（reserve）、再挑前後一天都沒勤務的人；
        接手組員前一天（或當天、落地比起飛早 3 小時以上）搭 KGM 自營班 DH 到中停站，原組員落地休息 10 小時以上後搭第一班 DH 回台北。
        雙方都收到員工通知，班表照改（kgmCrewPlanR121、kgmRosterR196 最外層）。沒超過 → 原組員飛完全程。
        結果存在 S.flightOverrides[key].stopR1201A.crew（跟中停同一筆存檔；中停或時刻再改就重算）。班表還沒算到那天 → 背景每分鐘看一次，算好就決定。
     ③ 航班動態依航線查單段（JFK→KIX、KIX→TPE）也找得到那一班。 */
  function sigOf(s,ov){s=s||{};ov=ov||{};return [s.ap||'',s.arr||'',+s.arrDD||0,s.dep||'',+s.depDD||0,ov.dep||'',+ov.depDD||0,ov.arr||'',+ov.arrDD||0].join('|')}
  function T(){try{return todayISO()}catch(_){return new Date().toISOString().slice(0,10)}}
  function absM(d,t,ap){try{if(typeof _utcOf==='function')return Math.round(_utcOf(d,t,ap)/60000)}catch(_){}var q=String(d).split('-'),m=String(t||'0:0').split(':'),tz=8;try{if(TZ&&TZ[ap]!=null)tz=TZ[ap]}catch(_){}return Math.round(Date.UTC(+q[0],+q[1]-1,+q[2])/60000)+(+m[0])*60+(+m[1])-tz*60}
  function seaF(f,d){try{var x=window.kgmSeasonFlightR48?window.kgmSeasonFlightR48(f,d):null;return x||f}catch(_){return f}}
  function hm(m){m=Math.round(m);return Math.floor(m/60)+'h'+('0'+(m%60)).slice(-2)}
  function city(ap){try{return (z()?CITY_ZH[ap]:CITY_EN[ap])||ap}catch(_){return ap}}
  function sup(n){n=+n||0;return n>0?'⁺'+n:''}
  /* 一班某天的中停全貌（null＝沒有中停／取消／轉降）；t0／tA／tD／tF＝絕對分鐘（起飛、抵中停、離中停、最後落地） */
  function info(f,d){var ov=(S.flightOverrides||{})[ovKey(f,d)]||{},s=ov.stopR1201A;if(!s||!s.ap||/^(Cancelled|Diverted)$/.test(ov.status||''))return null;var g=seaF(f,d);
    var dDD=(ov.depDD!=null&&ov.depDD!=='')?+ov.depDD:0,dep=ov.dep||g.dep,arr=ov.arr||g.arr,aDD=(ov.arrDD!=null&&ov.arrDD!=='')?(+ov.arrDD+dDD):(+g.dd||0);
    if(!ov.arr){try{var ty=(typeof acftOfFlight==='function'&&acftOfFlight(f.code,d,g.fr,g.to))||g.acft||'',b2=blk(s.ap,g.to,ty,d,s.dep);if(b2){var lf=loc(absM(addD(d,s.depDD),s.dep,s.ap)+b2,g.to,d);arr=lf.hm;aDD=lf.dd}}catch(_){}}   /* 1201A 第三輪：沒填最後抵達 → 離開中停站＋飛行時間 */
    return {ov:ov,s:s,f:g,d:d,dDD:dDD,dep:dep,arr:arr,aDD:aDD,d1:addD(d,dDD),dA:addD(d,s.arrDD),d2:addD(d,s.depDD),dF:addD(d,aDD),
      t0:absM(addD(d,dDD),dep,g.fr),tA:absM(addD(d,s.arrDD),s.arr,s.ap),tD:absM(addD(d,s.depDD),s.dep,s.ap),tF:absM(addD(d,aDD),arr,g.to)}}
  window.kgmStopInfoR1201A=function(f,d){try{return (f&&!f.via&&!f.partner)?info(f,d):null}catch(_){return null}};
  /* 搜尋結果列（gen st1201 row）：中停站、出發、最後抵達與相對出發日的日差 */
  window.kgmStopOfR1201A=function(f,d){try{if(!f||!quick(f.code,d))return null;var I=window.kgmStopInfoR1201A(f,d);if(!I)return null;var m=I.tF-I.t0;return {ap:I.s.ap,dep:I.dep,arr:I.arr,dd:I.aDD-I.dDD,durStr:Math.floor(m/60)+'h '+(m%60)+'m'}}catch(_){return null}};
  function legTxt(I){return I.f.fr+' '+I.dep+' → '+I.s.ap+' '+I.s.arr+sup(I.s.arrDD-I.dDD)+'／'+I.s.ap+' '+I.s.dep+sup(I.s.depDD-I.dDD)+' → '+I.f.to+' '+I.arr+sup(I.aDD-I.dDD)}
  /* ── ① 旅客 ── */
  function bkLegs(b){var out=[];function add(x){if(!x)return;var f=x.f||x;if(f&&f.code&&f.date)out.push(f);if(f&&f.connF2)add(f.connF2)}
    if(b){add(b.outF);add(b.inbF);(b.mcFlights||[]).forEach(add)}return out}
  function mockB(b){if(!b)return true;if(b.simulated||b.simR1010A||b.csSimR1012A||b.dhR929||b.mockR1026C||b.mockR1108A)return true;
    for(var k in b){if(Object.prototype.hasOwnProperty.call(b,k)&&/sim|mock|seed/i.test(k)&&b[k]&&!/^(sched|stop)/i.test(k))return true}return false}
  function paxNotify(k,P,prev,now){var Z=z(),n=0;if(!P)return 0;if(sigOf(prev,{})===sigOf(now,{}))return 0;   /* 中停沒變（只改了別的欄位）不重發 */
    var I=now?info(P.f,P.date):null,md=P.date.slice(5).replace('-','/');
    var title=now?((Z?'【時刻異動・經停 ':'[Schedule change · stop ')+now.ap+(Z?'】':'] ')+P.code+' '+md):((Z?'【時刻異動・恢復直飛】':'[Schedule change · nonstop again] ')+P.code+' '+md);
    var text=(now&&I)?(Z?('您搭乘的 '+P.code+'（'+md+' '+P.f.fr+'→'+P.f.to+'）改為經停 '+city(now.ap)+' '+now.ap+'：'+legTxt(I)+'（當地時間）。經停為技術停留，您不需在 '+now.ap+' 下機，座位與行程不變；需要改票或退票請至行程管理。')
        :('Your flight '+P.code+' ('+md+') now stops at '+now.ap+': '+legTxt(I)+' (local). Stay on board; seat and itinerary unchanged.'))
      :(Z?('您搭乘的 '+P.code+'（'+md+' '+P.f.fr+'→'+P.f.to+'）取消中停，恢復直飛。'):('Your flight '+P.code+' ('+md+') is nonstop again.'));
    (S.bookings||[]).forEach(function(b){if(!b||/cancel/i.test(String(b.status||'')))return;var hits=bkLegs(b).filter(function(L){return L.code===P.code&&L.date===P.date&&L.fr===P.f.fr});if(!hits.length)return;n++;
      hits.forEach(function(L){   /* 訂位上存的時刻跟著改（跟 sc27 時刻異動同一個做法）；取消中停就改回原本的 */
        if(now&&I){if(!L.stopOrigR1201A)L.stopOrigR1201A={dep:L.dep,arr:L.arr,dd:L.dd};L.dep=I.dep;L.arr=I.arr;L.dd=I.aDD-I.dDD;L.stopR1201A=now.ap}
        else if(L.stopOrigR1201A){L.dep=L.stopOrigR1201A.dep;L.arr=L.stopOrigR1201A.arr;L.dd=L.stopOrigR1201A.dd;delete L.stopOrigR1201A;delete L.stopR1201A}});
      if(now)b.stopNoticeR1201A={key:k,ap:now.ap,at:new Date().toISOString()};else delete b.stopNoticeR1201A;
      (b.statusNotifs=b.statusNotifs||[]).push({date:T(),status:'Time Change',msg:title+' '+text,stopR1201A:now?now.ap:''});
      if(b.userId){var u=(S.users||[]).filter(function(x){return x&&x.id===b.userId})[0];if(u){var nt={title:title,message:'PNR '+b.pnr+'：'+text,date:T(),type:'flight_status'};(u.notifs=u.notifs||[]).unshift(nt);if(S.user&&S.user.id===b.userId)S.notifs=[nt].concat(S.notifs||[])}}
      if(!mockB(b)){var em=b.contactEmail||((b.paxList||[])[0]||{}).email;try{if(em&&typeof kgmNotify==='function')Promise.resolve(kgmNotify('flight.schedule_changed',{email:em,pnr:b.pnr,flight:P.code,date:P.date,subject:title,message:text,stopR1201A:now?now.ap:''})).catch(function(){})}catch(_){}}});
    return n}
  /* 行程管理／我的行程：頁首寫中停（只在這兩頁；每 1.5 秒＋每次重畫後看一次，內容沒變不重插） */
  function curPnr(){try{return (S.mgResult&&S.mgResult.pnr)||S.mtOnly||''}catch(_){return ''}}
  function bkOf(p){try{if(window.kgmBkPnrR1118A){var x=window.kgmBkPnrR1118A(p);if(Array.isArray(x))x=x[0];if(x)return x}}catch(_){}   /* kgmBkPnrR1118A 回傳陣列 */return (S.bookings||[]).filter(function(b){return b&&b.pnr===p})[0]||null}
  function paxBanner(){try{var app=document.getElementById('app');if(!app)return;var old=app.querySelector('.st1201-pax'),v=S.view,p=curPnr();
      if(!(v==='manage'||v==='mytrip')||!p){if(old)old.remove();return}
      var rows=[];bkLegs(bkOf(p)).forEach(function(x){var P=parts(x.code+'_'+x.date)||parts(x.code+'_'+x.fr+'_'+x.to+'_'+x.date);if(!P||P.f.fr!==x.fr)return;var I=info(P.f,x.date);if(I)rows.push({x:x,I:I})});
      if(!rows.length){if(old)old.remove();return}
      var Z=z(),sig=rows.map(function(r){return r.x.code+r.x.date+legTxt(r.I)}).join('|')+(Z?'z':'e');if(old&&old.getAttribute('data-sig')===sig)return;if(old)old.remove();
      var d=document.createElement('div');d.className='st1201-pax';d.setAttribute('data-sig',sig);
      d.innerHTML='<span class="st1201-chip">'+(Z?'時刻異動・經停':'SCHEDULE CHANGE · STOP')+'</span>'+rows.map(function(r){var md=r.x.date.slice(5).replace('-','/');
          return '<p><b>'+E(r.x.code)+'　'+E(md)+'</b>　'+(Z?'改為經停 ':'now stops at ')+E(city(r.I.s.ap))+' '+E(r.I.s.ap)+'<br><span>'+E(legTxt(r.I))+'</span></p>'}).join('')
        +'<small>'+(Z?'時間為當地時間。經停為技術停留，您不需在中停站下機，座位與行程不變；需要改票或退票可在下方辦理。':'Local times. Technical stop — stay on board; seat and itinerary unchanged.')+'</small>';
      var host=app.querySelector('.k56-trip')||app.querySelector('main')||app;if(host.parentNode)host.parentNode.insertBefore(d,host);else host.appendChild(d)}catch(e){try{console.warn('st1201 pax',e&&e.message)}catch(_){}}}
  window.kgmStopPaxBannerR1201A=paxBanner;setInterval(paxBanner,1500);
  (function(){var r0=window.render;if(typeof r0!=='function'||r0.__st1201)return;var w=function(){var x=r0.apply(this,arguments);try{paxBanner()}catch(_){}return x};try{Object.keys(r0).forEach(function(k){if(!(k in w))w[k]=r0[k]})}catch(_){}w.__st1201=1;window.render=w;try{render=w}catch(_){}})();
  /* ── ③ 航班動態依航線查單段 ── */
  window.kgmStopLegFindR1201A=function(D,fr,to){var out=[];try{var O=S.flightOverrides||{};Object.keys(O).forEach(function(k){var s=O[k]&&O[k].stopR1201A;if(!s||!s.ap||(fr!==s.ap&&to!==s.ap))return;var P=parts(k);if(!P)return;var f=P.f;
      if(!((fr===f.fr&&to===s.ap&&D===P.date)||(fr===s.ap&&to===f.to&&D===addD(P.date,s.depDD))))return;
      var j=window.kgmStopSplitR1201A([{legs:[{f:seaF(f,P.date),d:P.date}],via:null}])[0];if(j&&j.legs.length===2)out.push(j)})}catch(_){}return out};
  /* ── ② 組員 ── */
  var CV=5;   /* 5＝1207A：接手 DH 改讀班表（原本販售查詢看不到今天已起飛的班） */   /* 4＝第七輪：多一級「在家待命」 */   /* 1201A 第四輪：換人紀錄版本（2＝只挑員工檔；3＝組員池每位都是固定的正式組員（cw1201）→ 一律重算） */
  function FM(t){try{return window.kgmTypeFamilyR121?window.kgmTypeFamilyR121(t):t}catch(_){return t}}
  function has(d){try{return !!(window.kgmCrewHasDayR121&&window.kgmCrewHasDayR121(d))}catch(_){return false}}
  var INNER=null;   /* 這一層包之前的班表函式（換人之前） */
  function planRaw(d){try{return (INNER||window.kgmCrewPlanR121)(d)}catch(_){return null}}
  function H(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function busyOn(d,B){if(!has(d))return;var p=planRaw(d);((p&&p.flights)||[]).forEach(function(f){(f.pilots||[]).concat(f.cabin||[]).forEach(function(c){if(c&&c.empId)B[c.empId]=1})})}
  /* 1207A（使用者：「TPE→KIX 沒有 KGM 直飛班？」）：原本用販售的 sortedFlights 找 → 今天已起飛、過去的班都不會出現，中停在今天或明天清晨就找不到 → 改讀班表（季節時刻、那天有飛、沒被取消） */
  function ownLegs(fr,to,d){var L=[];try{var dt=new Date(d+'T00:00:00');[].concat(typeof FLIGHTS!=='undefined'?FLIGHTS:[],S.customFlights||[]).forEach(function(f){if(!f||f.partner||f.via||f.fr!==fr||f.to!==to||!/^KX\d{1,3}$/.test(f.code))return;var on=true;try{on=!!flyOn(f,dt)}catch(_){}if(!on)return;
      var ov=(S.flightOverrides||{})[ovKey(f,d)]||(S.flightOverrides||{})[f.code+'_'+d]||{};if(/^(Cancelled|Diverted)$/.test(ov.status||''))return;var g=seaF(f,d);L.push({code:f.code,fr:f.fr,to:f.to,dep:ov.dep||g.dep,arr:ov.arr||g.arr,dd:ov.arr?(+ov.arrDD||0):(+g.dd||0)})})}catch(_){}return L}
  function dhIn(I){var ap=I.s.ap,all=[];[addD(I.d2,-3),addD(I.d2,-2),addD(I.d2,-1),I.d2].forEach(function(d){ownLegs('TPE',ap,d).forEach(function(x){all.push({code:x.code,date:d,dep:x.dep,arr:x.arr,dd:+x.dd||0,ta:absM(addD(d,+x.dd||0),x.arr,ap)})})});
    var best=function(gap){var L=all.filter(function(x){return x.ta<=I.tD-gap});L.sort(function(a,b){return b.ta-a.ta});return L[0]||null};
    return best(720)||best(180)||best(75)}   /* 先找落地到接手起飛有 12 小時休息的最晚一班；沒有才找 3 小時以上的；1207A：再沒有就找落地 75 分鐘以上的（落地直接接手） */
  function dhBack(I){var ap=I.s.ap;for(var k=0;k<=2;k++){var d=addD(I.dA,k),L=ownLegs(ap,'TPE',d).map(function(x){return {code:x.code,date:d,dep:x.dep,arr:x.arr,dd:+x.dd||0,td:absM(d,x.dep,ap)}}).filter(function(x){return x.td>=I.tA+600});
      if(L.length){L.sort(function(a,b){return a.td-b.td});return L[0]}}return null}
  function crewEval(k){var ov=(S.flightOverrides||{})[k],s=ov&&ov.stopR1201A;if(!s||!s.ap)return null;var P=parts(k);if(!P)return null;var sig=sigOf(s,ov);if(s.crew&&s.crew.sig===sig&&s.crew.v===CV)return s.crew;
    var I=info(P.f,P.date);if(!I)return null;var d=I.d1;if(!has(d))return null;   /* 班表還沒算到這天 → 背景再看 */
    var p=planRaw(d),pf=((p&&p.flights)||[]).filter(function(x){return x&&x.code===P.code&&x.fr===P.f.fr&&x.to===P.f.to})[0],el=I.tF-I.t0,now=new Date().toISOString();
    if(!pf){s.crew={v:CV,sig:sig,need:null,elapsed:el,at:now};return s.crew}
    var cap=+((pf.complement||{}).cap)||0,cn=(pf.complement||{}).n||(pf.pilots||[]).length;
    if(!cap||el<=cap){s.crew={v:CV,sig:sig,need:false,elapsed:el,cap:cap,n:cn,at:now};return s.crew}
    var pool=null;try{pool=kgmCrewPoolR121()}catch(_){}if(!pool)return null;
    var by={};(pool.pilots||[]).concat(pool.cabin||[]).forEach(function(x){if(x&&x.empId)by[x.empId]=x});
    /* 1201A 第四輪（使用者：「你圖二的這些 is made up? cannot!!」→「C不能mock」）：組員池每一位的機型族／職級／國籍都固定（cw1201）、組員名單查得到，
       接手組員從組員池挑（同職級、機師同機型族、前後一天沒勤務）；找不到就列出來請人工安排。 */
    var RS=realMap();
    var B={};[addD(I.d2,-1),I.d2,addD(I.d2,1)].forEach(function(x){busyOn(x,B)});var B2={};busyOn(addD(I.d2,-2),B2);(pf.pilots||[]).concat(pf.cabin||[]).forEach(function(c){if(c)B[c.empId]=1});
    Object.keys(S.flightOverrides||{}).forEach(function(kk){var c=((S.flightOverrides[kk]||{}).stopR1201A||{}).crew;if(kk!==k&&c&&c.ins&&Math.abs(Date.parse(c.d2||'2000-01-01')-Date.parse(I.d2))<=2*864e5)c.ins.forEach(function(x){B[x.inId]=1})});   /* 別的中停換人已經用掉的 */
    var sb=[];try{var p2=has(I.d2)?planRaw(I.d2):null;sb=((p2&&p2.standby)||[]).map(function(x){return x.empId})}catch(_){}
    var bkk=/BKK/.test(P.f.fr+P.f.to+s.ap),fam=FM(pf.type);
    function off(id){try{return !!(window.kgmCrewOffR928&&window.kgmCrewOffR928(id,I.d2))}catch(_){return false}}
    function pick(role,c){var rc=c.rankCode||c.rank,L0=role==='pilot'?(pool.pilots||[]):(pool.cabin||[]);
      var ok=function(x){if(!x||(RS[x.empId]&&RS[x.empId].role!==role)||B[x.empId]||off(x.empId)||(x.base||'TPE')!=='TPE'||(!bkk&&x.nat22==='TH'))return false;return role==='pilot'?(x.role==='pilot'&&(x.fam||x.rating)===fam&&x.rank===rc):(x.role==='cabin'&&x.rank===rc)};
      /* 1201A 第七輪：引擎待命名單之後，先挑排了「在家待命」的人（sb1201；每個位置最多看 HS 位，每位要算一次個人班表） */
      /* 1207A（使用者：「這次後台格外卡頓」）：原本每個位置要算最多 6 位候選人的 60 天個人班表（每位 60～150ms）→ 一個中停重算 87 秒、整頁卡住。
         改用已經算好的組員班表：接手日前 2 天到後 1 天都沒有勤務的人＝在家待命（跟 sb1201 飛完休 2 天的規則一致），不再算個人班表。 */
      var all=L0.filter(ok).sort(function(a,b){return H(I.d2+P.code+a.empId)-H(I.d2+P.code+b.empId)}),hs=all.filter(function(x){return !B2[x.empId]}).slice(0,1);
      var tiers=[sb.map(function(id){return by[id]}).filter(ok),hs,all.filter(function(x){return x.reserve}),all];
      for(var t=0;t<tiers.length;t++){var L=tiers[t];if(L.length){if(t===0)L.sort(function(a,b){return H(I.d2+P.code+a.empId)-H(I.d2+P.code+b.empId)});B[L[0].empId]=1;return {x:L[0],from:['standby','homeSb','reserve','pool'][t]}}}return null}
    var ins=[],miss=0,missL=[];
    (pf.pilots||[]).forEach(function(c){if(!c)return;var r=pick('pilot',c);if(!r){miss++;missL.push({role:'pilot',outId:c.empId,outName:c.name,posZH:c.posZH||c.rank||'',virt:!RS[c.empId]});return}ins.push({role:'pilot',outId:c.empId,outName:c.name,outVirt:!RS[c.empId],inId:r.x.empId,inName:r.x.name,pos:c.posCode||'',posZH:c.posZH||c.rank||'',from:r.from})});
    (pf.cabin||[]).forEach(function(c){if(!c)return;var r=pick('cabin',c);if(!r){miss++;missL.push({role:'cabin',outId:c.empId,outName:c.name,posZH:c.posZH||c.rank||'',virt:!RS[c.empId]});return}ins.push({role:'cabin',outId:c.empId,outName:c.name,outVirt:!RS[c.empId],inId:r.x.empId,inName:r.x.name,pos:c.posCode||'',posZH:c.posZH||c.rank||'',from:r.from})});
    var rec={v:CV,sig:sig,need:true,elapsed:el,cap:cap,n:cn,ins:ins,miss:miss,missL:missL,d1:d,d2:I.d2,dA:I.dA,ap:s.ap,code:P.code,fr:P.f.fr,to:P.f.to,type:pf.type||'',dhIn:dhIn(I),dhBack:dhBack(I),at:now};
    s.crew=rec;
    try{if(typeof notifyStaff==='function'){var Z=z(),m2=I.d2.slice(5).replace('-','/'),m1=I.d1.slice(5).replace('-','/');
      ins.forEach(function(x){
        notifyStaff(x.inId,Z?('【中停換組員・'+({standby:'待命',homeSb:'待命',reserve:'後備'}[x.from]||'')+'接手】'+m2+' '+P.code+' '+s.ap+'→'+P.f.to+' '+s.dep+' 起飛，請接手執飛（原 '+x.outName+'）。'+(rec.dhIn?('請搭 '+rec.dhIn.date.slice(5).replace('-','/')+' '+rec.dhIn.code+' '+rec.dhIn.dep+' TPE→'+s.ap+'（DH）前往。'):('TPE→'+s.ap+' 沒有 KGM 直飛班，交通另行通知。')))
          :('[Stop crew change] Please operate '+P.code+' '+s.ap+'→'+P.f.to+' on '+m2+' (replacing '+x.outName+').'));
        notifyStaff(x.outId,Z?('【中停換組員】'+m1+' '+P.code+' 改為經停 '+s.ap+'，您飛到 '+s.ap+' 為止（'+s.ap+'→'+P.f.to+' 由 '+x.inName+' 接手）。'+(rec.dhBack?('落地休息 10 小時後在 '+s.ap+' 待命（'+s.ap+'→TPE 的班缺人就接手），沒被叫用就搭 '+rec.dhBack.date.slice(5).replace('-','/')+' '+rec.dhBack.code+' '+rec.dhBack.dep+' '+s.ap+'→TPE（DH）回台北。'):'回程交通另行通知。')+'本班照原排班計薪。')
          :('[Stop crew change] You operate '+P.code+' only to '+s.ap+'; '+x.inName+' takes over. Paid as rostered.'))})}}catch(_){}
    return rec}
  window.kgmStopCrewEvalR1201A=crewEval;
  function realMap(){var m={};try{(S.staff||[]).forEach(function(x){if(x&&x.empId&&(x.employmentStatus||'active')==='active'&&x.active!==false&&(x.role==='pilot'||x.role==='cabin'))m[x.empId]=x})}catch(_){}return m}   /* 跟組員名單（staff196）同一個條件 */
  function tick(){try{if(!window.KGM_FULLDONE_1006A)return;var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;var O=S.flightOverrides||{},t=addD(T(),-1),ch=0;
      Object.keys(O).forEach(function(k){var ov=O[k],s=ov&&ov.stopR1201A;if(!s||!s.ap||k.split('_').pop()<t)return;if(s.crew&&s.crew.sig===sigOf(s,ov)&&s.crew.v===CV)return;if(crewEval(k))ch++});
      if(ch){window.__st1201v=(window.__st1201v||0)+1;try{save()}catch(_){}}}catch(e){try{console.warn('st1201 tick',e)}catch(_){}}}
  window.kgmStopCrewTickR1201A=tick;setInterval(tick,60000);setTimeout(tick,20000);
  function crewHtml(s){var c=s.crew,Z=z();
    if(!c)return '<div class="st1201-c">'+(Z?'組員：這天的組員班表還沒算好；算好後系統會自動判斷要不要在中停站換組員（背景每分鐘看一次）。':'Crew: decided automatically once this day\'s roster is built.')+'</div>';
    if(c.need===null)return '<div class="st1201-c">'+(Z?'組員：班表上這一班沒有派組員，不需換人。':'Crew: none rostered on this flight.')+'</div>';
    if(!c.need)return '<div class="st1201-c ok">'+(Z?('組員：原組員飛完全程（起飛到最後落地 '+hm(c.elapsed)+'，'+c.n+' 人制上限 '+hm(c.cap)+'）。'):('Crew: original crew continues ('+hm(c.elapsed)+' ≤ '+hm(c.cap)+').'))+'</div>';
    var src={homeSb:Z?'在家待命':'home standby',standby:Z?'待命':'standby',reserve:Z?'後備':'reserve',pool:Z?'前後一天沒勤務':'off duty'},vt=function(v){return ''};
    return '<div class="st1201-c chg"><b>'+(Z?'中停站換組員':'Crew change at stop')+'</b>　'+(Z?('起飛到最後落地 '+hm(c.elapsed)+'，超過 '+c.n+' 人制上限 '+hm(c.cap)+' → '+E(c.ap)+'→'+E(c.to)+' 由接手組員執飛'):(hm(c.elapsed)+' > '+hm(c.cap)))
      +'<ul>'+(c.ins||[]).map(function(x){return '<li>'+E(x.posZH||x.pos||x.role)+'　'+E(x.outName)+vt(x.outVirt)+' → <b>'+E(x.inName)+'</b>（'+E(x.inId)+'・'+src[x.from]+'）</li>'}).join('')+'</ul>'
      +(c.miss?'<p class="warn">'+(Z?('以下 '+c.miss+' 個位置找不到可派的組員（同職級、同機型族、前後一天沒勤務的人都排滿了），原組員仍排在全程，請人工安排：'):(c.miss+' position(s) unfilled; original crew still rostered — assign manually:'))+'</p><ul class="miss">'+(c.missL||[]).map(function(x){return '<li>'+E(x.posZH||x.role)+'　'+E(x.outName)+vt(x.virt)+'</li>'}).join('')+'</ul>':'')
      +'<p>'+(c.dhIn?((Z?'接手組員 DH：':'Inbound DH: ')+E(c.dhIn.date.slice(5)+' '+c.dhIn.code+' '+c.dhIn.dep+' TPE→'+c.ap)):(Z?('TPE→'+E(c.ap)+' 在接手起飛前三天內沒有 KGM 航班可以調派，接手組員交通請另外安排。'):'No KGM flight to position crew.'))
      +'<br>'+(c.dhBack?((Z?'原組員回程：在 '+E(c.ap)+' 休息 10 小時後待命，'+E(c.ap)+'→TPE 的班缺人就接手；沒被叫用就搭 ':'Return: standby at '+E(c.ap)+', else DH on ')+E(c.dhBack.date.slice(5)+' '+c.dhBack.code+' '+c.dhBack.dep+' '+c.ap+'→TPE')+(Z?'（DH）回台北':'')):(Z?'原組員回程沒有 KGM 直飛班，請另外安排。':'No KGM return flight.'))+'</p></div>'}
  /* 班表最外層：那一班標中停；要換人 → 原組員那一段到中停站為止、接手組員多 DH＋第二段、原組員隔天 DH 回台北 */
  var IX=null,IXV=-1,IXT=0;
  function ix(){var now=Date.now();if(IX&&IXV===window.__st1201v&&now-IXT<5000)return IX;IX={};IXV=window.__st1201v;IXT=now;var O=S.flightOverrides||{};
    Object.keys(O).forEach(function(k){var ov=O[k],s=ov&&ov.stopR1201A;if(!s||!s.ap||/^(Cancelled|Diverted)$/.test(ov.status||''))return;var P=parts(k);if(!P)return;
      var e={k:k,P:P,s:s,c:(s.crew&&s.crew.sig===sigOf(s,ov)&&s.crew.v===CV)?s.crew:null},dd=[P.date];if(dd.indexOf(addD(P.date,+ov.depDD||0))<0)dd.push(addD(P.date,+ov.depDD||0));
      if(e.c&&e.c.need){[e.c.d2,e.c.dhIn&&e.c.dhIn.date,e.c.dhBack&&e.c.dhBack.date].forEach(function(x){if(x&&dd.indexOf(x)<0)dd.push(x)})}
      dd.forEach(function(x){(IX[x]=IX[x]||[]).push(e)})});return IX}
  function applyPlan(d,r){try{if(!r||!r.flights)return r;var L=ix()[d];if(!L)return r;
      L.forEach(function(e){var I=info(e.P.f,e.P.date);if(!I||I.d1!==d)return;r.flights.forEach(function(f){if(!f||f.code!==e.P.code||f.fr!==e.P.f.fr||f.to!==e.P.f.to)return;
        f.stopR1201A={ap:e.s.ap,arr:e.s.arr,dep:e.s.dep};   /* route 不改（別的程式拿 route 拆起訖） */
        if(e.c&&e.c.need)f.crewChangeR1201A={ap:e.s.ap,ins:e.c.ins,miss:e.c.miss};else delete f.crewChangeR1201A})})}catch(_){}return r}
  function applyRos(empId,r){try{if(!empId||!Array.isArray(r))return r;var X=ix(),Z=z();
      r.forEach(function(x){if(!x||!x.date||!X[x.date])return;X[x.date].forEach(function(e){var c=e.c;if(!c||!c.need)return;var I=info(e.P.f,e.P.date);if(!I)return;
        (c.ins||[]).forEach(function(m){
          if(m.outId===empId&&x.date===c.d1){(x.legs||[]).forEach(function(l,i){if(l&&!l.deadhead&&!l.stopOutR1201A&&l.code===c.code&&l.fr===c.fr){
              x.legs[i]=Object.assign({},l,{to:c.ap,route:c.fr+'–'+c.ap,arr:e.s.arr,block:I.tA-I.t0,blockStr:hm(I.tA-I.t0),stopOutR1201A:1,remark:(Z?('中停 '+c.ap+' 換組員（'+c.ap+'→'+c.to+' 由 '+m.inName+' 接手），照原排班計薪'):('Crew change at '+c.ap+'; paid as rostered'))})}})}
          if(m.outId===empId&&c.dhBack&&x.date===c.dhBack.date&&!(x.legs||[]).some(function(l){return l&&l.stopDhR1201A===2}))(x.legs=x.legs||[]).push({code:'DH',route:c.ap+'–TPE',fr:c.ap,to:'TPE',dep:c.dhBack.dep,arr:c.dhBack.arr,type:'—',tail:'',block:0,blockStr:'DH',rank:'',deadhead:true,dhR913:true,remark:Z?'待命兼 DH · 中停換組員回程（沒被叫用就以旅客身分回台北）':'Standby / DH · return after stop crew change',dhFlightR1004B:c.dhBack.code,dhOpR1004B:'',dhDateR1004B:c.dhBack.date,date:x.date,stopDhR1201A:2});
          if(m.inId===empId&&c.dhIn&&x.date===c.dhIn.date&&!(x.legs||[]).some(function(l){return l&&l.stopDhR1201A===1}))(x.legs=x.legs||[]).push({code:'DH',route:'TPE–'+c.ap,fr:'TPE',to:c.ap,dep:c.dhIn.dep,arr:c.dhIn.arr,type:'—',tail:'',block:0,blockStr:'DH',rank:'',deadhead:true,dhR913:true,remark:Z?'DH · 中停接手前往':'DH · positioning for stop crew change',dhFlightR1004B:c.dhIn.code,dhOpR1004B:'',dhDateR1004B:c.dhIn.date,date:x.date,stopDhR1201A:1});
          if(m.inId===empId&&x.date===c.d2&&!(x.legs||[]).some(function(l){return l&&l.stopInR1201A})){(x.legs=x.legs||[]).push({code:c.code,route:c.ap+'–'+c.to,fr:c.ap,to:c.to,dep:e.s.dep,arr:I.arr,type:c.type,tail:'',block:I.tF-I.tD,blockStr:hm(I.tF-I.tD),rank:(Z?(({standby:'待命',homeSb:'待命',reserve:'後備'}[m.from]||'')+'接手（原 '):'Cover (was ')+m.outName+')',deadhead:false,dhR913:false,remark:Z?('中停 '+c.ap+' 換組員接手'):'Stop crew change cover',date:x.date,stopInR1201A:1});
            x.blockMin=(+x.blockMin||0)+(I.tF-I.tD);x.standby=null}
          (x.legs||[]).sort(function(a,b){return String(a.dep||'').localeCompare(String(b.dep||''))})})})})}catch(_){}return r}
  function wrapPlan(){var O=window.kgmCrewPlanR121;if(typeof O!=='function'||O.__st1201)return;INNER=O;var w=function(d){return applyPlan(d||T(),O.apply(this,arguments))};try{Object.keys(O).forEach(function(k){if(!(k in w))w[k]=O[k]})}catch(_){}w.__st1201=1;window.kgmCrewPlanR121=w}
  function wrapRos(){var O=window.kgmRosterR196;if(typeof O!=='function'||O.__st1201)return;var w=function(empId){return applyRos(empId,O.apply(this,arguments))};try{Object.keys(O).forEach(function(k){if(!(k in w))w[k]=O[k]})}catch(_){}w.__st1201=1;window.kgmRosterR196=w}
  /* 訂位行程（segs7：我的行程、行程管理、報到、登機證、艙單）讀 kgmApplySeasonR112／kgmSeasonLegR205（季節時刻）→ 那一天那一班換成實際時刻（最後抵達、總時間），標 stopR1201A */
  function baseF(code,fr,to){var A=[].concat(typeof FLIGHTS!=='undefined'?FLIGHTS:[],S.customFlights||[]);for(var i=0;i<A.length;i++){var x=A[i];if(x&&x.code===code&&x.fr===fr&&x.to===to&&!x.via&&!x.partner)return x}return null}
  function quick(code,date){var L=ix()[date];return !!(L&&L.some(function(e){return e.P.code===code}))}   /* 這天這班沒有中停 → 直接回原值（熱路徑） */
  /* 1207A（使用者：「我在航班動態更改一個未來航班的時間 販賣系統不會更新」）：後台航班狀態改的時刻（S.flightOverrides 的 dep／arr）原本只有航班動態看得到；
     販售查詢（sortedFlights）只套航線管理的時刻（getBOV）。→ 人工改的時刻（系統的預估延誤 autoDelayR1023A、取消、轉降除外；中停另外處理）套到：
     販售查詢（搜尋結果、選位、訂位帶入的時刻）、已訂位行程的航段時刻（kgmApplySeasonR112／kgmSeasonLegR205：行程管理、報到、登機證）。
     抵達沒填 → 照原本的飛行時間推算。 */
  function manOv(code,fr,to,date){var O=S.flightOverrides||{},ov=O[code+'_'+fr+'_'+to+'_'+date]||O[code+'_'+date];if(!ov||!ov.dep||ov.autoDelayR1023A||/^(Cancelled|Diverted)$/.test(ov.status||'')||(ov.stopR1201A&&ov.stopR1201A.ap))return null;return ov}
  function tco(r,code,fr,to,date){try{if(!r||!date||r.via||r.partner||r.codeshare||!/^KX\d+$/.test(String(code||'')))return r;var ov=manOv(code,fr||r.fr,to||r.to,date);if(!ov)return r;
      var F0=fr||r.fr,T0=to||r.to,dDD=+ov.depDD||0,dep=pad(ov.dep)||r.dep,d1=addD(date,dDD),t0=absM(d1,dep,F0),arr,dd,t1;
      if(ov.arr){arr=pad(ov.arr);dd=+ov.arrDD||0;t1=absM(addD(d1,dd),arr,T0)}else{var o0=absM(date,r.dep,F0),o1=absM(addD(date,+r.dd||0),r.arr,T0),blk=(+r.dur>0?+r.dur:(o1-o0));t1=t0+blk;var la=loc(t1,T0,d1);arr=la.hm;dd=la.dd}
      if(dep===r.dep&&arr===r.arr&&dd===(+r.dd||0)&&!dDD)return r;var m=t1-t0;
      return Object.assign({},r,{dep:dep,arr:arr,dd:dd+dDD,dur:m,durStr:Math.floor(m/60)+'h '+(m%60)+'m',timeChgR1207A:{was:(r.dep||'')+'-'+(r.arr||''),depDD:dDD,dd0:+r.dd||0}})}catch(_){return r}}
  window.kgmManTimeR1207A=function(r,date){return tco(r,r&&r.code,r&&r.fr,r&&r.to,date)};
  var SF1207=null,SFN1207=0;   /* 一定要是最外層（bt26 之後裝的話會把季節時刻蓋回去）→ 不是我的就再包一次（套兩次結果一樣） */
  function sfInstall1207(){var O=window.sortedFlights;if(typeof O!=='function'||O===SF1207||SFN1207>=12)return;SFN1207++;var w=function(fr,to,date){var r=O.apply(this,arguments);if(!date||!Array.isArray(r))return r;var ch=0;
      var out=r.map(function(it){var c=tco(it,it&&it.code,it&&it.fr,it&&it.to,date);if(c!==it)ch++;
        /* 1207A 第十輪：松山 A／B 線 A339R／B78X 每天對調 → 販售查詢的航班物件帶當天機型（座位圖、艙等、訂位紀錄都讀 f.acft） */
        try{var tp7=c&&!c.via&&window.kgmTsaTypeR1207A&&window.kgmTsaTypeR1207A(c.code,date);if(tp7&&c.acft!==tp7)c=Object.assign({},c,{acft:tp7})}catch(_){}
        return c});if(ch)out.sort(function(a,b){return String(a.dep||'').localeCompare(String(b.dep||''))});return out};
    try{Object.keys(O).forEach(function(k){if(!(k in w))w[k]=O[k]})}catch(_){}w.__st1207=1;SF1207=w;window.sortedFlights=w;try{sortedFlights=w}catch(_){}}
  function legStop(r,code,fr,to,date){try{if(!r||!date||r.via||r.partner)return r;if(!quick(code,date))return tco(r,code,fr,to,date);var f=baseF(code,fr,to);if(!f)return r;var I=info(f,date);if(!I)return r;var m=I.tF-I.t0;
      return Object.assign({},r,{dep:I.dep,arr:I.arr,dd:I.aDD-I.dDD,dur:m,durStr:Math.floor(m/60)+'h '+(m%60)+'m',stopR1201A:I.s.ap,stopArrR1201A:I.s.arr,stopDepR1201A:I.s.dep})}catch(_){return r}}
  function wrapSea(){var A=window.kgmApplySeasonR112;if(typeof A==='function'&&!A.__st1201){var wa=function(f,date){var r=A.apply(this,arguments);return f?legStop(r,f.code,f.fr,f.to,date):r};try{Object.keys(A).forEach(function(k){if(!(k in wa))wa[k]=A[k]})}catch(_){}wa.__st1201=1;window.kgmApplySeasonR112=wa}
    var L=window.kgmSeasonLegR205;if(typeof L==='function'&&!L.__st1201){var wl=function(code,fr,to,date){return legStop(L.apply(this,arguments),code,fr,to,date)};try{Object.keys(L).forEach(function(k){if(!(k in wl))wl[k]=L[k]})}catch(_){}wl.__st1201=1;window.kgmSeasonLegR205=wl}}
  function hook2(){wrapPlan();wrapRos();wrapSea();sfInstall1207()}
  hook2();[0,3000,9000,25000,60000,100000,150000].forEach(function(t){setTimeout(hook2,t)});setInterval(hook2,15000);
  try{var cs=document.createElement('style');cs.id='st1201-css';cs.textContent=
    '.st1201{background:#F4F9F6;border:1px dashed rgba(11,61,46,.35);border-radius:12px;padding:10px 12px;margin:2px 0}'
   +'.st1201-h b{display:block;font-size:12.5px;color:#0B3D2E}.st1201-h small{display:block;font-size:11px;color:#55605B;line-height:1.6;margin:2px 0 8px}'
   +'.st1201{padding:14px 16px!important}.st1201-row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;padding:10px 0;border-top:1px dashed rgba(11,61,46,.18)}.st1201-n{flex:0 0 26px;height:26px;border-radius:50%;background:#0B3D2E;color:#fff;font:800 12px system-ui;display:inline-flex;align-items:center;justify-content:center;margin-bottom:6px}'
   +'.st1201-g{display:grid;grid-template-columns:28px minmax(190px,1fr) 118px 104px 118px 104px;column-gap:10px;align-items:center;margin-top:4px}'
   +'.st1201-gh,.st1201-gr{display:contents}.st1201-gh span{font:700 10.5px system-ui,sans-serif;letter-spacing:.06em;color:#7A857F;padding:0 2px 6px;border-bottom:1px solid rgba(11,61,46,.15)}'
   +'.st1201-gr>*{margin:8px 0}.st1201-g .inp,.st1201-g select{width:100%!important;min-width:0!important;box-sizing:border-box;height:38px;font-variant-numeric:tabular-nums}.st1201-g .st1201-slot{display:block;min-width:0}'
   +'.st1201-ap{display:flex;align-items:baseline;gap:8px;min-width:0;flex-wrap:wrap}.st1201-ap b{font:800 15px ui-monospace,Menlo,monospace;color:#0B3D2E;letter-spacing:.04em}.st1201-ap span{font-size:13px;color:#33443C}.st1201-ap em{font-style:normal;font-size:10.5px;font-weight:700;color:#8A938E;padding:1px 7px;border-radius:999px;background:#E8EFEB}'
   +'.st1201-gr.stop .st1201-ap{flex-direction:column;align-items:stretch;gap:4px}.st1201-gr.stop .st1201-ap em{align-self:flex-start}.st1201-sp{display:flex;gap:6px;align-items:center}.st1201-sp>*:first-child{flex:1 1 auto;min-width:0}'
   +'.st1201-na{color:#B9BFBB;text-align:center;font-size:13px}.st1201-g .st1201-n{margin:0}'
   +'.st1201-sp .st1201-x{margin:0;flex:0 0 30px;width:30px;height:30px;padding:0;border-radius:50%;font-size:13px}'
   +'@media(max-width:820px){.st1201-g{grid-template-columns:24px minmax(0,1fr) 78px minmax(0,1fr) 78px;column-gap:8px}.st1201-gh>:nth-child(2){display:none}.st1201-gh>:nth-child(3),.st1201-gr>:nth-child(3){grid-column:2}.st1201-gr>.st1201-n{grid-column:1}.st1201-gr>.st1201-ap{grid-column:2/-1;margin-bottom:0}.st1201-gr>:nth-child(n+3){margin-top:4px}}'
   +'.st1201-f{flex:1 1 150px;min-width:120px}.st1201-f.s{flex:0 0 110px;min-width:96px}.st1201-f label{display:block;font:700 10.5px system-ui,sans-serif!important;letter-spacing:.08em;color:#55605B!important;margin-bottom:5px!important}.st1201-slot{display:block}.st1201-slot small{display:none}'
   +'.k920-t tr.k1201-real td{background:#FFF8E6!important}.k1201-rb{display:inline-block;margin-left:6px;font-style:normal;font-size:10px;font-weight:800;padding:1px 7px;border-radius:999px;background:#C9A661;color:#1F2A25}'
   +'.st1201-x{margin-left:8px;border:1px solid #D9B8B0;background:#fff;color:#A3412F;border-radius:999px;padding:1px 9px;font:700 10.5px system-ui;cursor:pointer;letter-spacing:0}.st1201-x:hover{background:#A3412F;color:#fff}.st1201-mv{margin-top:6px}'
   +'.st1201-pv{margin-top:6px;padding:9px 12px;border-radius:10px;background:#fff;border:1px solid #CFE3D8;font-size:12.5px;color:#33443C;line-height:1.6}.st1201-pv b{font-family:ui-monospace,Menlo,monospace;color:#0B3D2E}.k1205-ed>div:nth-child(2){grid-template-columns:repeat(6,minmax(0,1fr))!important;column-gap:16px!important;row-gap:14px!important}.k1205-ed>div:nth-child(2)>div{grid-column:1/-1!important;order:9}.k1205-ed>div:nth-child(2)>div:has(>#adStatus){order:1}.k1205-ed>div:nth-child(2)>div:has(>#adAcft){order:2}.k1205-ed>div:nth-child(2)>#k23TailBox{order:3}.k1205-ed>div:nth-child(2)>.st1201{order:4}.k1205-ed>div:nth-child(2)>div:has(>#adDivertTo),.k1205-ed>div:nth-child(2)>.k28-dvc{order:5}.k1205-ed>div:nth-child(2)>div:has(>#adDepRemark){order:11}.k1205-ed>div:nth-child(2)>div:has(>#adArrRemark){order:12}.k1205-ed>div:nth-child(2)>div:empty{display:none}.k1205-ed>div:nth-child(2)>div:has(>#adStatus),.k1205-ed>div:nth-child(2)>div:has(>#adAcft){grid-column:span 3!important}.k1205-ed>div:nth-child(2)>div:has(>.k1205-n){order:10;font-size:12.5px!important;color:#0B3D2E!important;font-weight:800!important;border-top:1px solid #EAE5D7!important;padding-top:14px!important}.k1205-ed>div:nth-child(2)>div:has(>#adDepRemark),.k1205-ed>div:nth-child(2)>div:has(>#adArrRemark){grid-column:span 3!important}.k1205-ed>div:nth-child(2)>div:has(>#adStatus)>label,.k1205-ed>div:nth-child(2)>div:has(>#adAcft)>label{font-size:12.5px!important;font-weight:800!important;color:#0B3D2E!important;letter-spacing:0!important;text-transform:none!important}.k1205-ed label small{font-weight:600;color:#8A938E;font-size:10.5px;letter-spacing:.06em;margin-left:4px}.k1205-n{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#0B3D2E;color:#fff!important;font:800 10.5px system-ui!important;margin-right:7px;vertical-align:1px}.k1205-ed #k23TailBox{border-radius:12px}.k1205-ed .k23-tb-list:not(.k1205-all) .k23-tb-t.busy:not(.cur),.k1205-ed .k23-tb-list:not(.k1205-all) .k23-tb-t.away:not(.cur){display:none}.k1205-tbt{margin-top:8px;border:1px dashed #C9D6CF;background:#fff;color:#55605B;border-radius:999px;padding:5px 14px;font-size:11.5px;cursor:pointer}.k1205-tbt:hover{border-color:#0B3D2E;color:#0B3D2E}.st1201-cw{margin-top:7px;padding-top:7px;border-top:1px dashed #D9E6DE;font-size:12px;line-height:1.6}.st1201-cw.chg{color:#8A4A12}.st1201-cw.chg b{font-family:inherit;color:#B4531E}.st1201-cw.ok{color:#2F6B57}.st1201-cw.wait{color:#6B6455}'
   +'.fs20-stop .st1201-o{color:#8A6D1F}'
   +'.st1201-c{margin-top:8px;font-size:12px;color:#33443C;background:#fff;border:1px solid #E4E9E6;border-radius:10px;padding:8px 12px;line-height:1.65}.st1201-c.ok{border-color:#CFE3D8}.st1201-c.chg{border-color:#E7D6A8;background:#FFFCF3}'
   +'.st1201-c ul{margin:4px 0 4px 18px;padding:0}.st1201-c p{margin:4px 0 0}.st1201-c .warn{color:#B4531E;font-weight:700}.st1201-c ul.miss li{color:#8A4A2A}.k1201-more{margin:8px 12px 2px;font-size:11.5px;color:#7A7468}.st1201-v{font-style:normal;font-size:10px;font-weight:700;margin-left:5px;padding:0 6px;border-radius:999px;background:#EEE9DD;color:#7A7468}'
   +'.st1201-pax{margin:18px auto 0;max-width:1040px;width:calc(100% - 32px);box-sizing:border-box;border:1px solid #E7D6A8;border-left:4px solid #C9A661;border-radius:16px;background:#FFFCF3;padding:14px 18px;box-shadow:0 6px 18px rgba(160,130,50,.08)}'
   +'.st1201-pax p{margin:8px 0 0;font-size:13px;color:#33443C;line-height:1.7}.st1201-pax p b{color:#0B3D2E;font-family:ui-monospace,Menlo,monospace}.st1201-pax p span{font:600 12.5px ui-monospace,Menlo,monospace;color:#5E5232}'
   +'.st1201-pax small{display:block;margin-top:8px;font-size:11.5px;color:#7A7468}.st1201-chip{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.12em;padding:3px 10px;border-radius:999px;background:#FBF1D6;color:#7A5B12;border:1px solid #E7D6A8}';
    (document.head||document.documentElement).appendChild(cs)}catch(_){}
})();
