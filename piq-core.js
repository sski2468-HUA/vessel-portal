/* ════════ PIQ 共用規則（2026-12-18）════════
   主系統 piq.js 與船上平台 piq-ship.js 共用，兩個 repo 要放同一份（fleet-inspection／vessel-portal）
   ・中文題目、章節、期限規則、申報了要有報告、公司規定類、PIQ×HVPQ 對照
   ・rows()：每題的提醒（期限／報告／同型船不同／這一版改了／以前被開過）
   ・線上編輯：model() 把 PDF 解析出的 rowText 變成可以填的欄位（同船隊有人填過的欄位也帶出來）、
     applyEdits() 套用修改、check() 用公司上傳的新 PDF 核對船上改的有沒有都改到 */
(function(){
const MO={January:0,February:1,March:2,April:3,May:4,June:5,July:6,August:7,September:8,October:9,November:10,December:11,Jan:0,Feb:1,Mar:2,Apr:3,Jun:5,Jul:6,Aug:7,Sep:8,Sept:8,Oct:9,Nov:10,Dec:11};
const MN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DRE=/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec) (\d{4})/;
const pd=s=>{const m=DRE.exec(String(s||""));return m?new Date(+m[3],MO[m[2]],+m[1]):null;};
const fd=d=>d?`${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getDate()).padStart(2,"0")}`:"";
/* 2026-12-18 → 18 December 2026（OCIMF 格式）；input[type=date] 用 iso() */
const ocDate=d=>d?`${String(d.getDate()).padStart(2,"0")} ${MN[d.getMonth()]} ${d.getFullYear()}`:"";
const iso=d=>d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`:"";
const addM=(d,n)=>{const x=new Date(d);x.setMonth(x.getMonth()+n);return x;};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d;};
const NZ=v=>String(v||"").toLowerCase().replace(/[^a-z0-9.%]/g,"");
const TPLD="01 January 2000"; /* piq_tpl 裡的日期佔位（不是真的答案） */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* 中文題目（簡稱） */
const ZH={"1.1.1":"船舶種類","2.1.1":"船級檢驗員最近一次上船","2.2.1001":"機務督導 18 個月內完整檢查","2.2.1002":"海務督導 18 個月內完整檢查",
"2.3.3001":"貨艙檢查頻率／最舊報告","2.3.3002":"壓載艙檢查頻率／最舊報告","2.3.3003":"空艙檢查頻率／最舊報告","2.3.5001":"船況評估計畫（CAP）","2.3.5002":"CAP 含疲勞評估","2.3.5003":"CAP 檢驗日期","2.3.5004":"CAP 發證船級",
"2.5.1001":"12 個月內結構變更","2.5.1002":"12 個月內加裝新設備","2.5.1003":"12 個月內設備非同型替換","2.5.1004":"12 個月內設備停用","2.6.2":"VOC 管理計畫","2.7.1001":"船上 SMS 語言","2.7.1002":"船上共同工作語言","2.8.2":"最近三次 PSC",
"3.1.3001":"最低安全配員","3.1.3002":"公司標準配員","3.1.3003":"STS 作業額外配員","3.1.3004":"港內／短航程額外配員","3.1.3005":"保全措施額外配員","3.1.3006":"其他作業額外配員","3.1.3007":"同部門高級船員交接最短間隔",
"3.2.1":"岸上人員 12 個月內靜態航行評估","3.2.2":"岸上人員 24 個月內動態航行評估","3.2.3":"第三方 12 個月內動態航行評估","3.2.4":"12 個月內無預警遠端航行評估","3.2.5":"12 個月內貨油作業全面稽核（TMSA 6.4.2）","3.2.6":"12 個月內機艙全面稽核（TMSA 4.4.5）","3.2.7":"12 個月內繫泊／錨泊全面稽核（TMSA 6A.4.3）","3.2.8":"行為能力評估（BCA）計畫",
"3.3.1":"BTM／BRM 模擬機訓練（5 年內）","3.3.3":"貨油模擬機訓練（5 年內）","3.3.4":"機艙模擬機訓練（5 年內）","3.4.2001":"最近一次藥檢","3.4.2002":"最近一次無預警酒測","3.4.2003":"船上血液酒精濃度上限","3.4.2004":"12 個月內藥酒測陽性","3.5.1":"ECDIS 型式訓練方式",
"4.1.1":"主要航行方式","4.1.11":"VDR 資料保存時間","4.2.2":"最小動態富餘水深（UKC）","5.2.4":"機艙固定滅火系統","5.2.5":"貨油泵間固定滅火系統","5.2.13":"機艙局部固定滅火系統","5.6.4":"LNG 燃料","5.7.2":"12 個月內虛驚報告數",
"5.8.3":"是否有貨油泵間","5.8.7001":"是否有壓載泵間","5.8.7002":"是否有燃油駁運泵間","5.10.4":"人員吊籃（PTB）","6.3.1":"壓艙水處理系統（BWMS）","7.2.1001":"航行高保全風險區","7.2.1002":"船舶強化計畫物料","8.3.10":"油氣回收系統（VEC／VRS）","8.3.13":"貨艙次要透氣裝置","8.3.15":"深井式貨油泵",
"8.99.8":"貨油軟管","8.99.300":"貨艙裝載限制","8.99.300~2":"完整穩度疑慮","10.2.1":"緊急電源","10.2.3":"廢氣洗滌系統（EGCS）","10.3.6":"SOLAS 水密門","10.4.2":"滑油化驗計畫","10.5.2":"燃油化驗計畫","10.7.4":"液壓動力單元在主機艙","10.7.300":"主機曲軸箱防爆","10.7.300~2":"副機曲軸箱防爆",
"12.1.1":"極地航行證書","12.1.2":"冰級註記","12.1.3":"冬季化註記","12.1.4":"常航行零下溫度區","12.6.100":"冰區航行訓練（船長、大副）","12.6.100~2":"冰區航行訓練（當值駕駛員）","12.6.100~3":"冰區航行訓練（當值乙級船員）"};
(function(){for(let i=1001;i<=1029;i++){const k="5.7."+i;if(!ZH[k])ZH[k]="12 個月內事故";}})();
const CHN={"1":"1 一般資料","2":"2 證書與文件","3":"3 船員管理","4":"4 航行","5":"5 安全管理","6":"6 防污染","7":"7 保全","8":"8 貨物與壓艙","10":"10 機艙","12":"12 冰區"};
const CHE={"1":"General Information","2":"Certification and Documentation","3":"Crew Management","4":"Navigation","5":"Safety Management","6":"Pollution Prevention","7":"Security","8":"Cargo and Ballast","10":"Engineering","12":"Ice Operations"};

/* 期限：題目寫「preceding twelve months」等 → 自動抓；另外補公司規定 */
const NUMW={six:6,twelve:12,eighteen:18,"twenty four":24,"twenty-four":24,"thirty six":36,"thirty-six":36};
const DUE_X={"3.4.2001":{m:12,why:"公司規定每年一次"},"3.4.2002":{m:12,why:"公司規定每年一次"}};
function dueRule(k,q){if(DUE_X[k])return DUE_X[k];if(/^3\.3\./.test(k)||/^5\.7\./.test(k)||/^2\.5\./.test(k)||/^3\.4\.2004/.test(k))return null;
  const m=/(?:preceding|previous|past)\s+(six|twelve|eighteen|twenty[ -]four|thirty[ -]six|\d+)\s+months/i.exec(q||"");if(!m)return null;const w=String(m[1]).toLowerCase();const n=NUMW[w]||+w;return n?{m:n,why:`題目：${n} 個月內`}:null;}

/* 申報了要有報告（2024～2026 SIRE PIQ 缺失 7 件有 5 件是「申報了拿不出報告／報告不合格」） */
const EV={"3.2.1":{doc:"靜態航行評估報告",need:["評估人是公司岸上代表（不是船長或船上人員）","報告寫明評估員的資格與經驗","報告日期跟 PIQ 填的一樣"]},
"3.2.2":{doc:"動態航行評估報告（岸上人員）",need:["評估人是公司岸上代表","報告日期跟 PIQ 填的一樣"]},
"3.2.3":{doc:"動態航行評估報告（第三方）",need:["第三方公司報告正本在船上","報告日期跟 PIQ 填的一樣"]},
"3.2.4":{doc:"無預警遠端航行評估報告",need:["含 VDR／ECDIS 資料審查","報告日期跟 PIQ 填的一樣"]},
"3.2.5":{doc:"貨油作業全面稽核報告（TMSA 6.4.2）",need:["稽核人是岸上人員","報告日期、觀察的作業跟 PIQ 填的一樣"]},
"3.2.6":{doc:"機艙全面稽核報告（TMSA 4.4.5）",need:["稽核人是岸上人員","報告日期、觀察的作業跟 PIQ 填的一樣"]},
"3.2.7":{doc:"繫泊／錨泊全面稽核報告（TMSA 6A.4.3）",need:["稽核人是岸上人員","報告日期、觀察的作業跟 PIQ 填的一樣"]},
"3.2.8":{doc:"BCA 評估紀錄＋船上評估員訓練證明",need:["船上評估員受過公司規定的評估員訓練","評估範圍跟 PIQ 填的一樣（只填有做的領域）"]}};

/* 公司規定類：同型船應一致 */
const POL=new Set(["2.3.3001","2.3.3002","2.3.3003","2.7.1001","2.7.1002","3.1.3002","3.1.3003","3.1.3004","3.1.3005","3.1.3006","3.1.3007","3.3.1","3.3.3","3.3.4","3.4.2003","3.5.1","4.1.1","4.1.11","4.2.2","5.2.4","5.2.5","5.2.13","5.8.3","5.8.7001","5.8.7002","5.10.4","6.3.1","8.3.10","8.3.13","8.3.15","8.99.8","10.2.1","10.2.3","10.3.6","10.4.2","10.5.2","10.7.300","10.7.300~2","12.1.1","12.1.2","12.1.3"]);

/* PIQ × HVPQ 同類題（初稿，待海技確認） */
const HV={"1.1.1":["1.1.8","船型"],"2.1.1":["1.5.11","最近一次年度檢驗"],"10.2.1":["11.3.3","緊急電源"],"8.3.10":["9.9.10","VEC"],"6.3.1":["8.2.3","BWTS"],"12.1.2":["1.5.2","冰級"]};

/* ── 一題的答案（rowText 陣列） ── */
const sig=L=>(L||[]).join(" ## ");
const vals=L=>(L||[]).filter(l=>!/^（列）/.test(l)).map(l=>{const i=l.indexOf(" | ");return i<0?"":l.slice(i+3);}).filter(Boolean);
const first=L=>vals(L)[0]||"";
/* 期限用的日期：表格「Last」那一列，否則第一個日期 */
function dueDate(L){L=L||[];const last=L.find(l=>/^Last\b/.test(l)&&DRE.test(l))||L.find(l=>/Date from - Last|oldest/i.test(l)&&DRE.test(l))||L.find(l=>DRE.test(l));return last?pd(last):null;}
function freqM(L){const l=(L||[]).find(x=>/frequency/i.test(x));const m=l&&/(\d+)\s*months/i.exec(l);return m?+m[1]:0;}
function mapOf(d){if(!d||!Array.isArray(d.blocks))return {};if(d._m)return d._m;const m={};d.blocks.forEach(b=>m[b[0]]=b);try{Object.defineProperty(d,"_m",{value:m,enumerable:false});}catch(e){}return m;}
const chOf=k=>String(k).split(".")[0];

/* 每題提醒：o={doc, sis:[{s,doc}], insp:Date, ev:{題號:{ok,sig}}, hits:{題號:[...]}, hvA:(HVPQ題號)=>答案字串或 null} */
function rows(o){const d=o.doc;if(!d||!Array.isArray(d.blocks))return [];const ins=o.insp||today(),evs=o.ev||{},prev=(d.prev&&d.prev.vals)||null,sis=o.sis||[],hits=o.hits||{};
  return d.blocks.map(b=>{const k=b[0],q=b[2]||"",L=b[3]||[],r={k,b,q,zh:ZH[k]||"",ch:chOf(k),tags:[]};
    let rule=dueRule(k,q),fm=freqM(L);if(/^2\.3\.300/.test(k)&&fm)rule={m:fm,why:`規定頻率 ${fm} 個月（以最舊報告算）`};
    const yn=first(L);
    if(rule&&!/^No\b/.test(yn)){const d0=dueDate(L);if(d0){const due=addM(d0,rule.m);r.due={d0,due,m:rule.m,why:rule.why};
      if(due<ins)r.tags.push(["due",`已過期：${fd(d0)} 起 ${rule.m} 個月，${fd(due)} 到期（${rule.why}）`]);
      else if(due<addM(ins,2))r.tags.push(["soon",`快到期：${fd(due)} 到期，受檢後 2 個月內，請提早安排`]);}}
    if(EV[k]&&/^Yes\b/.test(yn)){const x=evs[k];r.ev={need:EV[k],st:x&&x.ok?(x.sig===sig(L)?"ok":"re"):"no",x};if(r.ev.st!=="ok")r.tags.push(["ev",r.ev.st==="re"?"答案變了，報告要重新確認":`要有報告：${EV[k].doc}`]);}
    r.sv=sis.map(x=>({s:x.s,b:mapOf(x.doc)[k]||null}));
    if(POL.has(k)&&sis.length){const mine=NZ(vals(L).filter(v=>!DRE.test(v)).join("|"));const oth=r.sv.filter(y=>y.b).map(y=>NZ(vals(y.b[3]).filter(v=>!DRE.test(v)).join("|")));
      if(oth.length&&!oth.includes(mine)){r.tags.push(["sis","公司規定類，跟同型船都不一樣"]);r.sisDiff=true;}}
    if(prev&&prev[k]!=null&&prev[k]!==sig(L)){r.chg=prev[k];r.tags.push(["chg","這一版改了"]);}
    else if(prev&&prev[k]==null){r.chg="（上一版沒有這題）";r.tags.push(["chg","這一版新增"]);}
    const base=String(k).split("~")[0];const H=hits[base]||[];if(H.length){r.ck=H;r.tags.push(["ck",`以前被開過 ${H.length} 次`]);}
    if(HV[base]&&o.hvA){const a=o.hvA(HV[base][0]);r.hv={k:HV[base][0],t:HV[base][1],a:a==null?"（沒有 HVPQ）":(a||"（空白）")};}
    r.need=r.tags.some(t=>t[0]!=="ck"&&t[0]!=="chg")||!!r.chg||!!r.ck;
    return r;});}

/* 答案畫成欄位＋小表格 */
function ansHtml(L){L=L||[];if(!L.length)return '<span class="pq-bl">（空白）</span>';let h="",tb=null;const flush=()=>{if(tb){h+=`<table class="pq-mt"><thead><tr>${tb.h.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${tb.r.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;tb=null;}};
  L.forEach(l=>{const p=l.split(" | ");if(p[0]==="（列）"){flush();tb={h:[""].concat(p.slice(1)),r:[]};return;}if(tb&&p.length>1){tb.r.push(p);return;}if(tb&&p.length===1){tb.r.push([p[0]]);return;}
    h+=p.length>1?`<div class="pq-f"><span>${esc(p[0])}</span><b>${esc(p.slice(1).join(" | "))}</b></div>`:`<div class="pq-f"><span>${esc(p[0])}</span></div>`;});flush();return h;}
