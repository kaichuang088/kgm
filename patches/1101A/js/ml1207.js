/* ══ 1207A 第五輪：模擬訂位不寄信——擋的那層提早到第一段程式 ══
   1120A mail120 在 fetch 最底層擋「只提到模擬訂位」的寄信請求，但它在很後面的程式裡，開頁約 6.5 秒才裝好；
   重新整理時，網站在約 3.5 秒就把所有訂位的報到提醒／BigDeal 開放信註冊（/schedule/booking-notifications）整批送出
   → 實測重新整理一次 1,623 次全部在擋之前送出（組員調位 DH 訂位 524 筆＋模擬旅客訂位，收件人都是模擬信箱）。
   這裡在第一段程式就包住 fetch（後面幾層都是「記住當時的 fetch 再呼叫」，所以都會經過這一層），判斷跟 mail120 相同：
   送往寄信 Worker、內容提到的訂位代號全部是模擬訂位才擋（回「已略過」，呼叫端當成功、不重試）；混到真實訂位就照送。
   模擬判斷優先用 kgmIsMockBookingR1026C（後面才載入），還沒載入前用同一套規則（照抄 1026C isMock）。 */
(function(){
  try{
    var F0=window.fetch;if(typeof F0!=='function'||F0.__ml1207)return;
    var host=function(u){try{return new URL(u,location.href).host}catch(_){return ''}};
    var isWorker=function(u){if(!/^https?:/i.test(u))return false;var h=host(u);if(/workers\.dev$/i.test(h))return true;try{var b=window.kgmWorkerBaseR22&&window.kgmWorkerBaseR22();if(b&&host(b)===h)return true}catch(_){}return false};
    var b64=function(q){try{q=decodeURIComponent(q).replace(/-/g,'+').replace(/_/g,'/');while(q.length%4)q+='=';var bin=atob(q),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder().decode(u)}catch(_){return ''}};
    var text=function(url,init){var t='';try{var b=init&&init.body;if(typeof b==='string'){t+=b;var m=/(?:^|&)p=([^&]+)/.exec(b);if(m)t+=' '+b64(m[1])}}catch(_){}
      try{var q=/[?&]p=([^&]+)/.exec(url);if(q)t+=' '+b64(q[1])}catch(_){}return t};
    var mock0=function(b){if(!b)return true;if(b.simulated||b.simR1010A||b.csSimR1012A||b.dhR929||b.mockR1026C)return true;
      for(var k in b){if(Object.prototype.hasOwnProperty.call(b,k)&&/sim|mock|seed/i.test(k)&&b[k]&&!/^schedChg/.test(k))return true}return false};
    var IDX=null,IDXN=-1,IDXT=0,IDXF=null;
    var idx=function(){var L=[];try{L=(typeof S!=='undefined'&&S&&S.bookings)||[]}catch(_){L=[]}var f=window.kgmIsMockBookingR1026C||null;
      if(IDX&&IDXN===L.length&&IDXF===f&&Date.now()-IDXT<15000)return IDX;IDX={};IDXN=L.length;IDXT=Date.now();IDXF=f;
      L.forEach(function(b){if(!b||!b.pnr)return;var m=false;try{m=f?!!f(b):mock0(b)}catch(_){m=mock0(b)}IDX[String(b.pnr).toUpperCase()]=m});return IDX};
    var mockOnly=function(url,init){var t=text(url,init);if(!t)return false;var re=/"pnr"\s*:\s*"([A-Za-z0-9]{4,8})"/g,m,X=null,any=false,real=false;
      while((m=re.exec(t))){X=X||idx();var k=m[1].toUpperCase();if(!(k in X))continue;any=true;if(X[k])continue;real=true}
      return any&&!real};
    var isMail=function(u){try{return /^\/(send|api\/notify|schedule\/)/.test(new URL(u,location.href).pathname)}catch(_){return false}};   /* 只管寄信的路徑（AI、航班預測等其他請求不經過這裡的判斷） */
    var w=function(input,init){try{var url=typeof input==='string'?input:(input&&input.url)||'';
        if(isWorker(url)&&isMail(url)&&mockOnly(url,init)){window.KGM_MAIL_MOCK_SKIP_R1207A=(window.KGM_MAIL_MOCK_SKIP_R1207A||0)+1;
          return Promise.resolve(new Response(JSON.stringify({ok:true,skipped:'mock',jobs:[]}),{status:200,headers:{'Content-Type':'application/json'}}))}}catch(_){}
      return F0.apply(this,arguments)};
    w.__ml1207=1;w._inner=F0;window.fetch=w;
  }catch(_){}
})();
/* ══ 1207A 第十輪：網站放在 claude.ai artifact 時（使用者：「現在netlify無法使用可以幫我更新在artifact嗎」）
   artifact 的框架不允許 alert／confirm／prompt：confirm 立刻回 false、prompt 回 null、alert 什麼都不顯示
   → 所有「確定要…嗎？」之後的動作都會默默不做。只在 artifact 裡（window.claude 在第一段程式就存在）換成頁面內提示：
   alert＝右下角提示、confirm＝照使用者按的按鈕繼續（提示寫出原本的問題）、prompt＝用預設值。本機檔案與 Netlify 不受影響。 */
