/* 1201A S3（使用者：「然後我的案件頁面很醜也要分solved or ongoing」）
   前台「我的案件」（會員區分頁＋案件查詢頁右欄，兩個入口都讀 window.kgmMyCasesBodyR920H）：
   原本 8 張大卡片排成格子、高度不一、按鈕對不齊，進行中跟已結案混在一起、右上只寫「4 / 8」。
   → 上面兩個分頁「進行中／已解決」（數量寫在分頁上），下面一列一件：類型＋狀態、說明兩行、案件編號／PNR／日期，整列可點開看進度。
   案件來源、篩選（mine920H）、「已解決」的判斷（done920H）、狀態文字（stat920H）、開啟進度（kgmOpenMyCaseR920H）都沿用原本 r229 0920H 那一套，不另寫。
   分頁選擇存在 S.myCaseTabR1201A（重畫不會洗掉；不需要跨分頁存檔）。 */
(function(){
  function zh(){try{return LANG!=='en'}catch(_){return true}}
  function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function d10(v){return String(v||'').slice(0,10)}
  var CSS=''
   +'.mc1201{max-width:1100px;margin:0 auto;padding:4px 0 26px}'
   +'.mc1201 .mc-hd small{display:block;font-size:10px;letter-spacing:.2em;color:#B39B5E;font-weight:800}'
   +'.mc1201 .mc-hd h2{margin:4px 0 4px;font-family:Georgia,"Noto Serif TC",serif;font-size:24px;color:#1F4E46}'
   +'.mc1201 .mc-hd p{margin:0;font-size:12.5px;color:#7A7468;line-height:1.75;max-width:640px}'
   +'.mc1201 .mc-tabs{display:flex;gap:6px;margin:18px 0 14px;padding:4px;background:#EFEBE0;border-radius:999px;width:max-content;max-width:100%}'
   +'.mc1201 .mc-tabs button{border:0;background:transparent;border-radius:999px;padding:8px 18px;font-size:13px;font-weight:700;color:#6B6455;cursor:pointer;display:inline-flex;align-items:center;gap:8px;white-space:nowrap}'
   +'.mc1201 .mc-tabs button b{font:800 11.5px ui-monospace,Menlo,monospace;min-width:22px;padding:1px 7px;border-radius:999px;background:#fff;color:#6B6455;text-align:center}'
   +'.mc1201 .mc-tabs button.on{background:#1F4E46;color:#fff;box-shadow:0 4px 12px rgba(31,78,70,.22)}'
   +'.mc1201 .mc-tabs button.on b{background:#C9A661;color:#1F2A25}'
   +'.mc1201 .mc-list{display:flex;flex-direction:column;gap:10px}'
   +'.mc1201 .mc-row{display:flex;align-items:center;gap:16px;background:#fff;border:1px solid #E7E1D2;border-left:4px solid #C9A661;border-radius:14px;padding:14px 18px;cursor:pointer;transition:box-shadow .18s,border-color .18s,transform .18s}'
   +'.mc1201 .mc-row:hover{box-shadow:0 8px 22px rgba(20,45,36,.08);border-color:#D8CCA8;transform:translateY(-1px)}'
   +'.mc1201 .mc-row.done{border-left-color:#7FA597;background:#FCFCFA}'
   +'.mc1201 .mc-main{flex:1 1 auto;min-width:0}'
   +'.mc1201 .mc-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}'
   +'.mc1201 .mc-type{font-size:14.5px;font-weight:800;color:#24332E}'
   +'.mc1201 .mc-chip{font-size:10.5px;font-weight:800;letter-spacing:.04em;padding:3px 10px;border-radius:999px;background:#FBF1D6;color:#7A5B12;border:1px solid #E7D6A8}'
   +'.mc1201 .mc-row.done .mc-chip{background:#E9F2EE;color:#2F6B57;border-color:#C9DED5}'
   +'.mc1201 .mc-det{margin:6px 0 8px;font-size:12.5px;color:#5E6762;line-height:1.7;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
   +'.mc1201 .mc-meta{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:11.5px;color:#8A8578}'
   +'.mc1201 .mc-meta b{font:700 11.5px ui-monospace,Menlo,monospace;color:#1F4E46;letter-spacing:.03em}'
   +'.mc1201 .mc-go{flex:0 0 auto;border:1px solid #1F4E46;background:#fff;color:#1F4E46;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap}'
   +'.mc1201 .mc-row:hover .mc-go{background:#1F4E46;color:#fff}'
   +'.mc1201 .mc-empty{padding:34px 20px;text-align:center;color:#8A8578;font-size:13px;background:#fff;border:1px dashed #DDD5C2;border-radius:14px}'
   +'.k8c-right .mc1201 .mc-row,.j-case .mc1201 .mc-row{flex-wrap:wrap}.q-member-body .mc1201{max-width:none}'
   +'@media(max-width:720px){.mc1201 .mc-row{flex-wrap:wrap;padding:13px 14px}.mc1201 .mc-go{width:100%}.mc1201 .mc-tabs{width:100%}.mc1201 .mc-tabs button{flex:1 1 0;justify-content:center}}';
  function css(){if(document.getElementById('mc1201css'))return;var s=document.createElement('style');s.id='mc1201css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}
  function row(r,done){var no=E(r.no),Z=zh();
    var det=(r.detail&&String(r.detail)!==String(r.type||''))?String(r.detail):'';
    var amt=(+r.amount)?((r.currency||'TWD')+' '+Number(r.amount).toLocaleString()):'';
    return '<article class="mc-row'+(done?' done':'')+'" onclick="kgmOpenMyCaseR920H(\''+no+'\')">'
      +'<div class="mc-main"><div class="mc-top"><span class="mc-type">'+E(r.type||(Z?'服務案件':'Service case'))+'</span>'
      +'<span class="mc-chip">'+E(window.kgmStat920H_R1201A(r.status))+'</span></div>'
      +(det?('<p class="mc-det">'+E(det)+'</p>'):'<div style="height:8px"></div>')
      +'<div class="mc-meta"><span>'+(Z?'案件編號 ':'Case ')+'<b>'+no+'</b></span>'
      +(r.pnr?('<span>PNR <b>'+E(r.pnr)+'</b></span>'):'')
      +(amt?('<span>'+(Z?'金額 ':'Amount ')+'<b>'+E(amt)+'</b></span>'):'')
      +'<span>'+(Z?'建立 ':'Opened ')+E(d10(r.created)||'—')+'</span>'
      +'<span>'+(Z?'最後更新 ':'Updated ')+E(d10(r.updated||r.created)||'—')+'</span></div></div>'
      +'<button type="button" class="mc-go">'+(Z?'查看進度':'View progress')+' →</button></article>'}
  var NEW=function(){css();var Z=zh(),l=[];try{l=window.kgmMine920H_R1201A()||[]}catch(_){l=[]}
    var D=window.kgmDone920H_R1201A,on=[],dn=[];l.forEach(function(r){(D(r.status)?dn:on).push(r)});
    var by=function(a,b){return String(b.updated||b.created||'').localeCompare(String(a.updated||a.created||''))};on.sort(by);dn.sort(by);
    var t=S.myCaseTabR1201A;if(t!=='open'&&t!=='done')t=on.length||!dn.length?'open':'done';
    var cur=t==='open'?on:dn;
    var tab=function(k,txt,n){return '<button type="button" role="tab" aria-selected="'+(t===k)+'" class="'+(t===k?'on':'')+'" onclick="S.myCaseTabR1201A=\''+k+'\';render()">'+txt+'<b>'+n+'</b></button>'};
    return '<section class="mc1201"><div class="mc-hd"><small>MY SERVICE CASES</small><h2>'+(Z?'我的案件':'My cases')+'</h2>'
      +'<p>'+(Z?'以您的會員帳號建立的所有案件，包括退款、行李、降艙、航班異動、寵物同行、會員資料變更，以及機場地勤／客服為您建立的案件。點任一件可看處理進度。':'Every case opened under your membership. Tap a case to see its progress.')+'</p></div>'
      +'<div class="mc-tabs" role="tablist">'+tab('open',Z?'進行中':'Ongoing',on.length)+tab('done',Z?'已解決':'Solved',dn.length)+'</div>'
      +'<div class="mc-list">'+(cur.length?cur.map(function(r){return row(r,t==='done')}).join('')
        :('<div class="mc-empty">'+(t==='open'?(Z?(l.length?'目前沒有進行中的案件，處理完的都在「已解決」。':'目前沒有任何案件。送出申請之後會出現在這裡。'):'No ongoing cases.'):(Z?'還沒有已解決的案件。':'No solved cases yet.'))+'</div>'))
      +'</div></section>'};
  NEW.__mc1201=1;
  /* 這段比 0920H（同一層、後面）先載入；0920H 載入時會把 window.kgmMyCasesBodyR920H 設成舊版 → 等它跑完再換上 */
  function inst(){if(typeof window.kgmMine920H_R1201A!=='function'||typeof window.kgmDone920H_R1201A!=='function')return;if(!(window.kgmMyCasesBodyR920H&&window.kgmMyCasesBodyR920H.__mc1201))window.kgmMyCasesBodyR920H=NEW}
  [0,50,400,2000,6000].forEach(function(t){setTimeout(inst,t)});
})();
