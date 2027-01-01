// 1201A 第四輪 C：後台組員班表頁的組員名單列出組員池每一位、搜尋員編找得到、查看班表標題有姓名與職類
const {chromium}=require('playwright');const F=process.argv[2]||'/tmp/j/kgm.html';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1500,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.KGM_FULLDONE_1006A,null,{timeout:200000}).catch(()=>{});await p.waitForTimeout(5000);
 await p.evaluate(()=>{S.adminAuthed=true;S.adminUser={name:'CEO',empId:'MASTER',role:'ceo'};S.view='admin';S.adminTab='sched';render()});
 const t0=Date.now();await p.waitForSelector('.k196-col tbody tr',{timeout:60000});const tRender=Date.now()-t0;
 const st=()=>p.evaluate(()=>[...document.querySelectorAll('.k196-col')].map(c=>({h:c.querySelector('.k196-ch b').textContent,count:c.querySelector('.k196-ch em').textContent,rows:c.querySelectorAll('tbody tr[data-emp]').length,more:c.querySelector('.k1201-more')&&!c.querySelector('.k1201-more').hidden?c.querySelector('.k1201-more').textContent:'',empty:!c.querySelector('.k196-empty').hidden})));
 console.log('RENDER ms',tRender,JSON.stringify(await st()));
 const inp='.k196-col:nth-child(1) .k196-ch input';
 for(const q of ['K71487','Tai-Chun','K99999']){await p.fill(inp,'');await p.click(inp);const t1=Date.now();await p.keyboard.type(q,{delay:30});await p.waitForTimeout(400);
   console.log('SEARCH',q,'ms',Date.now()-t1,JSON.stringify((await st())[0]),JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.k196-col:nth-child(1) tbody tr[data-emp]')].slice(0,3).map(t=>t.innerText.replace(/\s+/g,' ')))),'focus',await p.evaluate(()=>document.activeElement&&document.activeElement.type))}
 await p.fill(inp,'');await p.keyboard.type('K71487');await p.waitForTimeout(400);
 await p.click('.k196-col:nth-child(1) tbody tr[data-emp] .k196-view');await p.waitForTimeout(2500);
 console.log('ROSTER',JSON.stringify(await p.evaluate(()=>{const r=document.querySelector('.k196-rh');return r?r.innerText.replace(/\s+/g,' ').slice(0,120):null})));
 await p.screenshot({path:'/tmp/j/cl1201.png'});
 console.log('ERR',JSON.stringify(errs.slice(0,5)));await b.close()})();