function short(L){const v=vals(L);return v.length?esc(v.slice(0,3).join("・").slice(0,120)):'<span class="pq-bl">（空白）</span>';}

/* ── 線上編輯 ──
   一行 rowText 的種類：「欄位 | 值」、「欄位」（空白）、「（列） | 表頭…」後面接「列名 | 值 | 值」
   欄位 key：f:欄位名；表格格子 key：t:列名#第幾欄（1 起算）。用名字不用行號，新舊版本行數不同也對得上 */
function parse(L){const out=[];let tb=null;(L||[]).forEach(l=>{const p=l.split(" | ");
    if(p[0]==="（列）"){tb={t:"tb",hdr:p.slice(1),rows:[]};out.push(tb);return;}
    /* 表格的列：Last／Second Last…，或格子數剛好等於表頭（多欄表）；其他當成表格後面的一般欄位 */
    if(tb&&(/^(Last|Second Last|Third Last|Fourth Last|Fifth Last|Sixth Last|\d+)$/i.test(p[0])||(tb.hdr.length>1&&p.length-1===tb.hdr.length))){tb.rows.push({label:p[0],cells:p.slice(1)});return;}
    tb=null;out.push({t:"f",label:p[0],val:p.length>1?p.slice(1).join(" | "):""});});return out;}