(function(){
  try{
    if(typeof window.claude!=='object'||!window.claude||window.top===window||window.__kgmArtDlgR1207A)return;
    window.__kgmArtDlgR1207A=1;
    /* 前台／後台：Netlify 是 index.html＋admin/index.html 兩頁（split.js 只差第一行 KGM_SIDE）；artifact 用同一頁，
       網址結尾 #admin＝後台、沒有＝前台（同一個 artifact 才會共用瀏覽器資料）；換 #admin 時重新載入 */
    if(!window.KGM_SIDE){
      var side=function(){return /^#admin$/i.test(location.hash||'')?'admin':'front'};
      window.KGM_SIDE=side();
      window.addEventListener('hashchange',function(){if(side()!==window.KGM_SIDE){try{location.reload()}catch(_){}}});
    }
    var box=null,q=[];
    function host(){if(box&&document.body&&box.parentNode)return box;if(!document.body)return null;
      box=document.createElement('div');box.id='kgm-art-note';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
      box.style.cssText='position:fixed;right:16px;bottom:88px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;max-width:min(380px,calc(100vw - 32px));pointer-events:none';
      document.body.appendChild(box);return box}
    function note(msg,kind){
      msg=String(msg==null?'':msg);if(!msg)return;
      var b=host();if(!b){q.push([msg,kind]);return}
      var d=document.createElement('div');
      d.style.cssText='pointer-events:auto;background:#0B3D2E;color:#fff;border-left:4px solid #C9A661;border-radius:12px;padding:10px 14px;font:13px/1.55 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.22);white-space:pre-wrap;word-break:break-word;cursor:pointer';
      if(kind){var t=document.createElement('div');t.style.cssText='font-size:11px;font-weight:700;color:#E7D6A8;margin-bottom:2px';t.textContent=kind;d.appendChild(t)}
      var m=document.createElement('div');m.textContent=msg.length>600?msg.slice(0,600)+'…':msg;d.appendChild(m);
      d.onclick=function(){d.remove()};b.appendChild(d);
      while(b.children.length>4)b.removeChild(b.firstChild);
      setTimeout(function(){try{d.remove()}catch(_){}},Math.min(9000,3500+msg.length*40));
    }
    function flush(){if(!q.length||!host())return;var a=q;q=[];a.forEach(function(x){note(x[0],x[1])})}
    document.addEventListener('DOMContentLoaded',flush);setTimeout(flush,1500);
    var zh=function(){try{return LANG!=='en'}catch(_){return true}};
    window.alert=function(m){note(m,'')};
    window.confirm=function(m){note(m,zh()?'已繼續':'Continued');return true};
    window.prompt=function(m,d){note(m,zh()?'已用預設值':'Used default');return d==null?'':String(d)};
  }catch(_){}
})();
