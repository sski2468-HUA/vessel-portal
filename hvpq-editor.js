/* 2026-12-16 HVPQ 章節／小節 中文對照（目錄中英對照用；鍵＝英文名稱小寫） */
window.HVPQ_ZH=(function(){const M={
"general information":"一般資料","certificates":"證書","crew":"船員","navigation and communications":"導航與通訊","safety":"安全","pollution prevention":"防污染","structural condition":"結構狀況","ballast and bunker handling":"壓載與燃油作業","cargo specific":"貨物","mooring":"繫泊","propulsion":"推進","ship to ship transfer":"船對船過駁（STS）","combination carriers":"兼用船",
"environmental information":"環保資訊","ownership and operation":"船東與營運","builder":"建造廠","classification":"船級","dimensions":"尺寸","tonnages":"噸位","loadline information":"載重線資料","recent operational history":"近期營運紀錄",
"publications":"書籍刊物","crew management":"船員管理","crew continuity":"船員連續性","training":"訓練",
"navigation":"導航","communications":"通訊","safety management":"安全管理","helicopters":"直升機","firefighting and lifesaving equipment":"消防與救生設備",
"opa 90 requirements":"OPA 90 要求","ballast tanks":"壓載艙","ballast handling":"壓載作業","segregated ballast tanks (sbt)":"專用壓載艙（SBT）","bunker handling":"加油作業",
"cargo handling (oil)":"貨物作業（油品）","double hull vessels":"雙殼船","cargo tank capacities":"貨艙容量","slop tank capacities":"污油艙容量","cargo handling":"貨物作業","cargo handling systems":"貨物作業系統","cargo room control":"貨控室","gauging and sampling":"量艙與取樣","vapour emission control":"油氣排放控制","venting":"透氣","cargo manifolds":"貨油歧管","connection to shore for esd and communications systems":"與岸端 ESD 及通訊連接","manifold arrangement":"歧管配置","gas monitoring":"氣體偵測","cargo heating":"貨物加熱","inert gas and crude oil washing":"惰性氣體與原油洗艙","cargo pumps":"貨油泵",
"chemical tankers":"化學船","inert gas systems":"惰性氣體系統","tank conditioning":"艙櫃處理","cargo and other manifolds":"貨物及其他歧管","tank cleaning systems":"洗艙系統",
"lpg tanker information":"LPG 船資料","transport and carriage conditions":"運送條件","cargo tanks":"貨艙","loading rates":"裝貨速率","discharging general":"卸貨－一般","discharging performance":"卸貨性能","unpumpables":"泵不出的殘貨","vapourising unpumpables":"殘貨氣化","reliquefaction plant":"再液化裝置","cooling capacity":"冷卻能力","cargo temperature lowering capability":"貨物降溫能力","deck tank capacities":"甲板艙容量","pre-loading cool down":"裝貨前預冷","vapouriser":"氣化器","blower":"鼓風機","cargo re-heater":"貨物再加熱器","hydrate control":"水合物控制","cargo measurement":"貨量測量","cargo sampling":"貨物取樣","inert gas":"惰性氣體","cargo tank inerting":"貨艙惰化","gas freeing to fresh air":"除氣換新鮮空氣","changing cargo grades":"更換貨品","cargo manifold":"貨物歧管","manifold arrangements on top of compressor":"壓縮機上方歧管配置","cargo manifold reducers":"貨物歧管變徑管",
"general":"一般","cargo tank protection":"貨艙保護","inner hull protection":"內殼保護","insulation spaces humidity detection":"絕緣空間濕度偵測","interbarrier spaces":"屏壁間空間","loading operations":"裝貨作業","discharging operations":"卸貨作業","vapourizing unpumpables":"殘貨氣化","pre refit cargo operations":"修船前貨物作業","post refit cargo operations":"修船後貨物作業","cargo machinery":"貨物機械","nitrogen generating plant":"製氮裝置","liquid nitrogen storage":"液態氮儲存","reliquifaction plant - general":"再液化裝置－一般","reliquifaction plant - machinery":"再液化裝置－機械","reliquifaction plant - gas combustion unit":"再液化裝置－氣體燃燒裝置（GCU）","manifold - general":"歧管－一般","manifold - connections":"歧管－接頭","cargo strainers":"貨物濾器","bonding cable and connector":"接地電纜與接頭","reducers":"變徑管","esd system and communication":"ESD 系統與通訊","safety protection":"安全防護",
"mooring bollards/bitts and fairleads":"繫纜樁與導纜孔","anchors and windlass":"錨與錨機","emergency towing arrangements":"緊急拖帶裝置","escort tug":"護航拖船","single point mooring (spm) equipment":"單點繫泊（SPM）設備","bow mooring arrangement diagram":"船艏繫泊配置圖","lifting equipment":"吊掛設備","other equipment":"其他設備",
"main propulsion":"主推進","thrusters":"側推器","generators":"發電機","main engine air start compressors":"主機啟動空壓機","bunkers":"燃油","lng bunkers":"LNG 燃料","steering gear":"舵機","anti-pollution":"防污染","exhaust gas cleaning system":"廢氣洗滌系統（EGCS）","ship energy saving equipment":"節能設備","nox emission compliance":"NOx 排放合規",
"derricks / hose handling cranes":"吊桿／油管吊車","transfer hoses":"過駁軟管","fenders":"碰墊"};
const zh=en=>M[String(en||"").trim().toLowerCase()]||"";
const H=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* 目錄用：中文在上、英文小字在下；沒有對照就只顯示英文 */
const html=(no,en,sm)=>{const z=zh(en);return H(no?no+" ":"")+(z?H(z)+'<small style="display:block;font-weight:400;opacity:.72;font-size:'+(sm||11)+'px;line-height:1.25">'+H(en)+'</small>':H(en));};
const txt=(no,en)=>{const z=zh(en);return (no?no+" ":"")+(z?z+" "+en:en);};
/* 章英文名（依章號；One 目錄用，不必等編輯器載入） */
const CH={"1":"General Information","2":"Certificates","3":"Crew","4":"Navigation and communications","5":"Safety","6":"Pollution Prevention","7":"Structural Condition","8":"Ballast and Bunker Handling","9":"Cargo Specific","10":"Mooring","11":"Propulsion","12":"Ship to Ship Transfer","13":"Combination Carriers"};
const chHtml=n=>CH[n]?html(n,CH[n]):H(n),chTxt=n=>CH[n]?txt(n,CH[n]):String(n);
return {M,zh,html,txt,CH,chHtml,chTxt};})();
/* ════════ HVPQ 線上編輯器（2026-12-03）════════
   ・題庫：hvpq6-template.json（從 OCIMF 編輯器 SVPQ v5.0.5 內建的 template.db 匯出，HVPQ6 = template 4013，852 題、1482 個欄位）
   ・讀 .ocimf（OCIMF 編輯器匯出的 XML）→ 依題庫逐題顯示、修改 → 匯出成同樣格式的 .ocimf
   ・每題旁邊顯示：同船型比對的「需確認」、以前被開過、公司說明、SIRE 最新 PDF 的答案
   ・沒改的內容（含圖表 diagram）原封不動保留；改過的欄位才會寫回
   需要 hvpq.html 的 S、R、Auth、esc、toast、busy、getKey、setKey、CLOUD、baseQ、citedOf、noteHtml、go */
