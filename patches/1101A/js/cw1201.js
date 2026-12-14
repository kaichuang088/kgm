/* ══ 1201A 第四輪 C（使用者：「你圖二的這些 is made up? cannot!!」→ 選 C「C不能mock」）══
   組員池除了員工檔（S.staff）的 442 位，其餘約 3 萬位是 extra121 依需求補的組員：名字與員編依員編固定，
   但機型族（spread 依需求比例分）、職級（rebalanceRank／rankMix22）、國籍（nat22 依曼谷占比）、泰籍姓名（依順序 thName22(nth++)）
   每次重建組員池都重新分 → 同一個人今天副機師、明天正機師（實測 K71487 12/03 FO → 12/04 CP），不像真的員工。
   → 每位組員第一次在「機隊排班定案後」（demand121.full）被看到時記下機型族／職級／國籍／泰籍姓名，之後一律照記下的套用（只增不改）；
     人數只增不減（S.crewFixR1201A.head）；需求改變造成某機型族不夠時，先把還沒定案的新進組員調過去，還不夠就再招人（head 加大，下一次重建名單變長）。
   正式員工（S.staff）：職級本來就由 S.crewRankR1009B 固定，這裡只固定機型族與國籍。晉升（S.crewLevelR1009B）照舊在固定的原職級上套用。
   存檔 kgm1201_crewfix：fams＝機型族清單；p／c＝依員編順序每人 3 個字（機師：機型族、職級、國籍；客艙：職級、國籍、原機型族），'.'＝還沒定案；
   s＝正式員工機師（機型族＋國籍）；th＝泰籍組員姓名編號（thName22 的編號，36 進位）。約 10 萬字元。 */
var A64_1201='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
var RK1201={CP:'P',FO:'F',CR:'R',PU:'U',DPU:'D',FA:'A'},RKB1201={P:'CP',F:'FO',R:'CR',U:'PU',D:'DPU',A:'FA'};
var RZ1201={CP:'正機師',FO:'副機師',CR:'巡航機師',PU:'座艙長',DPU:'副座艙長',FA:'空服員'};
var NT1201={TW:'T',TH:'H',JP:'J',KR:'K'},NTB1201={T:'TW',H:'TH',J:'JP',K:'KR'};
var TH1201=null;   /* 泰籍姓名 → thName22 編號 */
function thIdx1201(nm){if(!TH1201){TH1201={};for(var i=0;i<2304;i++){var n=thName22(i);if(TH1201[n]==null)TH1201[n]=i}}var v=TH1201[nm];return v==null?-1:v}
function fx1201(){var F=S.crewFixR1201A;if(!F||typeof F!=='object'||F.v!==1)F=S.crewFixR1201A={v:1,head:{pilot:0,cabin:0},fams:[],p:'',c:'',s:{},th:{}};
  F.head=F.head||{pilot:0,cabin:0};F.nk=F.nk||{};F.fams=F.fams||[];F.p=F.p||'';F.c=F.c||'';F.s=F.s||{};F.th=F.th||{};return F}
function vix1201(p){var m=/^K(\d+)$/.exec(String(p&&p.empId||''));if(!m||!p.virtualR121)return -1;var n=+m[1]-(p.role==='pilot'?70000:200000);return n>=0?n:-1}
/* extra121：要補的人數不少於定案過的人數（人只增不減，包含因機型族不足招的人） */
function head1201(want){try{var F=fx1201();return {pilot:Math.max(want.pilot,+F.head.pilot||0),cabin:Math.max(want.cabin,+F.head.cabin||0)}}catch(_){return want}}
window.kgmCrewFixStatR1201A=function(){var F=fx1201(),n=function(s){var k=0;for(var i=0;i<s.length;i+=3)if(s.charAt(i)!=='.')k++;return k};
  return {head:F.head,pilotsFixed:n(F.p),cabinFixed:n(F.c),staffFixed:Object.keys(F.s).length,th:Object.keys(F.th).length,chars:JSON.stringify(F).length,last:FIXLAST1201}};
