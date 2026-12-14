// 1201A 第六輪：航班作業報告 PDF 不要整頁大片空白（使用者：「pdf 這樣太醜了那個 blank」）—— 產生 CEO 版 PDF 存檔，給 pdfblank1205.py 量每頁空白
const {chromium}=require('playwright');const fs=require('fs');const F=process.argv[2]||'/tmp/j/kgm.html',OUT=process.argv[3]||'/tmp/j/rep.pdf',CODE=process.env.CODE||'';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:1000}})).newPage();await p.route(/workers\.dev/,r=>r.abort());
 await p.goto('file://'+F,{waitUntil:'domcontentloaded',timeout:300000});
 await p.waitForFunction(()=>window.kgmCrewHasDayR121&&window.kgmCrewHasDayR121(todayISO()),null,{timeout:400000}).catch(()=>{});await p.waitForTimeout(3000);
 const keys=await p.evaluate(async()=>{const st=S.staff.find(x=>x.role==='ceo');S.adminAuthed=true;S.adminUser=st;S.view='admin';S.adminTab='flightdata';render();await new Promise(r=>setTimeout(r,1500));
   return [...document.querySelectorAll('#app [onclick*="kgmFdOpenR1025B"]')].map(x=>x.getAttribute('onclick'))});
 const pick=(CODE&&keys.find(k=>new RegExp(CODE).test(k)))||keys[0];console.log('open',pick);
 await p.evaluate(k=>{eval(k)},pick);await p.waitForTimeout(4000);
 const b64=await p.evaluate(async()=>{const O=window.kgmOpsPdfR1120A;let res=null;window.kgmOpsPdfR1120A=function(h,w,m){const pr=O(h,null,m);pr.then(r=>{res=r});return pr};
   window.open=()=>({document:{open(){},write(){},close(){},getElementById(){return null}},focus(){},print(){},close(){},location:{}});window.alert=()=>{};
   const bt=[...document.querySelectorAll('#app button')].find(x=>/PDF REPORT/.test(x.textContent));bt.click();
   await new Promise(r=>setTimeout(r,800));const ck=document.querySelector('#rp121m input[type=checkbox]');if(ck&&!ck.checked)ck.click();const dl=document.querySelector('#rp121m .rp121-go');if(dl)dl.click();
   for(let i=0;i<180&&!res;i++)await new Promise(r=>setTimeout(r,1000));if(!res||!res.blob)return null;
   const buf=await res.blob.arrayBuffer();let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)});
 if(!b64){console.log('NO PDF');await b.close();return}fs.writeFileSync(OUT,Buffer.from(b64,'base64'));console.log('saved',OUT);await b.close()})();