function unparse(items){const L=[];items.forEach(it=>{if(it.t==="f")L.push(it.val!==""&&it.val!=null?`${it.label} | ${it.val}`:it.label);
  else{L.push(["（列）"].concat(it.hdr).join(" | "));it.rows.forEach(r=>{const c=it.hdr.map((h,i)=>r.cells[i]==null?"":r.cells[i]);L.push(c.some(x=>x!=="")?[r.label].concat(c).join(" | "):r.label);});}});return L;}
/* 欄位選項：同船隊這一欄填過的值（Yes／No 題給下拉） */
const YN=/^(yes|no)$/i;
/* model(本船 rowText, 船隊各船 rowText 陣列) → 本船欄位＋船隊有人填過、本船沒有的欄位（選 Yes 才要填的子欄位） */
function model(own,fleet){const mine=parse(own);let tpl=mine;(fleet||[]).forEach(L=>{const p=parse(L);if(cnt(p)>cnt(tpl))tpl=p;});
  const items=[],seen=new Set();
  tpl.forEach(it=>{if(it.t==="f"){const m=mine.find(x=>x.t==="f"&&x.label===it.label);items.push({t:"f",label:it.label,val:m?m.val:"",isNew:!m,key:"f:"+it.label});seen.add("f:"+it.label);}
    else{const m=mine.find(x=>x.t==="tb"&&x.hdr.join("|")===it.hdr.join("|"));const rws=(it.rows.length>=((m&&m.rows.length)||0)?it.rows:m.rows).map(r=>{const mr=m&&m.rows.find(x=>x.label===r.label);return {label:r.label,cells:it.hdr.map((h,i)=>mr&&mr.cells[i]!=null?mr.cells[i]:""),isNew:!mr};});
      items.push({t:"tb",hdr:it.hdr,rows:rws,isNew:!m,key:"t:"+it.hdr.join("|")});seen.add("t:"+it.hdr.join("|"));}});
  mine.forEach(it=>{const k=it.t==="f"?"f:"+it.label:"t:"+it.hdr.join("|");if(!seen.has(k)){items.push(Object.assign({},it,{key:k,isNew:false}));}});
  /* 欄位值的種類：日期、是／否、數字 */
  const fv={};(fleet||[]).concat([own]).forEach(L=>parse(L).forEach(it=>{if(it.t==="f"){(fv[it.label]=fv[it.label]||[]).push(it.val);}}));
  items.forEach(it=>{if(it.t==="f"){const V=(fv[it.label]||[]).filter(Boolean);it.kind=V.some(v=>YN.test(v))&&V.every(v=>YN.test(v))?"yn":V.some(v=>DRE.test(v))&&!V.some(v=>v&&!DRE.test(v))?"date":"txt";it.opts=[...new Set(V)].filter(v=>v!==TPLD).slice(0,8);}
    else it.dateCol=it.hdr.map((h,i)=>/date/i.test(h));});
  /* 第一欄是 Yes／No：其他欄位要選 Yes 才出現 */
  const f0=items[0];const gate=f0&&f0.t==="f"&&f0.kind==="yn"?f0.key:null;
  /* 船隊沒有人填過 Yes（不知道 OCIMF 的子欄位）：給一個說明欄，海技照 OCIMF 網站的欄位填 */
  if(gate&&items.length===1)items.push({t:"f",label:"（選 Yes 的內容：請寫清楚，海技照 OCIMF 網站欄位填）",val:"",isNew:true,key:"f:__note",kind:"txt",opts:[],note:true});
  return {items,gate};}