var FIXLAST1201=null,PSV1201=0;
/* 1207A（使用者：「2/1 KX45、2/2 KX29／KX47 機師只排到 0～1 位（需要 3 位）……ok」）：上面招人只看平均需求（demand121），尖峰日某機型族的機師全被用掉（人在外站、休息、月上限）就會缺
   （實測機師少 8% 時 2/6～2/9 A350 家族 KX30／101／84／45／29／47 整班 0 位，跟使用者看到的同一批班）→
   背景掃已算好的組員班表（不算新的日子），每個機型族「連續 7 天缺幾位機師」的最大值（超長程一趟人在外站加休息 4～5 天，2/6 派出去的人 2/8、2/9 回不來，只看單日會低估）；
   F.xs＝要多招的人數：用同一份組員池算的結果只取最大值，招過人（組員池變大）之後還缺、而且缺額有變少就再加上去（沒變少＝招人沒用，停止）；每族最多 150。下一次重建組員池（下次開頁）照 F.xs 多招（新進虛擬組員排在最後，平常輪不到），
   組員存檔指紋含組員池人數（gen sig25），招了人就用新名單重算。沒有缺人時 F.xs 不變、組員池跟原本完全一樣。 */
var XSL1201=null;
window.kgmCrewShortScanR1207A=function(days){var F=fx1201(),xs=F.xs=F.xs||{},xp=F.xsP=F.xsP||{},byDay={},mx={},ex=[],seen=0,ch=0,np0=0;days=+days||60;
  try{np0=(pool121().pilots||[]).length;
    for(var i=0;i<days;i++){var d=addDays(T(),i);if(!window.kgmCrewHasDayR121(d))continue;seen++;var pl=window.kgmCrewPlanR121(d),per=byDay[i]={};
      (pl&&pl.flights||[]).forEach(function(f){if(!f||f.positioning)return;var n=+((f.complement||{}).n)||0,np=(f.pilots||[]).filter(Boolean).length;if(np<n){var fm=fam121(f.type);per[fm]=(per[fm]||0)+(n-np);if(ex.length<8)ex.push(d+' '+f.code+' '+fm+' '+np+'/'+n)}})}
    for(var a=0;a<days;a++){var w={};for(var b=a;b<a+7&&b<days;b++){var q=byDay[b]||{};for(var k in q)w[k]=(w[k]||0)+q[k]}for(var k2 in w)if(w[k2]>(mx[k2]||0))mx[k2]=w[k2]}
    var xl=F.xsS=F.xsS||{};Object.keys(mx).forEach(function(fm){var old=+xs[fm]||0,nw=xp[fm]&&xp[fm]!==np0,v;if(nw&&xl[fm]!=null&&mx[fm]>=xl[fm])v=old;   /* 招過人缺額卻沒變少（例如缺的是外站的人，在台北多招沒用）→ 不再加，免得每次開頁都招人、組員班表每次重算 */
      else v=nw?old+mx[fm]:Math.max(old,mx[fm]);v=Math.min(150,v);if(nw||v!==old){xl[fm]=mx[fm];xp[fm]=np0}if(v!==old){xs[fm]=v;ch++}else if(nw)ch++});
    if(ch){F.xsAt=new Date().toISOString();persist1201()}}catch(e){ex.push('ERR '+(e&&e.message))}
  return XSL1201={days:seen,short7:mx,xs:Object.assign({},xs),pool:np0,changed:ch,ex:ex,at:Date.now()}};
setInterval(function(){try{if(!window.KGM_FULLDONE_1006A||document.hidden)return;window.kgmCrewShortScanR1207A(60)}catch(_){}},180000);
/* 1201A 第七輪（使用者：「A and B，減少一點組員人數加入待命」）：組員池是需求的 3 倍（1022A 人力係數），約四成 45 天沒飛 →
   固定一批員編雜湊落在 CUT1201‰ 以內的引擎組員「離職」（從組員池拿掉；員工檔的人、已公布班表上的人、中停接手的人不動）。
   同一批人每次都一樣（員編雜湊）；之後需求變大要招人照舊招新員編。機型族不足的判斷用扣掉離職比例後的需求，不會把離職的又招回來。 */
