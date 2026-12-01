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
  window.kgmStopFieldsR1201A=function(k){try{var P=parts(k);if(!P)return '';var Z=z(),s=((S.flightOverrides||{})[k]||{}).stopR1201A||{};
      return '<div class="st1201" style="grid-column:1/-1"><div class="st1201-h"><b>'+(Z?'中停其他航點（選填）':'Add an en-route stop (optional)')+'</b>'
        +'<small>'+(Z?'時刻異動時若改成經停，填中停機場與在中停站的抵達／起飛（當地時間）。出發、最終抵達用上面的 New Dep／New Arr（沒填就用班表）。航班動態那一天會拆成 '
          +E(P.f.fr)+'→中停站、中停站→'+E(P.f.to)+' 兩段。清空機場代碼即取消中停。'
          :'Leave the airport blank for nonstop. Departure / final arrival use New Dep / New Arr above.')+'</small></div>'
        +'<div class="st1201-g">'
        +'<div><label>'+(Z?'中停機場':'Stop airport')+'</label><input id="adStopAp" class="inp" maxlength="3" placeholder="'+(Z?'如 KIX':'e.g. KIX')+'" value="'+E(s.ap||'')+'" style="text-transform:uppercase"></div>'
        +'<div><label>'+(Z?'抵達中停站（當地）':'Arrive stop (local)')+'</label><input id="adStopArr" class="inp" placeholder="HH:MM" value="'+E(s.arr||'')+'"></div>'
        +'<div><label>'+(Z?'抵達日':'Arr day')+'</label>'+ddSel('adStopArrDD',s.arrDD)+'</div>'
        +'<div><label>'+(Z?'中停站起飛（當地）':'Depart stop (local)')+'</label><input id="adStopDep" class="inp" placeholder="HH:MM" value="'+E(s.dep||'')+'"></div>'
        +'<div><label>'+(Z?'起飛日':'Dep day')+'</label>'+ddSel('adStopDepDD',s.depDD)+'</div>'
        +'</div></div>'}catch(_){return ''}};
  function readForm(P){var ap=String((document.getElementById('adStopAp')||{}).value||'').toUpperCase().trim();if(!ap)return {clear:true};
    var a=pad((document.getElementById('adStopArr')||{}).value),d=pad((document.getElementById('adStopDep')||{}).value);
    var aDD=+((document.getElementById('adStopArrDD')||{}).value||0),dDD=+((document.getElementById('adStopDepDD')||{}).value||0);
    if(!/^[A-Z]{3}$/.test(ap)||ap===P.f.fr||ap===P.f.to)return {err:z()?'中停機場要填三碼代碼，而且不能是起點或終點':'Stop airport must be a 3-letter code other than origin/destination'};
    if(!a||!d)return {err:z()?'中停站的抵達、起飛時間都要填（HH:MM）':'Fill both arrival and departure at the stop (HH:MM)'};
    var am=aDD*1440+(+a.slice(0,2))*60+(+a.slice(3)),dm=dDD*1440+(+d.slice(0,2))*60+(+d.slice(3));
    if(dm<=am)return {err:z()?'中停站起飛要晚於抵達（同一個當地時間）':'Departure from the stop must be after arrival'};
    return {s:{ap:ap,arr:a,arrDD:aDD,dep:d,depDD:dDD,at:new Date().toISOString(),by:((S.adminUser||{}).empId||'')}}}
  function wrapSave(){var s0=window.doAdminSave;if(typeof s0!=='function'||s0.__st1201)return;
    var w=function(){var k=S.adEditKey||'',P=parts(k),r0=P&&document.getElementById('adStopAp')?readForm(P):null;
      if(r0&&r0.err){alert(r0.err);return}
      var r=s0.apply(this,arguments);
      try{if(r0){var ov=(S.flightOverrides||{})[k];if(ov){if(r0.s)ov.stopR1201A=r0.s;else delete ov.stopR1201A;try{save()}catch(_){}}}}catch(_){}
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
        h=h.replace(/<span class="k29st-(est|why)">[\s\S]*?<\/span>/g,'');   /* 直飛那套預估（EST）不適用經停 → 不寫 */
        h=h?h.replace('<div class="k29st">','<div class="k29st">'+t):'<div class="k29st">'+t+'</div>'}}catch(_){}return h};
    w.__st1201=1;window.kgmAdStNoteR1101B=w}
  wrapNote();setTimeout(wrapNote,0);setTimeout(wrapNote,3000);
  try{var cs=document.createElement('style');cs.id='st1201-css';cs.textContent=
    '.st1201{background:#F4F9F6;border:1px dashed rgba(11,61,46,.35);border-radius:12px;padding:10px 12px;margin:2px 0}'
   +'.st1201-h b{display:block;font-size:12.5px;color:#0B3D2E}.st1201-h small{display:block;font-size:11px;color:#55605B;line-height:1.6;margin:2px 0 8px}'
   +'.st1201-g{display:grid;grid-template-columns:1fr 1.2fr .8fr 1.2fr .8fr;gap:8px}@media(max-width:760px){.st1201-g{grid-template-columns:1fr 1fr}}'
   +'.fs20-stop .st1201-o{color:#8A6D1F}';
    (document.head||document.documentElement).appendChild(cs)}catch(_){}
})();