const Ed={
  T:null,ix:null,doc:null,xml:null,resp:{},edits:{},ship:"",fileName:"",sec:"",onlyFlag:false,q:"",
  /* 2026-12-08 有些電腦（公司網路／瀏覽器外掛）讀 .json 會 Failed to fetch：先讀 .json，失敗就改用 <script> 載入同內容的 hvpq6-qbank.js */
  async fetchT(){if(window.HVPQ6_TEMPLATE)return window.HVPQ6_TEMPLATE;
    try{return await fetch("hvpq6-template.json?v=20261203").then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json();});}
    catch(e1){console.warn("hvpq6-template.json 讀不到，改用 hvpq6-qbank.js",e1);
      return await new Promise((ok,no)=>{const s=document.createElement("script");s.src="hvpq6-qbank.js?v=20261208";
        s.onload=()=>window.HVPQ6_TEMPLATE?ok(window.HVPQ6_TEMPLATE):no(new Error("題庫檔內容不完整"));
        s.onerror=()=>no(new Error("題庫讀取失敗（"+e1.message+"），請按 Ctrl＋F5 重新整理，或換一個網路再試"));document.head.appendChild(s);});}},
  async loadT(){if(this.T)return this.T;busy(true,"讀取 HVPQ6 題庫中…");try{const T=await this.fetchT();
    const ix={ch:{},se:{},q:{},qBySe:{},cByQ:{},c:{},lk:T.lk||{},m:T.m||{}};
    T.ch.forEach(([k,n,nm])=>ix.ch[k]={k,n,nm});
    T.se.forEach(([k,ch,n,nm])=>ix.se[k]={k,ch,n,nm});
    T.q.forEach(([k,se,n,t])=>{ix.q[k]={k,se,n,t};(ix.qBySe[se]=ix.qBySe[se]||[]).push(k);});
    T.c.forEach(([k,q,n,type,lk,label,unit,ro])=>{const c={k,q,n:+n||1,type,lk,label,unit,ro:ro==="true"};ix.c[k]=c;(ix.cByQ[q]=ix.cByQ[q]||[]).push(c);});
    Object.values(ix.cByQ).forEach(L=>L.sort((a,b)=>a.n-b.n));
    const num=s=>String(s).split(".").map(x=>(+x||0)).reduce((a,v,i)=>a+v*Math.pow(1000,4-i),0);
    /* 節的編號是每章重新從 1 開始：先依章、再依節排序，顯示成「章.節」（例 9.6） */
    Object.values(ix.se).forEach(s=>{const c=ix.ch[s.ch];s.full=(c?c.n+".":"")+s.n;});
    ix.seOrder=Object.values(ix.se).sort((a,b)=>num(a.full)-num(b.full)).map(s=>s.k);
    Object.keys(ix.qBySe).forEach(se=>ix.qBySe[se].sort((a,b)=>num(ix.q[a].n)-num(ix.q[b].n)));
    this.T=T;this.ix=ix;return T;}finally{busy(false);}},
  /* PDF 題號：一題多個欄位時是「題號.欄位序」（例 9.15.3.3），一個欄位就是題號 */
  pdfKey(q,c){const n=(this.ix.cByQ[q.k]||[]).length;return n>1?q.n+"."+c.n:q.n;},
  flagsOf(q){const out={r:0,o:0,keys:[]};const b=R.byShip[this.ship];if(!b)return out;b.r.concat(b.o).forEach(x=>{const k=baseQ(x.k);if(k===q.n||k.startsWith(q.n+".")){out[x.cat]++;out.keys.push(k);}});return out;},
  /* ── 讀 .ocimf ── */
  parse(text){const d=new DOMParser().parseFromString(text,"application/xml");if(d.getElementsByTagName("parsererror").length)throw new Error("不是正確的 .ocimf（XML）檔");
    const root=d.documentElement;if(root.nodeName!=="EditorResponse")throw new Error("不是 OCIMF 編輯器的檔案");
    const tpl=root.querySelector("Header>Template");if(tpl&&tpl.getAttribute("code")!=="4013")throw new Error("這個檔案不是 HVPQ6（template "+tpl.getAttribute("code")+"），編輯器目前只支援 HVPQ6");
    const resp={};[...root.children].forEach(el=>{if(el.nodeName!=="Response")return;const id=el.getAttribute("id"),type=el.getAttribute("type");
      if(type==="gridentry"||type==="multientry"){resp[id]={type,cells:[...el.children].filter(x=>x.nodeName==="CellResponse").map(x=>({col:x.getAttribute("col"),row:x.getAttribute("row"),type:x.getAttribute("type"),v:x.textContent}))};}
      else resp[id]={type,lk:el.getAttribute("lookup")||"",v:el.textContent};});
    const v=root.querySelector("Header>Vessel"),dc=root.querySelector("Header>Document");
    return {d,resp,imo:v?v.getAttribute("id"):"",name:v?v.getAttribute("name"):"",variant:tpl?tpl.getAttribute("variant"):"",exported:dc?dc.getAttribute("exported"):""};},
  async openFile(file){try{await this.loadT();const P=this.parse(await file.text());this.useDoc(P,file.name);}catch(e){toast("⚠ "+e.message,true);}},
  async openCloud(code){const o=((S.index.ships||{})[code]||{}).ocimf;if(!o||!o.url){toast("這艘船雲端還沒有 .ocimf");return;}
    try{await this.loadT();busy(true,"讀取雲端 .ocimf 中…");const t=await fetch(o.url).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.text();});this.useDoc(this.parse(t),o.name||code+".ocimf");}catch(e){toast("⚠ "+e.message,true);}finally{busy(false);}},
  useDoc(P,name){this.xml=P.d;this.resp=P.resp;this.edits={};this.doc=P;this.fileName=name;this.ship=S.byImo[String(P.imo)]||"";
    if(!this.ship)toast(`⚠ 找不到 IMO ${P.imo} 的船，比對資料不會顯示`,true);
    this.sec=this.ix.seOrder[0];this.paint();
    if(this._pend&&this._pend===this.ship){this._pend="";setTimeout(()=>this.applyChg(),0);}},
  /* ── 取值／改值 ── */
  cur(id){return Object.prototype.hasOwnProperty.call(this.edits,id)?this.edits[id]:this.resp[id];},
  set(id,val){const c=this.ix.c[id];const o=this.resp[id];
    const same=(o&&!c.lkGrid&&JSON.stringify(o)===JSON.stringify(val))||(!o&&(!val||(val.cells?!val.cells.length:val.v==="")));
    if(same)delete this.edits[id];else this.edits[id]=val;this.status();this.paintToc();},
  setScalar(id,v,lk){const c=this.ix.c[id];v=String(v==null?"":v);const val={type:c.type,lk:lk||"",v};if(v===""&&!this.resp[id]){delete this.edits[id];this.status();this.paintToc();return;}this.set(id,val);
    const card=document.querySelector(`[data-ec="${id}"]`);if(card)card.classList.toggle("chg",Object.prototype.hasOwnProperty.call(this.edits,id));},
  /* ── 畫面 ── */
  paint(){const box=document.getElementById("edBody");if(!this.doc){box.innerHTML=`<div class="empty">請先開啟船上傳來的 <b>.ocimf</b> 檔（OCIMF 編輯器匯出檔），或選一艘船開雲端存的最新版。</div>`;this.status();return;}
    box.innerHTML=`<div class="ed"><div class="toc" id="edToc"></div><div id="edQ"></div></div>`;this.paintToc();this.paintSec();this.status();},
  status(){const n=Object.keys(this.edits).length;const el=document.getElementById("edStat");if(!el)return;
    el.innerHTML=this.doc?`<b>${esc(this.ship||"?")}</b> ${esc(this.doc.name)}（IMO ${esc(this.doc.imo)}）・${esc(this.doc.variant)}・原檔匯出 ${esc((this.doc.exported||"").replace("T"," "))}・${n?`<b style="color:var(--or)">已修改 ${n} 個欄位</b>`:"尚未修改"}`:"尚未開啟檔案";
    ["edUndo","edExport","edSave","edList","edPdf"].forEach(id=>{const b=document.getElementById(id);if(b)b.disabled=!this.doc||(id!=="edExport"&&id!=="edPdf"&&!n);});
    const sv=document.getElementById("edSave");if(sv)sv.style.display=Auth.isAdmin()?"":"none";
    const ap=document.getElementById("edApply");if(ap){const nm=this.doc&&this.ship?Object.keys((S.chg||{})[this.ship]||{}).length:0;ap.disabled=!nm;ap.innerHTML=`✏️ 套用修改清單${nm?`（${nm}）`:""}`;}},
  qMatch(qk){const q=this.ix.q[qk];const s=this.q.toLowerCase();if(s&&!(q.n.includes(s)||q.t.toLowerCase().includes(s)||(window.HvpqGuide&&HvpqGuide.get(q.n).toLowerCase().includes(s))))return false;if(this.onlyFlag){const f=this.flagsOf(q);if(!(f.r||f.o||citedOf(q.n)||(this.ix.cByQ[qk]||[]).some(c=>this.edits[c.k])))return false;}return true;},
  paintToc(){const el=document.getElementById("edToc");if(!el)return;const ix=this.ix;let h="";let lastCh="";
    ix.seOrder.forEach(sk=>{const se=ix.se[sk],ch=ix.ch[se.ch];const qs=(ix.qBySe[sk]||[]).filter(k=>this.qMatch(k));if(!qs.length)return;
      if(se.ch!==lastCh){lastCh=se.ch;h+=`<div class="ch">${ch?HVPQ_ZH.html(ch.n,ch.nm):""}</div>`;}
      let fr=0,fo=0,chg=0;qs.forEach(k=>{const f=this.flagsOf(ix.q[k]);fr+=f.r;fo+=f.o;(ix.cByQ[k]||[]).forEach(c=>{if(this.edits[c.k])chg++;});});
      h+=`<a class="${sk===this.sec?"on":""}" onclick="Ed.sec='${sk}';Ed.paintToc();Ed.paintSec()"><span>${HVPQ_ZH.html(se.full,se.nm)}</span><span>${fr?`<i class="b r">${fr}</i>`:""}${fo?`<i class="b o">${fo}</i>`:""}${chg?`<i class="b c">✎${chg}</i>`:""}</span></a>`;});
    el.innerHTML=h||'<div class="hint" style="padding:10px">沒有符合的題目</div>';},
  paintSec(){const el=document.getElementById("edQ");if(!el)return;const ix=this.ix,se=ix.se[this.sec];if(!se){el.innerHTML="";return;}
    const qs=(ix.qBySe[this.sec]||[]).filter(k=>this.qMatch(k));
    el.innerHTML=`<h3 style="margin:0 0 8px;color:var(--navy)">${esc(se.full)} ${HVPQ_ZH.zh(se.nm)?esc(HVPQ_ZH.zh(se.nm))+' <span style="font-weight:400;font-size:.8em;color:#5b6f82">'+esc(se.nm)+'</span>':esc(se.nm)}</h3>`+(qs.map(k=>this.qHtml(ix.q[k])).join("")||'<div class="hint">沒有符合的題目</div>');
    el.scrollTop=0;try{document.getElementById("edQ").scrollIntoView({block:"nearest"});}catch(e){}},
  qHtml(q){const cs=this.ix.cByQ[q.k]||[];const f=this.flagsOf(q),cit=citedOf(q.n);const d=S.docs[this.ship];
    const rt=window.hvpqRet?window.hvpqRet(q.n):null; /* 2026-12-10 OCIMF 已停用：鎖住不能填 */
    const chg=cs.some(c=>this.edits[c.k]);
    const pdf=d?cs.map(c=>{const k=this.pdfKey(q,c);const b=d.map[k];if(!b)return "";return `${cs.length>1?esc(c.label||k)+"：":""}${b.n>0?b.n+" 列（表格）":esc(b.a||"（空白）")}`;}).filter(Boolean).join("　｜　"):"";
    const flagRows=(R.byShip[this.ship]?R.byShip[this.ship].r.concat(R.byShip[this.ship].o):[]).filter(x=>{const k=baseQ(x.k);return k===q.n||k.startsWith(q.n+".");});
    /* 2026-12-03 版面：題目在左、填寫欄位統一在右；只有一個欄位（非表格）的題目，題目和欄位放同一行 */
    const one=cs.length===1&&!["gridentry","multientry"].includes(cs[0].type);
    return `<div class="eq ${one?"one":""} ${f.r?"fr":f.o?"fo":""} ${chg?"chg":""}" data-eq="${q.k}"><div class="qL">
      <div class="h"><span class="qn">${esc(q.n)}</span><b>${esc(q.t)}</b>${f.r?`<span class="tag r">需確認（空白）</span>`:""}${f.o?`<span class="tag o">需確認</span>`:""}${cit?`<span class="tag cit">被開過 ${cit}</span>`:""}${chg?`<span class="tag" style="background:#fff3dc;color:#8a4b12;border-color:#e0a54f">已修改</span>`:""}${rt?`<span class="tag" style="background:#eceff2;color:#44535f;border-color:#cfd6dc">🔒 OCIMF 已停用</span>`:""}</div>${window.HvpqGuide?HvpqGuide.html(q.n,q.t):""}
      ${flagRows.length?`<div class="tip">${flagRows.map(x=>`<b>${esc(x.k)}</b> ${x.cat==="r"?"沒填":"跟姊妹船不同"}；${typeof HL!=="undefined"&&HL.sisInline&&x.vals?(x.cat==="o"&&x.vals[x.i]?"本船「"+HL.mineHtml(x)+"」；":"")+HL.sisInline(x):"姊妹船多數填「"+esc(x.top)+"」"}`).join("<br>")}</div>`:""}${noteHtml(q.n)}
      ${pdf?`<div class="hint" style="margin-top:4px">📄 SIRE 最新 PDF（${esc(fmtD(d.date))}）：${pdf}</div>`:""}${one&&cs[0].label&&cs[0].label!==q.t?`<div class="hint">${esc(cs[0].label)}</div>`:""}</div>
      <div class="ctrls">${rt?`<div style="background:#eceff2;border:1px solid #cfd6dc;border-radius:8px;padding:8px 12px;color:#44535f;font-size:13px;line-height:1.6">🔒 This question type is no longer required and cannot be edited.<br><b>OCIMF 已停用這一題，不需填寫</b>（已鎖住）${rt.note?`<div style="margin-top:4px;color:#1d2b37;white-space:pre-wrap">📝 ${esc(rt.note)}</div>`:""}</div>`:cs.map(c=>this.cHtml(q,c,one)).join("")}</div></div>`;},
  cHtml(q,c,noLab){const r=this.cur(c.k)||{};const id=c.k;const lab=noLab?(c.unit?`<label class="cl"><small>(${esc(c.unit)})</small></label>`:""):(c.label?`<label class="cl">${esc(c.label)}${c.unit?` <small>(${esc(c.unit)})</small>`:""}</label>`:(c.unit?`<label class="cl"><small>(${esc(c.unit)})</small></label>`:""));
    const dis=c.ro?"disabled":"";const v=r.v==null?"":r.v;const chg=Object.prototype.hasOwnProperty.call(this.edits,id)?"chg":"";
    const wrap=inner=>`<div class="ec ${chg} ${c.type==="gridentry"||c.type==="multientry"?"g":""}" data-ec="${id}">${lab}${inner}</div>`;
    switch(c.type){
      case "yesno":{const vv=String(v).toLowerCase();return wrap(`<span class="yn">${["yes","no"].map(x=>`<button type="button" class="${vv===x?"on":""}" ${dis} onclick="Ed.yn('${id}','${x}',this)">${x==="yes"?"Yes":"No"}</button>`).join("")}<button type="button" class="clr" ${dis} onclick="Ed.yn('${id}','',this)" title="清除">✕</button></span>`);}
      case "lookup":{const L=this.ix.lk[c.lk]||[];const has=L.some(([k,l])=>l===v);return wrap(`<select ${dis} onchange="Ed.lk('${id}',this)"><option value=""></option>${!has&&v?`<option selected data-k="${esc(r.lk||"")}">${esc(v)}（原值）</option>`:""}${L.map(([k,l])=>`<option data-k="${esc(k)}" ${l===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`);}
      case "multiselect":{const L=this.ix.lk[c.lk]||[];const sel=String(v).split(/\s*,\s*/).filter(Boolean);return wrap(`<div class="ms">${L.map(([k,l])=>`<label><input type="checkbox" ${dis} ${sel.includes(l)?"checked":""} onchange="Ed.ms('${id}',this)" value="${esc(l)}"> ${esc(l)}</label>`).join("")}</div>`);}
      case "memo":return wrap(`<textarea ${dis} rows="2" onchange="Ed.setScalar('${id}',this.value)">${esc(v)}</textarea>`);
      case "date":return wrap(`<input type="date" ${dis} value="${esc(String(v).slice(0,10))}" onchange="Ed.setScalar('${id}',this.value)">`);
      case "decimal":case "integer":return wrap(`<input type="text" inputmode="decimal" ${dis} value="${esc(v)}" onchange="Ed.num('${id}',this)" style="max-width:220px">`);
      case "gridentry":case "multientry":return wrap(this.gridHtml(c));
      default:return wrap(`<input type="text" ${dis} value="${esc(v)}" onchange="Ed.setScalar('${id}',this.value)">`);}},
  yn(id,v,btn){this.setScalar(id,v);const sp=btn.closest(".yn");sp.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.textContent.toLowerCase()===v));},
  lk(id,sel){const o=sel.selectedOptions[0];const v=sel.value?o.textContent.replace(/（原值）$/,""):"";this.setScalar(id,v,v?(o.dataset.k||""):"");},
  ms(id,cb){const box=cb.closest(".ms");const v=[...box.querySelectorAll("input:checked")].map(x=>x.value).join(", ");this.setScalar(id,v);},
  num(id,inp){let v=inp.value.trim();if(v&&!/^-?\d+(\.\d+)?$/.test(v)){toast("⚠ 請填數字",true);inp.focus();return;}if(v&&this.ix.c[id].type==="decimal"){v=Number(v).toFixed(2);inp.value=v;} /* 跟 OCIMF 原檔一樣存兩位小數 */this.setScalar(id,v);},
  /* ── 表格題：有固定列（meta rows）照固定列；沒有的話依檔案裡現有的列，可新增／刪除 ── */
  gridRows(c,cells){const m=this.ix.m[c.k]||{rows:[]};if(m.rows.length)return m.rows.map(r=>({id:r[0],label:r[1]}));const seen=[];cells.forEach(x=>{if(!seen.includes(x.row))seen.push(x.row);});return seen.map(id=>({id,label:""}));},
  gridHtml(c){const m=this.ix.m[c.k]||{cols:[],rows:[]};const r=this.cur(c.k)||{cells:[]};const cells=r.cells||[];const rows=this.gridRows(c,cells);const fixed=m.rows.length>0;
    const cell=(row,col)=>{const x=cells.find(y=>y.row===row&&y.col===col[0]);const v=x?x.v:"";const ty=col[1];const on=`onchange="Ed.cell('${c.k}','${row}','${col[0]}','${ty}',this)"`;
      if(ty==="lookup"){const L=this.ix.lk[col[2]]||[];const has=L.some(([k,l])=>l===v);return `<select ${on}><option value=""></option>${!has&&v?`<option selected>${esc(v)}</option>`:""}${L.map(([k,l])=>`<option ${l===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`;}
      if(ty==="yesno")return `<select ${on}><option value=""></option><option value="yes" ${String(v).toLowerCase()==="yes"?"selected":""}>Yes</option><option value="no" ${String(v).toLowerCase()==="no"?"selected":""}>No</option></select>`;
      if(ty==="date")return `<input type="date" value="${esc(String(v).slice(0,10))}" ${on}>`;
      return `<input type="text" ${ty==="decimal"||ty==="integer"?'inputmode="decimal"':""} value="${esc(v)}" ${on}>`;};
    return `<div class="gw"><table class="gt"><thead><tr>${fixed?"<th></th>":""}${m.cols.map(col=>`<th>${esc(col[3])}${col[4]?`<br><small>(${esc(col[4])})</small>`:""}</th>`).join("")}${fixed?"":"<th></th>"}</tr></thead><tbody>
      ${rows.map(rw=>`<tr>${fixed?`<th>${esc(rw.label)}</th>`:""}${m.cols.map(col=>`<td>${cell(rw.id,col)}</td>`).join("")}${fixed?"":`<td><button type="button" class="btn sm" onclick="Ed.rowDel('${c.k}','${rw.id}')" title="刪除這一列">✕</button></td>`}</tr>`).join("")}</tbody></table></div>
      ${fixed?"":`<button type="button" class="btn sm" style="margin-top:4px" onclick="Ed.rowAdd('${c.k}')">＋ 新增一列</button>`}<span class="hint" style="margin-left:6px">${rows.length} 列</span>`;},
  gridGet(id){const r=this.cur(id);return {type:this.ix.c[id].type,cells:JSON.parse(JSON.stringify((r&&r.cells)||[]))};},
  cell(id,row,col,ty,inp){let v=inp.value.trim();if((ty==="decimal"||ty==="integer")&&v&&!/^-?\d+(\.\d+)?$/.test(v)){toast("⚠ 請填數字",true);return;}
    const g=this.gridGet(id);const i=g.cells.findIndex(x=>x.row===row&&x.col===col);if(v===""){if(i>=0)g.cells.splice(i,1);}else if(i>=0)g.cells[i].v=v;else g.cells.push({col,row,type:ty==="lookup"?"text":ty,v});
    this.set(id,g);this.refreshQ(id);},
  rowAdd(id){const g=this.gridGet(id);const m=this.ix.m[id]||{cols:[]};const row=this.guid();const col=m.cols[0];if(!col)return;g.cells.push({col:col[0],row,type:col[1]==="lookup"?"text":col[1],v:""});g._new=(g._new||[]).concat(row);
    /* 新增的空白列先放一個空格子，填了內容才會寫進檔案（空白格匯出時會略過） */this.set(id,g);this.refreshQ(id);},
  rowDel(id,row){if(!confirm("刪除這一列？"))return;const g=this.gridGet(id);g.cells=g.cells.filter(x=>x.row!==row);this.set(id,g);this.refreshQ(id);},
  refreshQ(id){const c=this.ix.c[id];const q=this.ix.q[c.q];const el=document.querySelector(`[data-eq="${q.k}"]`);if(el)el.outerHTML=this.qHtml(q);},
  guid(){const h=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();const s=h(16);return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20,32)}`;},
  undoAll(){if(!Object.keys(this.edits).length)return;if(!confirm("放棄這次所有修改？"))return;this.edits={};this.paint();},
  /* ── 匯出 .ocimf：原檔照抄，只改有修改的欄位 ── */
  build(){const d=this.xml.cloneNode(true);const root=d.documentElement;const byId={};[...root.children].forEach(el=>{if(el.nodeName==="Response")byId[el.getAttribute("id")]=el;});
    Object.entries(this.edits).forEach(([id,val])=>{let el=byId[id];const c=this.ix.c[id];
      const isGrid=val.cells!==undefined;const empty=isGrid?!val.cells.some(x=>String(x.v).trim()!==""):String(val.v)==="";
      if(empty){if(el)el.parentNode.removeChild(el);return;}
      if(!el){el=d.createElement("Response");el.setAttribute("id",id);el.setAttribute("type",c.type);root.appendChild(d.createTextNode("\n  "));root.appendChild(el);}
      while(el.firstChild)el.removeChild(el.firstChild);
      if(isGrid){val.cells.filter(x=>String(x.v).trim()!=="").forEach(x=>{const ce=d.createElement("CellResponse");ce.setAttribute("col",x.col);ce.setAttribute("row",x.row);ce.setAttribute("type",x.type||"text");ce.textContent=x.v;el.appendChild(ce);});}
      else{if(c.type==="lookup"||c.type==="multiselect"){let lk=val.lk;
          /* 多選題：lookup 屬性＝每個選項的 key（逗號分隔），要跟著勾選的內容更新（2026-12-03 修正：以前改了多選題 lookup 還是舊的） */
          if(c.type==="multiselect"){const L=this.ix.lk[c.lk]||[];lk=String(val.v).split(/\s*,\s*/).map(l=>(L.find(x=>x[1]===l)||[])[0]).filter(Boolean).join(",");}
          if(lk)el.setAttribute("lookup",lk);else el.removeAttribute("lookup");}el.textContent=val.v;}});
    const dc=root.querySelector("Header>Document");if(dc){const now=new Date();const p=n=>String(n).padStart(2,"0");dc.setAttribute("exported",`${now.getUTCFullYear()}-${p(now.getUTCMonth()+1)}-${p(now.getUTCDate())}T${p(now.getUTCHours())}:${p(now.getUTCMinutes())}:${p(now.getUTCSeconds())}`);}
    return new XMLSerializer().serializeToString(d);},
  fname(){const p=n=>String(n).padStart(2,"0"),t=new Date();return `${this.ship||this.doc.imo}-${this.doc.imo}-HVPQ-${t.getFullYear()}${p(t.getMonth()+1)}${p(t.getDate())}.ocimf`;},
  exportFile(){if(!this.doc)return;const x=this.build();const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([x],{type:"application/xml"}));a.download=this.fname();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    toast(`✓ 已匯出 ${this.fname()}（改了 ${Object.keys(this.edits).length} 個欄位）`);},
  /* 這次改了哪些（給海技／督導確認，也可以複製給船上） */
  list(){const L=Object.entries(this.edits).map(([id,val])=>{const c=this.ix.c[id],q=this.ix.q[c.q],o=this.resp[id];const show=v=>!v?"（空白）":v.cells?v.cells.filter(x=>x.v!=="").length+" 格":v.v;return {n:this.pdfKey(q,c),t:q.t+(c.label?"／"+c.label:""),o:show(o),v:show(val)};}).sort((a,b)=>a.n.localeCompare(b.n,undefined,{numeric:true}));
    Side.open(`這次改了哪些（${L.length} 個欄位）`,`<table><thead><tr><th>題號</th><th>題目</th><th>原本</th><th>改成</th></tr></thead><tbody>${L.map(x=>`<tr><td class="qn">${esc(x.n)}</td><td>${esc(x.t)}</td><td style="color:var(--bad)">${esc(x.o)}</td><td style="color:var(--ok);font-weight:700">${esc(x.v)}</td></tr>`).join("")}</tbody></table>`);},
  /* 存雲端：.ocimf 存到 Storage，記在 hvpq_index（下次可直接開雲端最新版接著改） */
  async save(){if(!Auth.isAdmin()){toast("⚠ 存雲端限海技管理員",true);return;}if(!this.ship){toast("⚠ 找不到這個檔案是哪艘船",true);return;}
    const x=this.build();busy(true,"存到雲端中…");
    try{const buf=new TextEncoder().encode(x);const hb=await crypto.subtle.digest("SHA-256",buf);const hash=[...new Uint8Array(hb)].map(b=>b.toString(16).padStart(2,"0")).join("");const path=`hvpq/${hash.slice(0,2)}/${hash}.ocimf`;
      const r=await fetch(`${CLOUD.url}/storage/v1/object/defect-photos/${path}`,{method:"POST",headers:{"apikey":CLOUD.key,"Authorization":"Bearer "+CLOUD.key,"Content-Type":"text/plain;charset=UTF-8","x-upsert":"false"},body:new Blob([buf],{type:"text/plain"})});
      if(!r.ok){const t=await r.text().catch(()=>"");if(!(r.status===409||/exists|duplicate/i.test(t)))throw new Error("HTTP "+r.status+" "+t.slice(0,120));}
      const url=`${CLOUD.url}/storage/v1/object/public/defect-photos/${path}`;
      const ix=await getKey("hvpq_index")||{ships:{}};ix.ships=ix.ships||{};const cur=ix.ships[this.ship]=ix.ships[this.ship]||{};
      const oh=(cur.ocimfHist||[]).slice();if(cur.ocimf)oh.unshift(cur.ocimf);
      cur.ocimf={name:this.fname(),url,path,at:Date.now(),by:Auth.name(),changes:Object.keys(this.edits).length,from:this.fileName};cur.ocimfHist=oh.slice(0,20);
      await setKey("hvpq_index",ix);S.index=ix;
      this.resp=this.parse(x).resp;this.xml=this.parse(x).d;this.edits={};this.fileName=cur.ocimf.name;toast("✓ 已存到雲端，下次可以直接開「雲端最新版」接著改");this.paint();this.paintPick();
    }catch(e){toast("⚠ 沒有存進雲端："+e.message+"（檔案還在畫面上，可以先「⬇ 匯出 .ocimf」存在電腦）",true);}finally{busy(false);}},
  paintPick(){const sel=document.getElementById("edShip");if(!sel)return;const L=S.ships.filter(p=>p.vtype==="tanker");
    sel.innerHTML=`<option value="">— 選船開雲端最新版 —</option>`+L.map(p=>{const o=((S.index.ships||{})[p.code]||{}).ocimf;return `<option value="${p.code}" ${o?"":"disabled"}>${p.code} ${esc(p.zh||"")}${o?"（"+fmtT(o.at)+"）":"（雲端還沒有）"}</option>`;}).join("");},
  /* ── 套用修改清單（2026-12-03）──
     同船型逐章比對的標註（app_db hvpq_chg_<船>）→ 依 PDF 題號找到 .ocimf 欄位 → 換成 OCIMF 的格式寫進去
     （PDF「15 July 2010」→ 2010-07-15、「333.00 mtrs」→ 333.00、下拉選單／多選要對到選項 key）。表格題列出來請手動改。
     用 CJ 實際檔案驗證：PDF 796 題全部對得到 .ocimf 欄位（沒對到的 87 個是沒有欄位的標題列） */
  pdfIndex(){if(this._pi)return this._pi;const m={};Object.values(this.ix.q).forEach(q=>(this.ix.cByQ[q.k]||[]).forEach(c=>{m[this.pdfKey(q,c)]=c.k;}));return this._pi=m;},
  iso(s){s=String(s||"").trim();let m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
    const MON=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];m=s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);if(m){const i=MON.indexOf(m[2].toLowerCase().slice(0,3));if(i>=0)return `${m[3]}-${String(i+1).padStart(2,"0")}-${m[1].padStart(2,"0")}`;}return "";},
  convVal(c,m){const t=m.v!=null?String(m.v):String(m.to||"").trim();const L=this.ix.lk[c.lk]||[];const nz=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,"");
    switch(c.type){
      case "yesno":{const x=nz(t);return x==="yes"||x==="no"?{v:x}:{err:"Yes／No 題，內容不是 Yes 或 No"};}
      case "lookup":{const o=L.find(([k,l])=>nz(l)===nz(t));return o?{v:o[1],lk:o[0]}:{err:`下拉選單沒有「${t}」`};}
      case "multiselect":{const ps=t.split(/\s*[,，、;]\s*/).filter(Boolean),ok=[],bad=[];ps.forEach(p=>{const o=L.find(([k,l])=>nz(l)===nz(p));o?ok.push(o):bad.push(p);});
        return bad.length||!ok.length?{err:`選項沒有：${bad.join("、")||t}`}:{v:ok.map(o=>o[1]).join(", "),lk:ok.map(o=>o[0]).join(",")};}
      case "date":{const d=this.iso(t);return d?{v:d}:{err:`看不懂的日期「${t}」`};}
      case "decimal":case "integer":{const mm=t.replace(/,/g,"").match(/-?\d+(\.\d+)?/);if(!mm)return {err:"數字題，內容沒有數字"};const n=Number(mm[0]);
        if(c.type==="integer")return Number.isInteger(n)?{v:String(n)}:{err:"這題要填整數"};return {v:n.toFixed(2)};}
      case "gridentry":case "multientry":case "diagrameditor":return {err:"表格題，請按「前往」手動修改",manual:true};
      default:return t?{v:t}:{err:"內容是空白"};}},
  eqv(c,a,b){a=String(a==null?"":a);b=String(b==null?"":b);if(c.type==="decimal"||c.type==="integer")return a!==""&&b!==""&&Number(a)===Number(b);return a.toLowerCase()===b.toLowerCase();},
  applyChg(){if(!this.doc){toast("⚠ 請先開啟 .ocimf",true);return;}const s=this.ship;const E=Object.entries((S.chg||{})[s]||{});if(!E.length){toast(`${s||"這艘船"} 沒有修改標註`);return;}
    const pi=this.pdfIndex();const res=[];
    E.sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})).forEach(([k,m])=>{const x={k:baseQ(k),m,id:pi[baseQ(k)]};res.push(x);
      if(!x.id){x.st="x";x.why="找不到對應的 .ocimf 欄位";return;}const c=this.ix.c[x.id];x.t=this.ix.q[c.q].t+(c.label?"／"+c.label:"");
      const o=this.resp[x.id];x.old=o?(o.cells?o.cells.length+" 格（表格）":o.v):"";
      const r=this.convVal(c,m);if(r.err){x.st=r.manual?"m":"x";x.why=r.err;return;}x.nv=r.v;
      /* 檔案裡原本的值跟標註時（比對用的 PDF）看到的不一樣 → 提醒，可能 .ocimf 比 PDF 新或舊 */
      const ov=o&&!o.cells?String(o.v):"";const f=m.from?this.convVal(c,{to:m.from}):{v:""};if(!(f.v!=null&&this.eqv(c,f.v,ov))&&!(!m.from&&!ov))x.warn=`檔案原本是「${ov||"空白"}」，標註時看到的是「${m.from||"空白"}」，請確認`;
      const cur=this.cur(x.id);if(cur&&!cur.cells&&this.eqv(c,cur.v,r.v)){x.st="same";return;}
      this.set(x.id,{type:c.type,lk:r.lk||"",v:r.v});x.st="ok";});
    this.paint();this._res=res;this.resList();
    const n=res.filter(x=>x.st==="ok").length,mn=res.filter(x=>x.st==="m"||x.st==="x").length;toast(`✓ 已套用 ${n} 項${mn?`，${mn} 項要手動`:""}；確認後按「⬇ 匯出 .ocimf」`);},
  resList(){const R=this._res||[];const lab={ok:'<b style="color:var(--ok)">✓ 已套用</b>',same:'<span class="hint">＝ 檔案已經是這個值</span>',m:'<b style="color:#b5610f">✎ 要手動</b>',x:'<b style="color:var(--bad)">✗ 沒有套用</b>'};
    Side.open(`套用修改清單：${this.ship}（${R.length} 項）`,`<div class="hint" style="margin-bottom:8px">已經寫進編輯器（還沒存檔）。請確認後按「⬇ 匯出 .ocimf」，再上傳 OCIMF 網站；也可以「☁ 存雲端」。</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn o" onclick="Ed.exportFile()">⬇ 匯出 .ocimf</button><button class="btn" onclick="Ed.list()">📋 這次改了哪些</button></div>
      <div style="overflow-x:auto"><table><thead><tr><th>題號</th><th>題目</th><th>檔案原本</th><th>改成</th><th>結果</th></tr></thead><tbody>${R.map(x=>`<tr><td class="qn">${esc(x.k)}</td><td>${esc(x.t||"")}</td><td style="color:var(--bad)">${esc(x.old||"（空白）")}</td><td style="color:var(--ok);font-weight:700">${esc(x.nv!=null?x.nv:x.m.to)}</td>
        <td>${lab[x.st]}${x.why?`<div class="hint">${esc(x.why)}</div>`:""}${x.warn?`<div style="color:#b5610f;font-size:12px">⚠ ${esc(x.warn)}</div>`:""}${x.id&&x.st!=="ok"&&x.st!=="same"?`<div><button class="btn sm" onclick="Ed.jump('${x.id}')">前往</button></div>`:""}${x.st==="ok"?`<div><a href="#" class="hint" onclick="event.preventDefault();Ed.jump('${x.id}')">看這題</a></div>`:""}</td></tr>`).join("")}</tbody></table></div>`);},
  jump(id){const c=this.ix.c[id];if(!c)return;const q=this.ix.q[c.q];this.sec=q.se;this.q="";this.onlyFlag=false;this.paintToc();this.paintSec();
    setTimeout(()=>{const el=document.querySelector(`[data-eq="${q.k}"]`);if(el){el.scrollIntoView({block:"center"});el.style.outline="3px solid #f0c040";setTimeout(()=>el.style.outline="",2500);}},60);},
  /* 從修改清單直接開：雲端有這艘船的 .ocimf 就開雲端最新版，沒有就請使用者選檔，開了自動套用 */
  async fromChg(s){go("edit");try{await this.loadT();}catch(e){return;}this.paintPick();
    if(this.doc&&this.ship===s){this.applyChg();return;}
    const o=((S.index.ships||{})[s]||{}).ocimf;if(o&&o.url){this._pend=s;await this.openCloud(s);return;}
    this._pend=s;this.paint();toast(`雲端還沒有 ${s} 的 .ocimf：請按「📂 開啟 .ocimf」選 ${s} 的檔案，開啟後會自動套用修改清單`);},
  /* ── 🖨 下載 PDF（2026-12-03）：照 OCIMF HVPQ PDF 的版面（題號｜題目｜答案，章節藍色標題，子項目縮排），內容＝編輯器目前的答案（含這次修改，黃底標示）。
     用瀏覽器列印另存 PDF；封面不放 OCIMF 標誌，註明是公司線上編輯器產生、非 OCIMF 正式版。
     只印這艘船最新 PDF 裡有的節（HVPQ6 題庫含其他船型的節）；沒有 PDF 資料時全部印 */
  fmtVal(c,r){if(!r)return "";if(r.cells)return "";let v=String(r.v==null?"":r.v);if(v==="")return "";
    const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
    if(c.type==="yesno")return /^y/i.test(v)?"Yes":/^n/i.test(v)?"No":v;
    if(c.type==="date"){const m=v.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]} ${MON[+m[2]-1]} ${m[1]}`:v;}
    if(c.type==="diagrameditor")return "（圖表，請見 OCIMF 編輯器）";
    if((c.type==="decimal"||c.type==="integer")&&c.unit)return v+" "+c.unit;return v;},
  printPdf(){if(!this.doc){toast("⚠ 請先開啟 .ocimf",true);return;}const ix=this.ix,P=this.doc;const d=S.docs[this.ship];
    const secOk=d?new Set(d.order.map(k=>baseQ(k).split(".").slice(0,2).join("."))):null;
    const e=s=>String(s==null?"":s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[m]).replace(/\n/g,"<br>");
    const isChg=id=>Object.prototype.hasOwnProperty.call(this.edits,id);let nChg=0;
    const grid=c=>{const m=ix.m[c.k]||{cols:[],rows:[]};const r=this.cur(c.k)||{cells:[]};const cells=r.cells||[];const rows=this.gridRows(c,cells);if(!m.cols.length)return "";
      const fixed=m.rows.length>0;const fv=(row,col)=>{const x=cells.find(y=>y.row===row&&y.col===col[0]);if(!x||x.v==="")return "";let v=x.v;if(col[1]==="date"){const mm=String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);if(mm)v=this.fmtVal({type:"date"},{v});}if(col[1]==="yesno")v=this.fmtVal({type:"yesno"},{v});return e(v);};
      const used=rows.filter(rw=>fixed||m.cols.some(col=>fv(rw.id,col)!==""));if(!used.length&&!fixed)return "";
      return `<table class="g ${isChg(c.k)?"chg":""}"><thead><tr>${fixed?"<th></th>":""}${m.cols.map(col=>`<th>${e(col[3])}${col[4]?` (${e(col[4])})`:""}</th>`).join("")}</tr></thead><tbody>${used.map(rw=>`<tr>${fixed?`<th>${e(rw.label)}</th>`:""}${m.cols.map(col=>`<td>${fv(rw.id,col)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;};
    let body="",lastCh="";
    ix.seOrder.forEach(sk=>{const se=ix.se[sk],ch=ix.ch[se.ch];if(secOk&&!secOk.has(se.full))return;const qs=ix.qBySe[sk]||[];if(!qs.length)return;
      if(se.ch!==lastCh){lastCh=se.ch;body+=`<tr class="chap"><td colspan="3">${e(ch?ch.n:"")}　${e(ch?ch.nm:"")}</td></tr>`;}
      body+=`<tr class="sec"><td colspan="3">${e(se.n)}　${e(se.nm)}</td></tr>`;
      qs.forEach(qk=>{const q=ix.q[qk],cs=ix.cByQ[qk]||[];
        if(cs.length===1&&!["gridentry","multientry"].includes(cs[0].type)){const c=cs[0],ch2=isChg(c.k);if(ch2)nChg++;body+=`<tr class="q"><td class="n">${e(q.n)}</td><td>${e(q.t)}</td><td class="a ${ch2?"chg":""}">${e(this.fmtVal(c,this.cur(c.k)))}</td></tr>`;return;}
        body+=`<tr class="q"><td class="n">${e(q.n)}</td><td colspan="2">${e(q.t)}</td></tr>`;
        cs.forEach(c=>{const ch2=isChg(c.k);if(ch2)nChg++;
          if(c.type==="gridentry"||c.type==="multientry"){const g=grid(c);body+=`<tr class="sub"><td></td><td colspan="2">${c.label?`<div>${e(c.label)}</div>`:""}${g||'<span class="emp">（空白）</span>'}</td></tr>`;return;}
          body+=`<tr class="sub"><td class="n2">${cs.length>1?e(c.n):""}</td><td>${e(c.label||"")}</td><td class="a ${ch2?"chg":""}">${e(this.fmtVal(c,this.cur(c.k)))}</td></tr>`;});});});
    const today=new Date();const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>${e(this.ship||P.imo)}-${e(P.imo)}-HVPQ</title><style>
      @page{size:A4;margin:14mm 12mm 14mm}
      body{font:9.5pt/1.35 Calibri,"Segoe UI",Arial,"Microsoft JhengHei",sans-serif;color:#1d2a33;margin:0}
      .cover{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;page-break-after:always;color:#1f4e8c}
      .cover h1{font-size:22pt;margin:0 0 6px}.cover h2{font-size:16pt;margin:0 0 30px;font-weight:600}.cover .v{color:#1d2a33;font-size:11pt;line-height:1.8}
      .cover .warn{margin-top:40px;color:#8a4b12;border:1px solid #e0a54f;background:#fff6e8;border-radius:6px;padding:8px 14px;font-size:9.5pt;max-width:130mm}
      table.doc{width:100%;border-collapse:collapse}
      table.doc thead td{border-bottom:1px solid #1f4e8c;color:#1f4e8c;font-size:8.5pt;padding:0 0 3px}
      table.doc thead .r{text-align:right}
      tr.chap td{font-size:15pt;font-weight:700;color:#1f4e8c;padding:14px 0 4px}
      tr.sec td{font-size:11.5pt;color:#2f6aa8;padding:8px 0 3px;border-bottom:1px solid #c9d8ea}
      tr.q td,tr.sub td{padding:3px 4px;vertical-align:top;border-bottom:1px solid #eef1f4}
      td.n{width:17mm;white-space:nowrap;color:#1d2a33}td.n2{text-align:right;color:#5b6a75;padding-right:8px!important}
      tr.sub td:nth-child(2){padding-left:6mm}
      td.a{width:68mm;word-break:break-word}
      .chg{background:#fff3c4}
      .emp{color:#8195a0}
      table.g{border-collapse:collapse;margin:2px 0 4px;font-size:8pt;width:100%}table.g th,table.g td{border:1px solid #c9d5e0;padding:2px 4px;text-align:left;vertical-align:top}table.g thead th{background:#eef3f8}
      tr{page-break-inside:avoid}
      .leg{font-size:8.5pt;color:#5b6a75;margin:4px 0 0}
    </style></head><body>
      <div class="cover"><h1>Harmonised Vessel Particulars Questionnaire v6</h1><h2>HVPQ</h2>
        <div class="v"><b>${e(P.name||"")}</b><br>IMO Number ${e(P.imo)}<br>${e(P.variant||"")}<br><br>${today.getDate()} ${MON[today.getMonth()]} ${today.getFullYear()}</div>
        <div class="warn">本檔由公司 HVPQ 線上編輯器依 .ocimf 內容產生，供公司及船上參考核對，<b>不是 OCIMF 正式報告</b>。<br>原檔：${e(this.fileName||"")}（匯出 ${e((P.exported||"").replace("T"," "))}）${nChg?`<br>黃底＝這次在線上編輯器修改、尚未上傳 OCIMF 的欄位（${nChg} 個）`:""}</div></div>
      <table class="doc"><thead><tr><td colspan="2">Vessel Particulars Questionnaire for ${e(P.name||"")}</td><td class="r">IMO: ${e(P.imo)}</td></tr></thead><tbody>${body}</tbody></table>
    </body></html>`;
    let fr=document.getElementById("edPrintFrame");if(fr)fr.remove();fr=document.createElement("iframe");fr.id="edPrintFrame";fr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";document.body.appendChild(fr);
    const w=fr.contentWindow;w.document.open();w.document.write(html);w.document.close();
    setTimeout(()=>{try{w.focus();w.print();}catch(err){toast("⚠ 無法開啟列印："+err.message,true);}},300);
    toast("✓ 已開啟列印視窗，請選「另存為 PDF」"+(nChg?`（黃底＝這次修改的 ${nChg} 個欄位）`:""));},
  init(){this.paintPick();this.paint();}
};