var CUT1201={pilot:0,cabin:100};   /* 60 天實測：機師只要減 8% 就從 3 班變 9 班缺機師（1 月底～2 月初的 KX29／47／30／48／101，不減也有 3 班，原本就缺）→ 機師不減；客艙減到 15% 都沒有缺 → 客艙減 10% */
function cut1201(role){try{var v=localStorage.getItem('kgm1201_cut');if(v!=null&&v!==''){var q=String(v).split(',');var x=+(role==='pilot'?q[0]:(q[1]!=null?q[1]:q[0]))||0;return Math.max(0,Math.min(500,x))}}catch(_){}return CUT1201[role]||0}   /* 測試用：localStorage kgm1201_cut＝'機師,客艙'（‰） */   /* 測試用：localStorage kgm1201_cut 覆蓋 */
var KEEP1201={k:'',o:{}};
function keep1201(){var o={};try{(S.staff||[]).forEach(function(x){if(x&&x.empId)o[x.empId]=1});var j=JSON.stringify(S.crewFreezeR928||{});if(j.length>2)(j.match(/K\d{5,6}/g)||[]).forEach(function(id){o[id]=1});
    Object.keys(S.flightOverrides||{}).forEach(function(k){var c=((S.flightOverrides[k]||{}).stopR1201A||{}).crew;if(c&&c.ins)c.ins.forEach(function(x){o[x.inId]=1})})}catch(_){}return o}
