/* ══ 1207A 第三輪（使用者：「請你檢查系統是否有任何bug有的話直接改」「我會覺得醜的也一起改」）：前台小修，不改資料、不改流程 ══
   ① 手機（≤640px）行程管理「乘客資訊」表格：原本 636px 寬塞進 348px 的橫向捲動框，機票編號被切一半、「電子機票／收據」「訂購證明」按鈕整個藏在右邊看不到
      → 手機改成每位乘客一張卡片（欄名在左、內容在右，文件按鈕放最下面）。欄名從表頭抄（data-fx7），表格本身不動；桌機不變。 */
(function(){
  if(window.__fx1207)return;window.__fx1207=1;
  function lab(){try{if(!window.matchMedia||!matchMedia('(max-width:640px)').matches)return;
      document.querySelectorAll('#app .k56-tbl table').forEach(function(t){var th=[].map.call(t.querySelectorAll('thead th'),function(x){return (x.textContent||'').trim()});if(!th.length)return;
        t.classList.add('fx7-cards');
        [].forEach.call(t.querySelectorAll('tbody tr'),function(tr){[].forEach.call(tr.children,function(td,i){if(!td.hasAttribute('data-fx7'))td.setAttribute('data-fx7',th[i]||'')})})})}catch(_){}}
  window.kgmFx7LabelR1207A=lab;
  (function hook(){var r0=window.render;if(typeof r0!=='function'||r0.__fx1207)return;var w=function(){var x=r0.apply(this,arguments);try{lab()}catch(_){}return x};try{Object.keys(r0).forEach(function(k){if(!(k in w))w[k]=r0[k]})}catch(_){}w.__fx1207=1;window.render=w;try{render=w}catch(_){}})();
  setInterval(lab,1500);
  try{var cs=document.createElement('style');cs.id='fx1207-css';cs.textContent=''
    +'@media (max-width:640px){'
    +'#app .k56-tbl{overflow:visible!important}'
    +'#app .k56-tbl table.fx7-cards,#app .k56-tbl table.fx7-cards tbody,#app .k56-tbl table.fx7-cards tr,#app .k56-tbl table.fx7-cards td{display:block!important;width:auto!important;min-width:0!important}'
    +'#app .k56-tbl table.fx7-cards thead{display:none!important}'
    +'#app .k56-tbl table.fx7-cards tr{margin:0;padding:6px 16px 12px;border-top:1px solid #ECE7DA}'
    +'#app .k56-tbl table.fx7-cards td{display:grid!important;grid-template-columns:auto 1fr;column-gap:14px;row-gap:2px;justify-items:end;align-items:start;border:0!important;padding:9px 0!important;text-align:right;word-break:break-all}'
    +'#app .k56-tbl table.fx7-cards td>*{grid-column:2}'
    +'#app .k56-tbl table.fx7-cards td::before{content:attr(data-fx7);grid-column:1;grid-row:1 / span 6;justify-self:start;font-size:11px;font-weight:700;letter-spacing:.06em;color:#8A8578;text-align:left;padding-top:3px}'
    +'#app .k56-tbl table.fx7-cards td:last-child{grid-template-columns:1fr;justify-items:stretch}'
    +'#app .k56-tbl table.fx7-cards td:last-child::before{grid-row:auto;grid-column:1}'
    +'#app .k56-tbl table.fx7-cards td:last-child>*{grid-column:1;width:100%;box-sizing:border-box;margin:4px 0 0!important;text-align:center}'
    +'}';
    (document.head||document.documentElement).appendChild(cs)}catch(_){}
})();