function cnt(p){return p.reduce((n,it)=>n+(it.t==="f"?1:1+it.rows.length*it.hdr.length),0);}
/* 套用修改：ed={ "f:欄位":值, "t:表頭#列名#欄":值 }；gate 選 No 時子欄位清掉（OCIMF 會自動收起） */
function applyEdits(own,fleet,ed){const M=model(own,fleet);ed=ed||{};const g=M.gate?(ed[M.gate]!=null?ed[M.gate]:M.items[0].val):"";
  const items=M.items.map(it=>{if(it.note)return {t:"f",label:"",val:"",skip:true};if(it.t==="f"){const v=ed[it.key]!=null?ed[it.key]:it.val;return {t:"f",label:it.label,val:v};}
    return {t:"tb",hdr:it.hdr,rows:it.rows.map(r=>({label:r.label,cells:r.cells.map((c,i)=>{const k=it.key+"#"+r.label+"#"+(i+1);return ed[k]!=null?ed[k]:c;})}))};});
  const keep=items.filter((it,i)=>{if(it.skip)return false;if(!M.gate||i===0)return true;if(/^no$/i.test(g))return false;
    /* 本船原本沒有、也沒填的新欄位不要多出空白行 */
    const m=M.items[i];if(m.isNew){if(it.t==="f")return it.val!=="";return it.rows.some(r=>r.cells.some(c=>c!==""));}return true;});
  return unparse(keep);}
