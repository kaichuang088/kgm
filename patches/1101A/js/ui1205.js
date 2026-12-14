/* ══ 1201A 第六輪（使用者：「競標管理頁面很醜 not organized」「會員管理、營收分析頁面也太醜 not organized」）══
   只改外觀，資料與功能都不動：依後台分頁在 <html> 加 class（ui1205-fin／ui1205-mem／ui1205-auc），CSS 只作用在那一頁；
   營收分析的數字卡（原本 7 張擠一排、金額超出卡片）→ 自動換行的格子，稅後淨利整列放大；成本拆解改成小卡；
   會員管理把剩下的英文（Users／Miles History／Retro Claims、表頭、Apply）換成中文；
   競標管理的查詢列加標題、變成一張工具卡，各清單的數量變成徽章。每次重畫後（render 包裝＋每 1.5 秒）再套一次，已套過的不重做。 */
(function(){
  function z(){try{return LANG!=='en'}catch(_){return true}}
  var TABC={finance:'ui1205-fin',members:'ui1205-mem',auctions:'ui1205-auc'};
  function txt(el,map){[].forEach.call(el,function(e){var t=e.textContent.trim();if(map[t]!=null&&!e.__ui1205){e.__ui1205=1;e.textContent=map[t]}})}
  function fin(m){var k=null;[].forEach.call(m.querySelectorAll('div'),function(d){if(k||d.childElementCount<5)return;var t=d.textContent;if(/航班數/.test(t)&&/總收入/.test(t)&&/淨利/.test(t)&&[].every.call(d.children,function(c){return c.childElementCount===2}))k=d});
    if(k&&!k.classList.contains('ui1205-kpi')){k.classList.add('ui1205-kpi');[].forEach.call(k.children,function(c){if(/淨利/.test(c.firstElementChild.textContent))c.classList.add('ui1205-net')})}
    [].forEach.call(m.querySelectorAll('div'),function(d){if(d.childElementCount===0&&/^成本拆解：/.test(d.textContent.trim())&&!d.__ui1205){d.__ui1205=1;var parts=d.textContent.trim().replace(/^成本拆解：/,'').split('・');
      d.className='ui1205-cost';d.innerHTML='<b>'+(z()?'成本拆解':'Cost breakdown')+'</b>'+parts.map(function(p){var q=p.split(/\s(?=NT\$)/);return '<span>'+q[0]+'<i>'+(q[1]||'')+'</i></span>'}).join('')}})}
  function mem(m){if(!z())return;
    txt(m.querySelectorAll('.k192-tabs button'),{'Users':'會員','Miles History':'哩程紀錄','Retro Claims':'補登申請'});
    txt(m.querySelectorAll('th'),{'ID':'會員號','NAME':'姓名','LEVEL':'等級','MILES':'哩程','ADJUST MILES (WITH REASON)':'調整哩程（要填原因）','Adjust Miles (with reason)':'調整哩程（要填原因）','ID ':'會員號','Name':'姓名','Level':'等級','Miles':'哩程'});
    [].forEach.call(m.querySelectorAll('input'),function(i){if(i.placeholder==='±amount')i.placeholder='±哩程';else if(i.placeholder==='Reason (required)')i.placeholder='原因（必填）'});
    txt(m.querySelectorAll('button'),{'Apply':'套用'})}
  function auc(m){if(z())[].forEach.call(m.querySelectorAll('.k40lv-gh small,.k40lv-gh span'),function(e){if(/Available Seats/.test(e.textContent)&&!e.__ui1205b){e.__ui1205b=1;e.textContent=e.textContent.replace(/Available Seats/g,'可售座位')}});var bar=m.querySelector('.k920-bar');if(bar&&!bar.__ui1205){bar.__ui1205=1;var h=document.createElement('div');h.className='ui1205-barh';h.textContent=z()?'查詢競標（日期、班號，或 PNR／會員卡號）':'Find auctions (date, flight, PNR / member no.)';bar.insertBefore(h,bar.firstChild)}}
  function paint(){try{var on=S.view==='admin'&&S.adminAuthed,tab=on?S.adminTab:'',R=document.documentElement;
      Object.keys(TABC).forEach(function(k){R.classList.toggle(TABC[k],tab===k)});var m=document.querySelector('#app .p-admin-main');if(!m||!TABC[tab])return;
      if(tab==='finance')fin(m);else if(tab==='members')mem(m);else if(tab==='auctions')auc(m)}catch(_){}}
  function hook(){var r0=window.render;if(typeof r0!=='function'||r0.__ui1205)return;var w=function(){var r=r0.apply(this,arguments);try{paint()}catch(_){}return r};try{Object.keys(r0).forEach(function(k){if(!(k in w))w[k]=r0[k]})}catch(_){}w.__ui1205=1;window.render=w;try{render=w}catch(_){}}
  hook();[0,1500,5000,15000].forEach(function(t){setTimeout(hook,t)});setInterval(paint,1500);
  try{var cs=document.createElement('style');cs.id='ui1205-css';cs.textContent=''
    /* 營收分析 */
    +'html.ui1205-fin .ui1205-kpi{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px!important}'
    +'html.ui1205-fin .ui1205-kpi>div{min-width:0!important;padding:12px 16px!important;border-radius:14px!important;background:#fff}'
    +'html.ui1205-fin .ui1205-kpi>div>div:last-child{font-size:18px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}'
    +'html.ui1205-fin .ui1205-kpi>.ui1205-net{grid-column:1/-1;background:#F1F7F3!important;border-color:#CFE3D8!important;display:flex;align-items:baseline;gap:16px}'
    +'html.ui1205-fin .ui1205-kpi>.ui1205-net>div:last-child{font-size:24px!important}'
    +'html.ui1205-fin .ui1205-cost{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px;font-size:12px;color:#5d665f}.ui1205-cost b{font-size:11px;letter-spacing:.08em;color:#8A8578;margin-right:4px}'
    +'.ui1205-cost span{background:#F6F2E8;border:1px solid #EAE3D2;border-radius:999px;padding:4px 12px}.ui1205-cost i{font-style:normal;font-weight:800;color:#1F4E46;margin-left:6px;font-variant-numeric:tabular-nums}'
    /* 會員管理 */
    +'html.ui1205-mem .k185-kpi-line{border-radius:16px!important}html.ui1205-mem .k192-tabs button{border-radius:999px!important}'
    +'html.ui1205-mem .p-member-legacy table th{font-size:11px!important;letter-spacing:.04em;color:#6b6455!important;text-transform:none!important}'
    /* 競標管理 */
    +'html.ui1205-auc .k920-bar{background:#fff;border:1px solid #E7E1D2;border-radius:14px;padding:12px 14px!important;margin:18px 0!important;display:flex!important;flex-wrap:wrap;gap:8px!important;align-items:center}'
    +'html.ui1205-auc .ui1205-barh{flex:1 0 100%;font-size:11px;font-weight:800;letter-spacing:.08em;color:#8A7444;margin-bottom:2px}'
    +'html.ui1205-auc .k920-bar>span{margin-left:auto;font-size:11.5px;color:#7A7468}'
    +'html.ui1205-auc .k923-col>h2{display:flex!important;align-items:center;gap:10px}html.ui1205-auc .k923-col>h2>i{font-style:normal;font-size:11px;font-weight:800;background:#1F4E46;color:#fff;border-radius:999px;padding:2px 9px;min-width:22px;text-align:center}'
    +'html.ui1205-auc .k923-col>h2 .k22-aucall{margin-left:auto}';
    (document.head||document.documentElement).appendChild(cs)}catch(_){}
})();