function persist1201(){clearTimeout(PSV1201);PSV1201=setTimeout(function(){try{LS.setNow('kgm1201_crewfix',S.crewFixR1201A)}catch(_){}},300)}   /* 立刻寫進儲存（不等 save 的佇列；關頁前來不及寫會讓下次開頁當成新人重分） */
/* uniq12（名字重複時換下一個）：已定案的人先保留自己的名字（記下的第幾個候選名），新進的人才往後找 → 名單變長或順序不同也不會換到已定案的人的名字 */
function nk1201(){var F=fx1201(),o={};function each(str,base){for(var i=0;i*3<str.length;i++)if(str.charAt(i*3)!=='.')o['K'+(base+i)]=0}each(F.p,70000);each(F.c,200000);Object.keys(F.nk).forEach(function(k){o[k]=+F.nk[k]||0});return o}
function fix1201(pilots,cabin,byType){
  var F=fx1201(),rec=false,need={};try{var D=demand121();need=(D&&D.families)||{};rec=!!demand121.full}catch(_){}
  var fc=function(f){var i=F.fams.indexOf(f);if(i<0){F.fams.push(f);i=F.fams.length-1}return A64_1201.charAt(i)},fd=function(c){return F.fams[A64_1201.indexOf(c)]};
  var tsaT={};try{(window.kgmFlightsOnR121(T())||[]).forEach(function(f){if(f.fr==='TSA'||f.to==='TSA')tsaT[fam121(f.type)]=1})}catch(_){}
  var orig={};try{((S.crewExtraR121||{}).list||[]).forEach(function(x){if(x&&x.empId)orig[x.empId]=x.name})}catch(_){}
  var sh={};try{sh=bkkShare22()||{}}catch(_){}
  function setRank(p,r){if(!r)return;p.baseRankR1009B=r;p.rank=r;p.rankZH=RZ1201[r]||p.rankZH;if(p.role==='pilot'){p.triR1009A=r==='CP'&&(H(p.empId+'|tri1009A')%10===0);p.baseTriR1009B=!!p.triR1009A}}
  function setFam(p,f){if(!f)return;p.fam=f;p.rating=f;p.tsa=tsaT[f]?(H(p.empId+'|tsa')%10<8):(H(p.empId+'|tsa')%10<2)}
  function setNat(p,n){if(!n)return;p.nat22=n;NAT22[p.empId]=n;if(n==='TH')p.base='BKK';else if(p.virtualR121)p.base='TPE'}
  function setName(p,nt,ti){if(!p.virtualR121)return;if(nt==='TH'){if(ti!=null&&ti>=0)p.name=thName22(ti)}else if(orig[p.empId])p.name=orig[p.empId]}
  var P=F.p.split(''),C=F.c.split(''),fz={},ch=0,mv=0,lv=[];
  /* ① 套用定案 */
  pilots.forEach(function(p){var i=vix1201(p),c;
    if(i>=0){if(P.length>=i*3+3&&P[i*3]!=='.'){c=P[i*3]+P[i*3+1]+P[i*3+2];var nt=NTB1201[c.charAt(2)],ti=nt==='TH'?parseInt(F.th[p.empId],36):null;
        if(fd(c.charAt(0)))setFam(p,fd(c.charAt(0)));if(RKB1201[c.charAt(1)]!==p.baseRankR1009B){setRank(p,RKB1201[c.charAt(1)]);lv.push(p)}setNat(p,nt);setName(p,nt,ti);fz[p.empId]=1}}
    else if(F.s[p.empId]){c=F.s[p.empId];if(fd(c.charAt(0)))setFam(p,fd(c.charAt(0)));setNat(p,NTB1201[c.charAt(1)]);fz[p.empId]=1}});
  cabin.forEach(function(p){var i=vix1201(p);if(i<0||!(C.length>=i*3+3)||C[i*3]==='.')return;
    var nt=NTB1201[C[i*3+1]],ti=nt==='TH'?parseInt(F.th[p.empId],36):null;if(RKB1201[C[i*3]]!==p.baseRankR1009B){setRank(p,RKB1201[C[i*3]]);lv.push(p)}setNat(p,nt);setName(p,nt,ti);if(fd(C[i*3+2]))p.famR1108A=fd(C[i*3+2]);fz[p.empId]=1});
  if(lv.length)try{lvApply1009B(lv,T())}catch(_){}   /* 晉升照舊套在固定的原職級上 */
  /* 離職（第七輪）：從組員池拿掉 */
  var CUT=cut1201('pilot'),CUTC=cut1201('cabin'),gone=0;if(CUT>0||CUTC>0){var KP=keep1201(),cf=function(L,c){if(!(c>0))return;for(var i=L.length-1;i>=0;i--){var p=L[i];if(p&&p.virtualR121&&!KP[p.empId]&&H(p.empId+'|cut1201')%1000<c){L.splice(i,1);gone++}}};cf(pilots,CUT);cf(cabin,CUTC)}
  /* 泰籍新進組員的姓名不跟已定案的人重複 */
  var used={};pilots.concat(cabin).forEach(function(p){if(fz[p.empId]&&p.nat22==='TH'&&p.virtualR121)used[p.name]=1});
  var nx=0;pilots.concat(cabin).forEach(function(p){if(fz[p.empId]||p.nat22!=='TH'||!p.virtualR121||!used[p.name]){if(p.nat22==='TH'&&p.virtualR121&&!fz[p.empId])used[p.name]=1;return}
    while(nx<2304&&used[thName22(nx)])nx++;if(nx<2304){p.name=thName22(nx);used[p.name]=1}});
  /* ② 機隊定案後：需求改變造成某機型族機師不足 → 還沒定案的機師從人多的機型族調過去；還不夠就招人 */
  var sht=0;
  if(rec){var cnt={},rk={};pilots.forEach(function(p){var f=p.fam||p.rating;cnt[f]=(cnt[f]||0)+1;var r=rk[f]=rk[f]||{CP:0,FO:0,CR:0};r[p.rank]=(r[p.rank]||0)+1});
    var keepR=1-CUT/1000,def={},sur={},XS=F.xs||{},wn=function(f){return Math.ceil((+((need[f]||{}).p)||0)*keepR)+(+XS[f]||0)};   /* 1207A：加上尖峰日實際缺的人（F.xs，kgmCrewShortScanR1207A 記的；沒缺過＝0，跟原本一樣） */
    Object.keys(need).concat(Object.keys(XS)).forEach(function(f){var w=wn(f),h=cnt[f]||0;if(w>h)def[f]=w-h});
    Object.keys(cnt).forEach(function(f){var w=wn(f);if(cnt[f]>w)sur[f]=cnt[f]-w});
    var dl=Object.keys(def).sort();
    if(dl.length){pilots.slice().sort(function(a,b){return H(a.empId+'|mv1201')-H(b.empId+'|mv1201')}).forEach(function(p){
      if(fz[p.empId]||!dl.length)return;var f0=p.fam||p.rating;if(!(sur[f0]>0))return;var f=dl[0];
      setFam(p,f);var r=rk[f]=rk[f]||{CP:0,FO:0,CR:0},n=(r.CP||0)+(r.FO||0)+(r.CR||0)+1,nr=(r.FO||0)<0.62*n?'FO':'CP';setRank(p,nr);r[nr]=(r[nr]||0)+1;
      if(p.nat22==='TH'&&!(sh[f]>0)){var nt=surNat22(orig[p.empId]||p.name);setNat(p,nt);setName(p,nt,null)}
      sur[f0]--;def[f]--;if(!def[f]){delete def[f];dl.shift()}mv++})}
    Object.keys(def).forEach(function(f){sht+=def[f]})}
  /* ③ 定案（機隊排班定案後才記；之前只套用） */
  if(rec){var mxP=0,mxC=0;
    var put=function(A,i,s){while(A.length<i*3)A.push('.');A[i*3]=s.charAt(0);A[i*3+1]=s.charAt(1);A[i*3+2]=s.charAt(2)};
    var nkOf=function(p){var o=orig[p.empId];if(!o)return;for(var k=0;k<12;k++)if(cap12(nameOf12(p.empId,k))===o){if(k)F.nk[p.empId]=k;return}};
    pilots.forEach(function(p){var i=vix1201(p);if(i>=0){if(i+1>mxP)mxP=i+1;if(fz[p.empId])return;nkOf(p);put(P,i,fc(p.fam||p.rating)+(RK1201[p.baseRankR1009B||p.rank]||'F')+(NT1201[p.nat22]||'T'));ch++}
      else if(!fz[p.empId]&&p.empId){F.s[p.empId]=fc(p.fam||p.rating)+(NT1201[p.nat22]||'T');ch++}
      if(i>=0&&p.nat22==='TH'&&F.th[p.empId]==null){var k=thIdx1201(p.name);if(k>=0)F.th[p.empId]=k.toString(36)}});
    cabin.forEach(function(p){var i=vix1201(p);if(i<0)return;if(i+1>mxC)mxC=i+1;if(fz[p.empId])return;nkOf(p);
      put(C,i,(RK1201[p.baseRankR1009B||p.rank]||'A')+(NT1201[p.nat22]||'T')+fc(p.famR1108A||p.rating||'A320'));ch++;
      if(p.nat22==='TH'&&F.th[p.empId]==null){var k=thIdx1201(p.name);if(k>=0)F.th[p.empId]=k.toString(36)}});
    var hp=Math.max(+F.head.pilot||0,mxP+sht),hc=Math.max(+F.head.cabin||0,mxC);
    if(hp!==F.head.pilot||hc!==F.head.cabin){F.head={pilot:hp,cabin:hc};ch++}
    if(ch){F.p=P.join('');F.c=C.join('');F.at=new Date().toISOString();persist1201()}}
  /* 機型族改了 → 依機型分組重排 */
  if(byType){Object.keys(byType).forEach(function(k){delete byType[k]});pilots.forEach(function(p){(byType[p.fam||p.rating]=byType[p.fam||p.rating]||[]).push(p)});
    Object.keys(byType).forEach(function(t){byType[t].sort(function(a,b){return String(a.empId).localeCompare(b.empId)})})}
  FIXLAST1201={rec:rec,applied:Object.keys(fz).length,recorded:ch,moved:mv,sht:sht,cut:CUT+','+CUTC,gone:gone,at:Date.now()};
}
/* 1201A 第四輪 C：組員名單（後台組員班表頁 staff196）也列出組員池裡的每一位（不只員工檔的 442 位）；年資＝組員池的年資 */
var PAS1201={pool:null,o:{}};
window.kgmCrewPoolAsStaffR1201A=function(role,have){var P=pool121();if(PAS1201.pool!==P)PAS1201={pool:P,o:{}};var k=role+'|'+(have||[]).length;if(PAS1201.o[k])return PAS1201.o[k];
  var hv={};(have||[]).forEach(function(s){if(s&&s.empId)hv[s.empId]=1});
  var out=(role==='pilot'?P.pilots:P.cabin).filter(function(x){return x&&x.empId&&!hv[x.empId]}).map(function(x){return {empId:x.empId,name:x.name,role:x.role,base:x.base||'TPE',yrsR1201A:+x.seniority||0,poolR1201A:1}});
  PAS1201.o[k]=out;return out};
var WHO1201={pool:null,m:null};   /* 員編索引（組員池重建才重做；原本每次都把 3 萬人串起來掃一遍，班表頁一次問幾千次） */
window.kgmCrewWhoR1201A=function(id){try{var P=pool121();if(WHO1201.pool!==P){var m={};P.pilots.forEach(function(p){if(p&&p.empId)m[p.empId]=p});P.cabin.forEach(function(p){if(p&&p.empId&&!m[p.empId])m[p.empId]=p});WHO1201={pool:P,m:m}}var x=WHO1201.m[id];return x?{empId:x.empId,name:x.name,role:x.role,base:x.base||'TPE'}:null}catch(_){return null}};