/* 列出改了哪些格子（送出公司、OCIMF 修改清單用） */
function diff(own,fleet,ed){const M=model(own,fleet),out=[];ed=ed||{};
  M.items.forEach(it=>{if(it.t==="f"){if(ed[it.key]!=null&&ed[it.key]!==it.val)out.push({key:it.key,lb:it.label,o:it.val,n:ed[it.key],isNew:it.isNew});}
    else it.rows.forEach(r=>r.cells.forEach((c,i)=>{const k=it.key+"#"+r.label+"#"+(i+1);if(ed[k]!=null&&ed[k]!==c)out.push({key:k,lb:`${r.label}・${it.hdr[i]}`,o:c,n:ed[k],isNew:it.isNew||r.isNew});}));});
  return out;}
/* 核對：新 PDF 的這一題，這一格是不是已經是船上改的值（日期用日期比，其他去掉空白標點比） */
function cellOf(L,key){const P=parse(L);if(key.startsWith("f:")){const f=P.find(x=>x.t==="f"&&x.label===key.slice(2));return f?f.val:null;}
  const m=/^t:(.*)#(.*)#(\d+)$/.exec(key);if(!m)return null;const tb=P.find(x=>x.t==="tb"&&x.hdr.join("|")===m[1]);if(!tb)return null;const r=tb.rows.find(x=>x.label===m[2]);return r?(r.cells[+m[3]-1]||""):"";}
function same(a,b){const da=pd(a),db=pd(b);if(da&&db)return da.getTime()===db.getTime();const na=NZ(a),nb=NZ(b);if(na===nb)return true;const x=parseFloat(a),y=parseFloat(b);return !isNaN(x)&&!isNaN(y)&&String(a).trim().match(/^[\d.]+$/)&&String(b).trim().match(/^[\d.]+$/)?x===y:false;}
/* ch=[{k,key,n}] → 還沒改到的 */
function check(doc,ch){const m=mapOf(doc);return (ch||[]).filter(c=>{if(c.key==="f:__note")return false;/* 說明欄不在 PDF 上，不核對 */const b=m[c.k];const v=b?cellOf(b[3],c.key):null;
  /* 選 No 收起來的子欄位：新 PDF 沒有這格就算對 */
  if(c.n===""&&(v==null||v===""))return false;return v==null||!same(v,c.n);});}

window.PiqCore={TPLD,MO,MN,DRE,pd,fd,ocDate,iso,addM,today,NZ,esc,ZH,CHN,CHE,NUMW,DUE_X,dueRule,EV,POL,HV,sig,vals,first,dueDate,freqM,mapOf,chOf,rows,ansHtml,short,parse,unparse,model,applyEdits,diff,cellOf,same,check};
})();
