const {chromium}=require('playwright');const {spawn}=require('child_process');const SH='/tmp/claude-0/-home-user-kgm/1b8a8568-8f05-5001-a981-2589b9539787/scratchpad/';
(async()=>{const srv=spawn('python3',['-m','http.server','8772','--bind','127.0.0.1'],{cwd:'/tmp/j/nf124',stdio:'ignore'});
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});await ctx.route(/workers\.dev/,r=>r.abort());const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,160)));const dlg=[];p.on('dialog',d=>{dlg.push(d.message().slice(0,80));d.accept()});
 await p.goto('http://127.0.0.1:8772/',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForTimeout(15000);
 const st=()=>p.evaluate(()=>{const bd=document.querySelector('.r5-mile-backdrop'),d=bd&&bd.querySelector('.r5-mile-dialog');return {view:S.view,phase:S.phase,useMiles:S.search&&S.search.useMiles,backdrop:!!bd,dialogShown:!!(d&&d.offsetHeight>50),selbar:!!document.querySelector('.fe118-selbar'),selbarInBackdrop:!!(bd&&bd.querySelector('.fe118-selbar')),rows:document.querySelectorAll('#app tr.fl-row').length}});
 await p.evaluate(()=>{S.user=S.users.find(u=>u.id==='KGMDEMO0911');S.view='home';render()});await p.waitForTimeout(800);
 // A. 一般訂位（回歸）
 await p.evaluate(()=>{S.search=Object.assign(S.search||{},{fr:'TPE',to:'CTS',dep:'2027-02-24',type:'OW',adults:1,children:0,infants:0,pax:1,cabin:'Economy',useMiles:false});render()});await p.waitForTimeout(400);
 await p.click('#app button:has-text("搜尋航班")');await p.waitForTimeout(3000);console.log('A normal',JSON.stringify(await st()));await p.screenshot({path:SH+'fix_A_normal.png'});
 // B. 酬賓機票
 await p.evaluate(()=>{S.view='home';S.phase='';render()});await p.waitForTimeout(600);
 await p.click('#app button:has-text("酬賓機票")');await p.waitForTimeout(500);
 await p.evaluate(()=>{S.search=Object.assign(S.search||{},{fr:'TPE',to:'CTS',dep:'2027-02-24',type:'OW',adults:1,children:0,infants:0,pax:1,cabin:'Economy'});render()});await p.waitForTimeout(400);
 await p.click('#app button:has-text("搜尋航班")');await p.waitForTimeout(3000);console.log('B award dialog',JSON.stringify(await st()));await p.screenshot({path:SH+'fix_B_dialog.png'});
 const opts=await p.evaluate(()=>[...document.querySelectorAll('.r5-mile-dialog button')].map(x=>x.textContent.trim().slice(0,30)+' :: '+(x.getAttribute('onclick')||'').slice(0,80)));console.log('options',JSON.stringify(opts));
 const own=p.locator('.r5-mile-dialog button',{hasText:'自有里程'}).first();if(await own.count()){await own.click();await p.waitForTimeout(3000)}
 console.log('C after choose',JSON.stringify(await st()));await p.screenshot({path:SH+'fix_C_list.png'});
 console.log('DLG',JSON.stringify(dlg),'ERR',JSON.stringify(errs));await b.close();srv.kill()})();
