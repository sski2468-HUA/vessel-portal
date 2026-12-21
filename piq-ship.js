/* ════════ 船上 HVPQ／PIQ 工具：PIQ 這一邊（2026-12-18）════════
   接在 hvpq-ship.html 檔尾（用它的 SHIP、PV、S、api、getKey、setKey、esc、toast、busy、modal、needWho、fmtT、paint、Full）
   規則共用 piq-core.js（跟主系統同一份）
   ・上方「⚓ HVPQ／🧾 PIQ」切換，功能列只出現那一組（📢 公司提醒、📌 督導建議兩邊共用），記住上次那一邊
   ・🧾 PIQ 檢查：比照 HVPQ 檢查（這一版要跟誰比、卡片、左邊章節、上一版｜本船這一版｜同型船）
   ・📚 船隊被開過：被開 ≥2 次的 PIQ 題，本輪／他輪，不顯示日期；旁邊直接列本輪目前填寫
   ・✏️ PIQ 線上編輯：PIQ 沒有 .ocimf，改的是「哪一格改成什麼」；第一欄 Yes／No 的題目選 Yes 才出現子欄位
       草稿：這台電腦 localStorage piq_ed_<船>＋雲端 app_db piq_draft_<船>；送出公司：app_db piq_sub_<船> {list:[{id,at,by,base,ch,ev,note,st}]}
   ・🗂 送出紀錄／下載 PIQ：船上送出 → 海技確認 → OCIMF 網站已改 → 新 PDF 核對完成；公司上傳的 PDF 可以下載存檔 */
(function(){
const C=window.PiqCore;if(!C||typeof SHIP==="undefined")return;
const e=esc,{pd,fd,ZH,CHN,CHE}=C;
const PT={pchk:1,pcit:1,ped:1,pmine:1};const isP=t=>!!PT[t];
const HONLY={chk:1,list:1,mx:1,date:1,note:1,ed:1,mine:1};
const ST={new:["已送出，等海技確認","o"],ok:["海技已確認，正在 OCIMF 網站修改","b"],done:["OCIMF 網站已改好，等公司上傳新 PDF 核對","b"],vf:["新 PDF 核對完成","g"],ret:["公司退回，請修改後重送","x"]};
const STEPS=[["new","船上送出"],["ok","海技確認"],["done","OCIMF 網站已改"],["vf","新 PDF 核對完成"]];
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(err){return null;}};

const PS={loaded:false,loading:null,docs:{},ix:{ships:{}},ev:{},cited:null,hits:{},subs:[],ED:{},EVK:{},dAt:0,dirty:false,
  col:"all",f:"left",only:true,q:"",ch:"",opk:null,eq:"",ef:"all",ech:"",pm:null,stay:new Set(),OK:{},
  async load(force){if(this.loaded&&!force)return;if(this.loading)return this.loading;
    this.loading=(async()=>{const G=(S.G&&S.G.ships)||[SHIP],ok=p=>p.catch(err=>{console.warn("piq",err);return null;});
      const [docs,ix,ev,cit,dr,sub,tpl]=await Promise.all([ok(api(`app_db?select=k,payload&k=in.(${G.map(s=>"piq_doc_"+s).join(",")})`)),ok(getKey("piq_index")),ok(getKey("piq_ev_"+SHIP)),ok(getKey("piq_cited")),ok(getKey("piq_draft_"+SHIP)),ok(getKey("piq_sub_"+SHIP)),ok(getKey("piq_tpl")),ok(getKey("piq_ok_"+SHIP))]).then(a=>{this.OK=(a[7]&&a[7].k)?a[7]:{k:{}};return a;});this.tpl=(tpl&&tpl.q)||{};
      this.docs={};(docs||[]).forEach(r=>{if(r.payload&&Array.isArray(r.payload.blocks))this.docs[r.k.replace("piq_doc_","")]=r.payload;});
      this.ix=ix&&ix.ships?ix:{ships:{}};this.ev=ev||{};this.cited=cit;this.subs=(sub&&sub.list)||[];
      /* 被開過：題號 → [{own,ty,x}]（不顯示日期、他輪不顯示船名） */
      this.hits={};if(cit&&cit.q&&cit.defs)Object.entries(cit.q).forEach(([k,I])=>{this.hits[k]=I.map(i=>cit.defs[i]).filter(Boolean).map(d=>({own:d.s===SHIP,ty:d.ty||"",x:d.x||""}));});
      /* 草稿：這台電腦的比較新就用這台的 */
      const loc=LS("piq_ed_"+SHIP);const cl=dr&&dr.ed?dr:null;const use=(loc&&(!cl||(loc.at||0)>=(cl.at||0)))?loc:cl;
      this.ED=(use&&use.ed)||{};this.EVK=(use&&use.ev)||{};this.dAt=(use&&use.at)||0;this.dBy=(use&&use.by)||"";this.dirty=!!(loc&&use===loc&&(!cl||(loc.at||0)>(cl.at||0)));
      this.loaded=true;this.loading=null;})();
    return this.loading;},
  doc(){return this.docs[SHIP];},
  sis(){return ((S.G&&S.G.ships)||[]).filter(s=>s!==SHIP&&this.docs[s]);},
  insp(){try{const v=localStorage.getItem("piq_insp_"+SHIP);if(v){const d=new Date(v);if(!isNaN(d))return d;}}catch(err){}return C.today();},
  rows(){const d=this.doc();if(!d)return [];
    return C.rows({doc:d,sis:this.sis().map(s=>({s,doc:this.docs[s]})),insp:this.insp(),ev:this.ev,hits:this.hits,
      hvA:hk=>{const hd=S.docs&&S.docs[SHIP];if(!hd||!hd.map)return null;const b=hd.map[hk];return b?(b.n>0?b.n+" 列":b.a||""):"";}});},
  fleetL(k){const L=Object.keys(this.docs).filter(s=>s!==SHIP).map(s=>{const b=C.mapOf(this.docs[s])[k];return b?b[3]:null;}).filter(Boolean);if(this.tpl&&this.tpl[k])L.push(this.tpl[k]);return L;},
  edCount(){return Object.keys(this.ED).reduce((n,k)=>n+this.diffK(k).length,0);},
  diffK(k){const b=C.mapOf(this.doc())[k];if(!b||!this.ED[k])return [];return C.diff(b[3],this.fleetL(k),this.ED[k]);},
  pend(){return this.subs.filter(x=>x.st==="new"||x.st==="ok"||x.st==="done");},
  /* 要處理的題數（切換鈕、分頁上的紅色數字） */
  todo(){const L=this.rows();return L.filter(r=>!(r.need&&this.isOk(r))&&r.tags.some(t=>t[0]==="due"||t[0]==="soon")||(r.ev&&r.ev.st!=="ok"&&!this.EVK[r.k])||r.sisDiff).length+this.subs.filter(x=>x.st==="ret").length;},
  F:{left:{t:"還沒確認",d:"全部要看的題目，確認一題少一題",c:"#0f7a8a",f:r=>r.need&&!PiqShip.isOk(r),tot:1},
     okd:{t:"已確認／已修改",d:"確認沒問題、改過或已送出的題目",c:"#2e7d4f",f:r=>r.need&&PiqShip.isOk(r)},
     sis:{t:"跟同型船不一樣",d:"公司規定類，確認本船對不對",c:"#d97a2b",f:r=>!!r.sisDiff},
     chg:{t:"這一版改了",d:"公司上傳新 PDF 時變了，確認改對",c:"#b8860b",f:r=>!!r.chg},
     due:{t:"期限到／快到",d:"以預計受檢日算",c:"#c0392b",f:r=>r.tags.some(t=>t[0]==="due"||t[0]==="soon")},
     ev:{t:"要附報告",d:"申報 Yes 要拿得出報告",c:"#6a3d9a",f:r=>!!r.ev&&r.ev.st!=="ok"},
     ck:{t:"以前被開過",d:"本輪／他輪被 SIRE 開過",c:"#7a3a8a",f:r=>!!r.ck}},
  tagH(r){return r.tags.map(([c,x])=>{const cls={due:"dr",soon:"do",ev:"ev",sis:"cf",chg:"ch",ck:"ck"}[c]||"";let t=x;if(c==="ev"&&this.EVK[r.k])t="已勾報告在船上（送出後公司確認）";return `<span class="o1-tg ${cls}">${e(t)}</span>`;}).join("")+(r.hv?`<span class="o1-tg hv" title="PIQ × HVPQ 同類題（初稿）">HVPQ ${e(r.hv.k)}：${e(String(r.hv.a).slice(0,40))}</span>`:"");},
  /* ── 🧾 PIQ 檢查 ── */
  paintChk(B){const d=this.doc();if(!d){B.innerHTML=`<div class="empty">公司還沒有上傳本船的 PIQ。<br>公司把 OCIMF 網站下載的 PIQ PDF 上傳後，這裡就會出現檢查清單。</div>`;return;}
    const L=this.rows(),sis=this.sis(),hp=!!d.prev,sp=hp&&this.col!=="sis",ss=sis.length&&this.col!=="ver",F=this.F[this.f]||this.F.left,q=this.q.toLowerCase(),N=L.filter(r=>r.need);
    const show=L.filter(r=>(this.only?(F.f(r)||(this.f==="left"&&r.need&&this.stay.has(r.k))):true)&&(!q||(r.k+" "+r.q+" "+r.zh+" "+(r.b[3]||[]).join(" ")).toLowerCase().includes(q)));
    const chs=[...new Set(L.map(r=>r.ch))].map(n=>({n,left:show.filter(r=>r.ch===n).length,bad:show.filter(r=>r.ch===n&&r.tags.some(t=>t[0]==="due")).length}));
    const nc=3+(sp?1:0)+(ss?sis.length:0),ix=(this.ix.ships||{})[SHIP]||{};
    let h="",last="";show.forEach(r=>{if(r.ch!==last){last=r.ch;h+=`<tr class="o1-chap" id="pqch_${e(r.ch)}"><td colspan="${nc}">${e(CHN[r.ch]||r.ch)} <small>${e(CHE[r.ch]||"")}</small></td></tr>`;}
      const op=this.opk===r.k,ed=this.diffK(r.k).length,okr=r.need&&this.isOk(r),kp=this.keepOf(r.k);
      h+=`<tr class="o1-row ${op?"open":""} ${okr?"okd":""} ${okr&&this.stay.has(r.k)?"stay":""}" data-k="${e(r.k)}"><td class="qn">${e(r.k)}</td><td class="o1-q"><div><b>${e(r.zh)}</b></div><div class="pq-en">${e(r.q)}</div><div class="o1-tgs">${this.tagH(r)}${ed?`<span class="o1-tg ok">✏️ 你改了 ${ed} 格（還沒送出）</span>`:""}</div></td>
        ${sp?`<td class="o1-v pv ${r.chg?"chg":""}" data-l="上一版">${r.chg?(r.chg==="（上一版沒有這題）"?'<span class="hint">（上一版沒有這題）</span>':`<s>${C.ansHtml(String(r.chg).split(" ## "))}</s>`):'<span class="hint">（沒變）</span>'}</td>`:""}
        <td class="o1-v me ${r.chg?"chg":""} ${r.sisDiff?"df":""}" data-l="本船這一版">${C.ansHtml(r.b[3])}${kp?`<span class="o1-st g">✔ 已確認沒問題${kp.why?`<small>${e(String(kp.why).slice(0,80))}</small>`:""}</span>`:ed?`<span class="o1-st o">✏️ 改了 ${ed} 格<small>還沒送出</small></span>`:this.sentK(r.k)?`<span class="o1-st s">📤 已送出<small>等公司處理</small></span>`:""}</td>
        ${ss?r.sv.map(y=>{const df=y.b&&C.NZ(C.vals(y.b[3]).filter(v=>!C.DRE.test(v)).join("|"))!==C.NZ(C.vals(r.b[3]).filter(v=>!C.DRE.test(v)).join("|"));return `<td class="o1-v ss ${df?"df":""}" data-l="同型船 ${e(y.s)}">${y.b?C.ansHtml(y.b[3]):'<span class="hint">（沒有這題）</span>'}</td>`;}).join(""):""}</tr>`;
      if(op)h+=`<tr class="o1-det"><td colspan="${nc}">${this.det(r)}</td></tr>`;});
    const vb=(k,ic,t,d,dis)=>`<button type="button" class="${this.col===k?"on":""}" ${dis?"disabled":""} onclick="PiqShip.col='${k}';PiqShip.paint()"><span class="mini">${ic}</span><b>${t}</b><small>${d}</small></button>`;
    const nE=this.edCount(),act=this.pend()[0],ret=this.subs.find(x=>x.st==="ret");
    const bar=ret&&!nE?`<div class="o1-bar" style="background:#fdf0ef;border-color:#f1b0a8"><span>↩ 公司退回了 ${e(fmtT(ret.at))} 送出的 PIQ 修改：<b>${e((ret.ret&&ret.ret.why)||"")}</b></span><span class="sp"></span><button class="btn o" type="button" onclick="PiqShip.redo('${e(ret.id)}')">✏️ 帶回編輯器修改</button></div>`
      :nE?`<div class="o1-bar"><span>📌 你改了 <b>${nE}</b> 格，還沒送出公司</span><span class="sp"></span><button class="btn" type="button" onclick="PiqShip.go('ped')">✏️ 繼續編輯</button><button class="btn o" type="button" onclick="PiqShip.submit()">📤 送出公司</button></div>`
      :act?`<div class="o1-bar ok"><span>✅ 已送出 ${e(fmtT(act.at))} 的修改，${e(ST[act.st][0])}</span><span class="sp"></span><button class="btn" type="button" onclick="PiqShip.go('pmine')">🗂 看進度</button></div>`:"";
    B.innerHTML=`<div class="o1-basis">📌 比對依據：公司上傳 OCIMF 網站下載的正式版 PIQ PDF　本船 <b>這一版 ${e(fd(pd(d.date))||d.date)}</b>${hp?`　vs　上一版 ${e(fd(pd(d.prev.date))||d.prev.date)}`:"　（還沒有上一版）"}　｜同型船 ${sis.map(s=>`${e(s)}（${e(fd(pd(this.docs[s].date))||this.docs[s].date)}）`).join("、")||"—"}
        ${ix.file&&ix.file.url?`　<button class="btn sm" type="button" onclick="PiqShip.dl()">📥 下載 PDF</button>`:""}　<label class="pq-ins">預計受檢日 <input type="date" value="${C.iso(this.insp())}" onchange="PiqShip.setInsp(this.value)"></label></div>
      ${bar}
      <div class="o1-ctl"><span class="o1-lab">本船這一版要跟誰比？</span><span class="o1-vw">${vb("all",'<i class="g"></i><i class="o"></i><i class="b"></i><i class="b"></i>',"都比","上一版＋同型船",!hp)}${vb("ver",'<i class="g"></i><i class="o"></i>',"跟上一版比","這一版改了什麼",!hp)}${vb("sis",'<i class="o"></i><i class="b"></i><i class="b"></i>',"跟同型船比","跟姊妹船哪裡不一樣")}</span>
        <input class="in" id="pqSrc" type="search" placeholder="🔍 搜尋題號／題目／答案" value="${e(this.q)}"><label class="hint"><input type="checkbox" ${this.only?"checked":""} onchange="PiqShip.only=this.checked;PiqShip.paint()"> 只列需要看的題目</label></div>
      <div class="o1-sum pq6">${Object.entries(this.F).map(([k,x])=>`<button type="button" style="--c:${x.c}" class="${this.f===k?"on":""}" onclick="PiqShip.f='${k}';PiqShip.opk=null;PiqShip.pm=null;PiqShip.paint()"><b>${L.filter(x.f).length}${x.tot?`<small> / ${N.length} 題</small>`:""}</b><span class="ft">${x.t}</span><span class="fd">${x.d}</span></button>`).join("")}</div>
      <div class="o1-lay"><aside class="o1-toc pq-toc"><div class="th">章節<span>題數</span></div>${chs.map(c=>`<button type="button" onclick="PiqShip.goCh('${e(c.n)}')"><span>${e(CHN[c.n]||c.n)}<small style="display:block;opacity:.75">${e(CHE[c.n]||"")}</small></span>${c.bad?`<i class="b r">${c.bad}</i>`:""}${c.left?`<i class="b">${c.left}</i>`:'<i class="b g">✓</i>'}</button>`).join("")}</aside>
        <div style="min-width:0"><select class="in o1-tocsel" onchange="PiqShip.goCh(this.value)">${chs.map(c=>`<option value="${e(c.n)}">${e(CHN[c.n]||c.n)}（${c.left}）</option>`).join("")}</select>
          <div class="card" style="padding:0;overflow:hidden"><div class="o1-scr"><table class="o1-t pq-t"><thead><tr><th>題號</th><th>題目</th>${sp?`<th class="pv">本船 上一版<br><small>${e(fd(pd(d.prev.date))||d.prev.date)}</small></th>`:""}<th class="me">本船 這一版<br><small>${e(fd(pd(d.date))||d.date)} 正式版</small></th>${ss?sis.map(s=>`<th class="ss">同型船 ${e(s)}<br><small>${e(fd(pd(this.docs[s].date))||this.docs[s].date)}</small></th>`).join(""):""}</tr></thead>
          <tbody>${h||`<tr><td colspan="${nc}" class="empty">沒有符合的題目 ✓</td></tr>`}</tbody></table></div></div></div></div>`;
    B.querySelectorAll("tr.o1-row").forEach(tr=>tr.onclick=ev=>{if(ev.target.closest("a,button,input,select,textarea"))return;this.opk=this.opk===tr.dataset.k?null:tr.dataset.k;this.pm=null;const sc=B.querySelector(".o1-scr"),t=sc?sc.scrollTop:0;this.paint();const s2=document.querySelector("#body .o1-scr");if(s2)s2.scrollTop=t;});
    {const inl=B.querySelector(".pq-inl .pq-q");if(inl)this.bindEd(inl);}
    const si=B.querySelector("#pqSrc");if(si){si.oninput=()=>{this.q=si.value;clearTimeout(this._qt);this._qt=setTimeout(()=>{this.paint();const s=document.getElementById("pqSrc");if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}},300);};}},
  goCh(n){const el=document.getElementById("pqch_"+n),sc=document.querySelector("#body .o1-scr");if(el&&sc){sc.scrollTop=el.offsetTop-(sc.querySelector("thead")||{offsetHeight:0}).offsetHeight;if(window.innerWidth<=700)el.scrollIntoView({block:"start"});}},
  det(r){const k=r.k,kp=this.keepOf(k),ed=this.diffK(k).length,pm=this.pm||(ed?"fix":null);
    /* 2026-12-21 使用者：PIQ 也跟 HVPQ 一樣 → 在這一列直接「✔ 維持現況／✏️ 要修改」，存好開下一題；確認過的留在清單標 ✔，不跳到別的分頁 */
    let h=`<div class="o1-dx"><div class="o1-dr"><b style="color:#0f7a8a">${e(k)} ${e(r.zh)}</b>${PV?"":`<span class="o1-seg"><button type="button" class="${pm==="keep"?"on k":""}" onclick="PiqShip.pm='keep';PiqShip.paint()">✔ 維持現況</button><button type="button" class="${pm==="fix"?"on f":""}" onclick="PiqShip.pm='fix';PiqShip.paint()">✏️ 要修改</button></span>`}<span class="sp"></span><a class="lnk" style="font-size:12.5px" onclick="PiqShip.edQ('${e(k)}')">到 PIQ 線上編輯看這一題 ›</a></div>`;
    if(kp&&pm!=="fix")h+=`<div class="pq-box" style="border-color:#bfe3cb;background:#f1faf4"><b style="color:#1f7a4a">✔ 已確認沒問題</b>　${e(kp.by||"")} ${e(fmtT(kp.at))}${kp.why?`：${e(kp.why)}`:""}　<a class="lnk" onclick="PiqShip.unkeep('${e(k)}')">取消確認</a></div>`;
    else if(pm==="keep")h+=`<div class="pq-box"><b>✔ 本船這一版是對的，不用改</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><input class="in" id="pqWhy" style="flex:1;min-width:200px" placeholder="說明（可不填，例：本船設備不同、已和證書核對）"><button class="btn o" type="button" onclick="PiqShip.keep('${e(k)}')">✔ 確認，下一題 ›</button></div></div>`;
    if(pm==="fix")h+=`<div class="pq-inl">${this.qCard(r)}<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px"><button class="btn o" type="button" onclick="PiqShip.saveFix('${e(k)}')">💾 存，下一題 ›</button></div></div>`;
    if(r.ev)h+=`<div class="pq-box ev"><b>📎 申報 Yes 要拿得出：${e(r.ev.need.doc)}</b><ul>${r.ev.need.need.map(n=>`<li>${e(n)}</li>`).join("")}</ul>${r.ev.st==="ok"?'<span class="pq-ok">✓ 公司已確認報告</span>':this.EVK[r.k]?'<span class="pq-ok">✓ 你已勾「報告在船上」，送出後公司確認</span>':'<span class="pq-no">請確認報告正本在船上、內容跟 PIQ 填的一樣（在 ✏️ PIQ 線上編輯 這一題勾選）</span>'}</div>`;
    if(r.due)h+=`<div class="pq-box"><b>📅 期限</b>：最近一次 ${e(fd(r.due.d0))}，${r.due.m} 個月 → <b>${e(fd(r.due.due))}</b> 到期（${e(r.due.why)}）；預計受檢日 ${e(fd(this.insp()))}</div>`;
    if(r.ck){const o=r.ck.filter(x=>x.own).length;h+=`<div class="pq-box ck"><b>⚠ 船隊在 SIRE 被開過 ${r.ck.length} 次</b>（本輪 ${o}・他輪 ${r.ck.length-o}）${r.ck.map(x=>`<div class="pq-ck"><span class="o1-tg ${x.own?"dr":"ck"}">${x.own?"本輪":"他輪"}</span> ${e(x.ty)}<div>${e(x.x)}</div></div>`).join("")}</div>`;}
    if(r.hv)h+=`<div class="pq-box"><b>🔗 PIQ × HVPQ 同類題</b>：HVPQ ${e(r.hv.k)} ${e(r.hv.t)} 目前填 <b>${e(r.hv.a)}</b>，兩份要對得起來（對照表是公司初稿）</div>`;
    return h+`</div>`;},
  /* 確認紀錄：app_db piq_ok_<船> = {date:PDF 日期, k:{題號:{by,at,why}}}；公司換新 PDF（日期不同）就重新確認 */
  keepOf(k){const d=this.doc();const o=this.OK||{};return d&&o.date===d.date&&o.k?o.k[k]||null:null;},
  sentK(k){return this.pend().some(s=>(s.ch||[]).some(c=>c.k===k));},
  isOk(r){return !!(this.keepOf(r.k)||this.diffK(r.k).length||this.sentK(r.k));},
  async okSet(k,rec){if(PV){toast("預覽模式不會寫入");return false;}const d=this.doc();
    let cur=null;try{cur=await getKey("piq_ok_"+SHIP);}catch(err){toast("⚠ 連不上系統："+err.message,true);return false;}
    if(!cur||cur.date!==d.date)cur={date:d.date,k:{}};cur.k=cur.k||{};if(rec)cur.k[k]=rec;else delete cur.k[k];cur.at=Date.now();
    try{await setKey("piq_ok_"+SHIP,cur,rec?rec.by:whoStr());this.OK=cur;return true;}catch(err){toast("⚠ 沒有存進雲端："+err.message,true);return false;}},
  async keep(k){const by=await needWho();if(!by)return;const why=((document.getElementById("pqWhy")||{}).value||"").trim();
    if(await this.okSet(k,{by,at:Date.now(),why})){this.stay.add(k);toast(`✔ 已確認 ${k}，清單上會留著標 ✔`);this.next(k);}},
  async unkeep(k){if(await this.okSet(k,null)){this.stay.delete(k);this.paint();}},
  async saveFix(k){if(PV)return;if(!this.diffK(k).length){toast("這一題還沒改；沒問題請按「✔ 維持現況」",true);return;}
    await this.saveDraft(true);this.stay.add(k);toast(`✓ ${k} 已存到草稿（共 ${this.edCount()} 格），清單上會留著標 ✏️；全部看完記得送出公司`);this.next(k);},
  /* 下一題：同一個清單裡，這一題下面第一個還沒確認的（上一題留在原位，所以就在正下方） */
  next(k){const L=this.rows(),F=this.F[this.f]||this.F.left;const i=L.findIndex(r=>r.k===k);const nx=(L.slice(i+1).find(r=>r.need&&!this.isOk(r)&&F.f(r))||{}).k||null;
    this.opk=nx;this.pm=null;const sc=document.querySelector("#body .o1-scr"),t=sc?sc.scrollTop:0;this.paint();const s2=document.querySelector("#body .o1-scr");if(s2)s2.scrollTop=t;
    if(nx){const el=document.querySelector(`#body tr.o1-row[data-k="${nx}"]`);if(el)el.scrollIntoView({block:"nearest",behavior:"smooth"});}else toast("✓ 這個清單的題目都確認完了");},
  setInsp(v){try{if(v)localStorage.setItem("piq_insp_"+SHIP,v);else localStorage.removeItem("piq_insp_"+SHIP);}catch(err){}this.paint();},
  /* ── 📚 船隊被開過 ── */
  paintCit(B){const d=this.doc(),m=C.mapOf(d);const L=Object.entries(this.hits).filter(([k,H])=>H.length>=2).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],undefined,{numeric:true}));
    B.innerHTML=`<div class="o1-basis">📚 船隊在 SIRE 檢查被開過的 PIQ 題目（同一題被開 <b>2 次以上</b>的列在這裡；只開過 1 次的在「🧾 PIQ 檢查 → 以前被開過」）。分本輪／他輪，不顯示日期與他輪船名。右邊是本輪目前填寫，對照看看有沒有同樣的問題。</div>
      ${L.length?`<div class="card" style="padding:0;overflow:hidden"><div class="o1-scr"><table class="o1-t pq-t"><thead><tr><th>題號</th><th>題目</th><th>被開</th><th>被開的內容</th><th class="me">本輪目前填寫</th><th></th></tr></thead><tbody>${L.map(([k,H])=>{const o=H.filter(x=>x.own).length,b=m[k];
        return `<tr><td class="qn">${e(k)}</td><td class="o1-q"><b>${e(ZH[k]||"")}</b><div class="pq-en">${e(b?b[2]:"")}</div></td><td data-l="被開" style="white-space:nowrap"><b>${H.length} 次</b><div class="hint">本輪 ${o}・他輪 ${H.length-o}</div></td>
          <td data-l="被開的內容" class="pq-cx">${H.slice(0,3).map(x=>`<div class="pq-ck"><span class="o1-tg ${x.own?"dr":"ck"}">${x.own?"本輪":"他輪"}</span> ${e(String(x.x).slice(0,220))}</div>`).join("")}${H.length>3?`<div class="hint">…還有 ${H.length-3} 筆</div>`:""}</td>
          <td class="o1-v me" data-l="本輪目前填寫">${b?C.ansHtml(b[3]):'<span class="hint">（本輪 PIQ 沒有這題）</span>'}</td><td>${b?`<button class="btn o sm" type="button" onclick="PiqShip.edQ('${e(k)}')">✏️ 去改</button>`:""}</td></tr>`;}).join("")}</tbody></table></div></div>`
      :`<div class="empty">目前沒有被開 2 次以上的 PIQ 題目。</div>`}`;},
  /* ── ✏️ PIQ 線上編輯 ── */
  edQ(k){this.eq=k;this.ef="all";this.ech=C.chOf(k);this.go("ped");setTimeout(()=>{const el=document.getElementById("pqe_"+k.replace(/[^\w]/g,"_"));if(el){el.scrollIntoView({block:"start"});el.classList.add("hit");}},60);},
  edRows(){const d=this.doc();if(!d)return [];const R=this.rows(),q=this.eq.toLowerCase();
    return R.filter(r=>{if(q&&!(r.k+" "+r.zh+" "+r.q+" "+(r.b[3]||[]).join(" ")).toLowerCase().includes(q))return false;if(this.ef==="need")return r.need;if(this.ef==="mine")return this.diffK(r.k).length>0||this.EVK[r.k];return true;});},
  paintEd(B){const d=this.doc();if(!d){B.innerHTML=`<div class="empty">公司還沒有上傳本船的 PIQ，還不能線上編輯。</div>`;return;}
    const R=this.edRows(),chs=[...new Set(R.map(r=>r.ch))];if(!chs.includes(this.ech))this.ech=chs[0]||"";
    const show=this.eq?R:R.filter(r=>r.ch===this.ech);
    B.innerHTML=`<div class="o1-basis">✏️ 照公司上傳的正式版 PIQ（${e(fd(pd(d.date))||d.date)}）修改。PIQ 沒有檔案可以匯入 OCIMF，送出後海技會照你改的格子到 OCIMF 網站逐格修改，改好上傳新的 PDF，系統自動核對有沒有都改到。</div>
      ${this.edBar()}
      <div class="o1-ctl"><input class="in" id="pqeSrc" type="search" placeholder="🔍 搜尋題號／題目" value="${e(this.eq)}"><span class="pq-chips">${[["all","全部題目"],["need","要看的題目"],["mine","我改過的"]].map(([k,t])=>`<button type="button" class="${this.ef===k?"on":""}" onclick="PiqShip.ef='${k}';PiqShip.paint()">${t}</button>`).join("")}</span></div>
      <div class="o1-lay"><aside class="o1-toc pq-toc">${this.eq?`<div class="th">搜尋結果 ${R.length} 題</div>`:`<div class="th">章節<span>題數</span></div>${chs.map(c=>{const n=R.filter(r=>r.ch===c),m=n.filter(r=>this.diffK(r.k).length).length;return `<button type="button" class="${this.ech===c?"on":""}" onclick="PiqShip.ech='${e(c)}';PiqShip.paint();window.scrollTo(0,0)"><span>${e(CHN[c]||c)}<small style="display:block;opacity:.75">${e(CHE[c]||"")}</small></span>${m?`<i class="b" style="background:#2e7d4f">✏️${m}</i>`:""}<i class="b g" style="color:#cfe3f1">${n.length}</i></button>`;}).join("")}`}</aside>
        <div style="min-width:0">${this.eq?"":`<select class="in o1-tocsel" onchange="PiqShip.ech=this.value;PiqShip.paint()">${chs.map(c=>`<option value="${e(c)}" ${this.ech===c?"selected":""}>${e(CHN[c]||c)}</option>`).join("")}</select>`}
          ${show.map(r=>this.qCard(r)).join("")||'<div class="empty">沒有符合的題目</div>'}</div></div>`;
    const si=B.querySelector("#pqeSrc");if(si)si.oninput=()=>{this.eq=si.value;clearTimeout(this._qt);this._qt=setTimeout(()=>{this.paint();const s=document.getElementById("pqeSrc");if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}},300);};
    this.bindEd(B);},
  qCard(r){const k=r.k,M=C.model(r.b[3],this.fleetL(k),k),ed=this.ED[k]||{},v=it=>ed[it.key]!=null?ed[it.key]:it.val;
    const g=M.gate?v(M.items[0]):"",g0=M.gate?M.items[0].val:"",off=M.gate&&/^no$/i.test(g),df=this.diffK(k),id="pqe_"+k.replace(/[^\w]/g,"_");
    const inp=(key,val,orig,kind,opts,isNew)=>{const ch=val!==orig,cl=`pq-in ${ch?"chg":""}`,da=`data-k="${e(k)}" data-key="${e(key)}"`;
      if(kind==="yn")return `<select class="${cl}" ${da}><option value="" ${!val?"selected":""}>—</option>${["Yes","No"].map(o=>`<option ${NZ(val)===NZ(o)?"selected":""}>${o}</option>`).join("")}</select>`;
      /* OCIMF 官方選項：單選下拉；最後一項「其他（自己輸入）」 */
      if(kind==="sel"){const has=!val||opts.some(o=>NZ(o)===NZ(val));return `<select class="${cl}" ${da}><option value="" ${!val?"selected":""}>—</option>${opts.map(o=>`<option ${NZ(val)===NZ(o)?"selected":""}>${e(o)}</option>`).join("")}${has?"":`<option selected>${e(val)}</option>`}<option value="__other">✎ 其他（自己輸入）</option></select>`;}
      /* 可複選：勾選，存成「A, B, C」（跟 OCIMF PDF 一樣） */
      if(kind==="multi"){const cur=String(val||"").split(/,\s+/).map(s=>s.trim()).filter(Boolean),all=opts.concat(cur.filter(c=>!opts.some(o=>NZ(o)===NZ(c))));return `<span class="pq-ms"><input type="hidden" class="${cl}" ${da} value="${e(val)}">${all.map(o=>`<label class="${cur.some(c=>NZ(c)===NZ(o))?"on":""}"><input type="checkbox" class="pq-mc" value="${e(o)}" ${cur.some(c=>NZ(c)===NZ(o))?"checked":""}> ${e(o)}</label>`).join("")}</span>`;}
      if(kind==="date"){const dt=pd(val);return `<input type="date" class="${cl}" ${da} data-date="1" value="${dt?C.iso(dt):""}">${val&&!dt?`<small class="hint">${e(val)}</small>`:""}`;}
      const dl=opts&&opts.length?`list="pqdl_${e(id+key.replace(/[^\w]/g,"_"))}"`:"";return `<input class="${cl}" ${da} value="${e(val)}" ${dl}>${dl?`<datalist id="pqdl_${e(id+key.replace(/[^\w]/g,"_"))}">${opts.map(o=>`<option value="${e(o)}">`).join("")}</datalist>`:""}`;};
    const body=M.items.map((it,i)=>{const hide=off&&i>0,gone=hide&&/^yes$/i.test(g0)&&!it.isNew;if(hide&&!gone)return "";
      const lab=`${e(it.t==="f"?it.label:"")}${it.isNew?' <span class="o1-tg ch">本船原本沒有這欄</span>':""}`;
      if(gone)return `<div class="pq-fl gone"><span>${it.t==="f"?e(it.label):"（表格）"}</span><s>${it.t==="f"?e(it.val):"…"}</s><small class="hint">選 No 後 OCIMF 會自動收起這欄</small></div>`;
      if(it.t==="f")return `<div class="pq-fl"><span>${lab}</span>${inp(it.key,v(it),it.val,it.kind,it.opts,it.isNew)}</div>`;
      return `<div class="pq-tbw"><table class="pq-et"><thead><tr><th></th>${it.hdr.map(h=>`<th>${e(h)}</th>`).join("")}</tr></thead><tbody>${it.rows.map(rw=>`<tr><th>${e(rw.label)}</th>${rw.cells.map((c,j)=>{const key=it.key+"#"+rw.label+"#"+(j+1),val=ed[key]!=null?ed[key]:c;const cc=it.colCh&&it.colCh[j];return `<td>${inp(key,val,c,it.dateCol[j]?"date":cc?(cc.multi?"multi":"sel"):"txt",cc?cc.o:null)}</td>`;}).join("")}</tr>`).join("")}</tbody></table></div>`;}).join("");
    const evq=C.EV[k]&&/^yes$/i.test(g||C.first(r.b[3]));
    return `<div class="card pq-q ${df.length?"edited":""}" id="${id}"><div class="o1-dr"><b class="qn">${e(k)}</b><b>${e(r.zh)}</b><span class="sp"></span>${df.length?`<span class="o1-tg ok">改了 ${df.length} 格</span><button class="btn sm" type="button" onclick="PiqShip.undo('${e(k)}')">↺ 還原這題</button>`:""}</div>
      <div class="pq-en">${e(r.q)}</div><div class="o1-tgs">${this.tagH(r)}</div>
      <div class="pq-fs">${body}</div>
      ${evq?`<label class="pq-evk"><input type="checkbox" data-ev="${e(k)}" ${this.EVK[k]?"checked":""}> 📎 <b>${e(C.EV[k].doc)}</b> 正本在船上，內容跟 PIQ 填的一樣<small class="hint">（檢查官會看：${C.EV[k].need.map(e).join("；")}）</small></label>`:""}
      ${df.length?`<div class="pq-dfl">${df.map(x=>`<div>✏️ ${e(x.lb)}：<s>${e(x.o||"（空白）")}</s> → <b>${e(x.n||"（清空）")}</b></div>`).join("")}</div>`:""}</div>`;},
  bindEd(B){/* 勾選 → 合成「A, B」放進隱藏欄位，再走一般存檔 */
    B.querySelectorAll(".pq-ms").forEach(w=>{const hid=w.querySelector(".pq-in");w.querySelectorAll(".pq-mc").forEach(cb=>cb.addEventListener("change",()=>{hid.value=[...w.querySelectorAll(".pq-mc:checked")].map(x=>x.value).join(", ");hid.dispatchEvent(new Event("change"));}));});
    /* 下拉選「其他（自己輸入）」→ 換成文字框 */
    B.querySelectorAll("select.pq-in").forEach(el=>el.addEventListener("change",ev=>{if(el.value!=="__other")return;ev.stopImmediatePropagation();const t=document.createElement("input");t.className=el.className;t.dataset.k=el.dataset.k;t.dataset.key=el.dataset.key;t.placeholder="自己輸入（照 OCIMF 網站的寫法）";el.replaceWith(t);this.bindIn(t);t.focus();},true));
    B.querySelectorAll(".pq-in").forEach(el=>this.bindIn(el));
    B.querySelectorAll("input[data-ev]").forEach(el=>el.onchange=()=>{const k=el.dataset.ev;if(el.checked)this.EVK[k]=true;else delete this.EVK[k];this.touch();});},
  bindIn(el){const h=()=>{const k=el.dataset.k,key=el.dataset.key;let v=el.value;if(el.dataset.date)v=v?C.ocDate(new Date(v+"T00:00:00")):"";
      this.ED[k]=this.ED[k]||{};const b=C.mapOf(this.doc())[k];const M=C.model(b[3],this.fleetL(k),k);const it=M.items.find(x=>key===x.key||key.startsWith(x.key+"#"));
      let orig="";if(it){if(it.t==="f")orig=it.val;else{const m=/#(.*)#(\d+)$/.exec(key);const rw=m&&it.rows.find(x=>x.label===m[1]);orig=rw?(rw.cells[+m[2]-1]||""):"";}}
      if(v===orig||(el.dataset.date&&v&&orig&&C.same(v,orig)))delete this.ED[k][key];else this.ED[k][key]=v;if(!Object.keys(this.ED[k]).length)delete this.ED[k];
      this.touch();/* Yes／No 會開關子欄位、改了幾格要更新 → 只重畫這一題 */this.reCard(k);};
      el.addEventListener("change",h);},
  reCard(k){const el=document.getElementById("pqe_"+k.replace(/[^\w]/g,"_"));const r=this.rows().find(x=>x.k===k);if(!el||!r)return;const w=document.createElement("div");w.innerHTML=this.qCard(r);const n=w.firstElementChild;el.replaceWith(n);this.bindEd(n);this.bar();},
  edBar(){const nE=this.edCount(),nv=Object.keys(this.EVK).filter(k=>this.EVK[k]).length;
    return `<div class="o1-bar ${nE||nv?"":"nt"}" id="pqEdBar"><span>${nE||nv?`📌 你改了 <b>${nE}</b> 格${nv?`、勾了 ${nv} 份報告在船上`:""}，還沒送出公司`:"還沒有修改"}${this.dAt?`<small class="hint">　草稿 ${e(fmtT(this.dAt))}${this.dirty?"（只存在這台電腦）":"（已存雲端）"}</small>`:""}</span><span class="sp"></span>
      ${nE||nv||this.dirty?`<button class="btn" type="button" onclick="PiqShip.saveDraft()">💾 存草稿</button>`:""}${nE||nv?`<button class="btn" type="button" onclick="PiqShip.discard()">↺ 全部還原</button><button class="btn o" type="button" onclick="PiqShip.submit()">📤 送出公司</button>`:""}</div>`;},
  /* 只更新上面那一列（不重畫整頁，輸入框才不會跳） */
  bar(){const b=document.getElementById("pqEdBar");if(b){const w=document.createElement("div");w.innerHTML=this.edBar();b.replaceWith(w.firstElementChild);}this.badges();},
  touch(){this.dAt=Date.now();this.dirty=true;LS("piq_ed_"+SHIP,{ed:this.ED,ev:this.EVK,at:this.dAt,by:whoStr()});clearTimeout(this._bt);this._bt=setTimeout(()=>this.bar(),50);},
  undo(k){delete this.ED[k];this.touch();this.reCard(k);},
  discard(){modal("全部還原",`<div>把這次所有修改（${this.edCount()} 格）還原成公司上傳的正式版？</div>`,async()=>{this.ED={};this.EVK={};this.touch();await this.saveDraft(true);this.paint();},"全部還原");},
  async saveDraft(quiet){if(PV){toast("預覽模式不會存");return;}const by=whoStr()||await needWho();if(!by)return;
    try{if(!quiet)busy(true,"存草稿中…");await setKey("piq_draft_"+SHIP,{ed:this.ED,ev:this.EVK,at:this.dAt||Date.now(),by},by);this.dirty=false;LS("piq_ed_"+SHIP,{ed:this.ED,ev:this.EVK,at:this.dAt,by});if(!quiet)toast("✓ 草稿已存雲端，換電腦也看得到");}
    catch(err){toast("⚠ 沒有存到雲端（已存在這台電腦）："+err.message,true);}busy(false);this.bar();},
  /* 送出公司：送出前檢查 → 寫 piq_sub_<船>（讀最新再加一筆） */
  async submit(){if(PV){toast("預覽模式不能送出");return;}const by0=await needWho();if(!by0)return;const d=this.doc();
    const ch=[];Object.keys(this.ED).forEach(k=>this.diffK(k).forEach(x=>ch.push({k,key:x.key,lb:x.lb,o:x.o,n:x.n,isNew:!!x.isNew})));
    if(!ch.length&&!Object.keys(this.EVK).length){toast("還沒有修改");return;}
    /* 送出前檢查：改成 Yes 的題目，新出現的欄位不要空白；申報 Yes 的報告題要勾報告在船上 */
    const warn=[];Object.keys(this.ED).forEach(k=>{const b=C.mapOf(d)[k];const M=C.model(b[3],this.fleetL(k)),ed=this.ED[k];if(M.gate&&/^yes$/i.test(ed[M.gate]||"")&&!/^yes$/i.test(M.items[0].val)){
        const sub=M.items.slice(1).filter(it=>it.t==="f"),empty=sub.filter(it=>!(ed[it.key]||it.val));if(sub.length&&empty.length===sub.length)warn.push(`${k} 改成 Yes，但下面的欄位都還空白（${sub.map(x=>x.label).slice(0,2).join("、")}…）`);}});
    this.rows().forEach(r=>{const yes=/^yes$/i.test(((this.ED[r.k]||{})[C.model(r.b[3],this.fleetL(r.k)).gate]||C.first(r.b[3])));if(C.EV[r.k]&&yes&&r.ev&&r.ev.st!=="ok"&&!this.EVK[r.k])warn.push(`${r.k} 申報 Yes，請確認 ${C.EV[r.k].doc} 在船上（到這一題勾選）`);});
    const qs=[...new Set(ch.map(x=>x.k))];
    modal("送出公司",`<div style="max-height:46vh;overflow:auto"><table class="pq-sumt"><thead><tr><th>題號</th><th>欄位</th><th>原本</th><th>改成</th></tr></thead><tbody>${ch.map(x=>`<tr><td><b>${e(x.k)}</b></td><td>${e(x.lb)}</td><td><s>${e(x.o||"（空白）")}</s></td><td><b>${e(x.n||"（清空）")}</b></td></tr>`).join("")||'<tr><td colspan="4" class="hint">沒有改答案，只勾了報告在船上</td></tr>'}</tbody></table></div>
      ${warn.length?`<div class="callout red" style="margin-top:8px">⚠ 送出前請再看一下：<ul style="margin:4px 0 0 18px;padding:0">${warn.map(w=>`<li>${e(w)}</li>`).join("")}</ul>還是可以送出，公司會一起看。</div>`:""}
      <label>給海技的說明（選填）</label><textarea id="pqNote" rows="2" style="width:100%" placeholder="例如：BNWAS 11/10 換新、報告在船長室"></textarea>
      <label>送出人</label><input id="pqBy" value="${e(by0)}">`,
      async()=>{const by=($("#pqBy").value||by0).trim(),note=$("#pqNote").value.trim();busy(true,"送出中…");
        try{const cur=await getKey("piq_sub_"+SHIP)||{list:[]};cur.list=cur.list||[];const ev={};Object.keys(this.EVK).forEach(k=>{if(this.EVK[k])ev[k]=true;});
          cur.list.unshift({id:"s"+Date.now(),at:Date.now(),by,base:d.date,ch,ev,note,st:"new"});cur.at=Date.now();await setKey("piq_sub_"+SHIP,cur,by);
          this.subs=cur.list;this.ED={};this.EVK={};this.dAt=0;this.dirty=false;LS("piq_ed_"+SHIP,null);try{await setKey("piq_draft_"+SHIP,{ed:{},ev:{},at:Date.now(),by},by);}catch(err){}
          busy(false);toast(`✅ 已送出 ${qs.length} 題 ${ch.length} 格，等海技確認後到 OCIMF 網站修改`);this.go("pmine");return true;}
        catch(err){busy(false);toast("⚠ 沒有送出成功（修改還在，請再按一次）："+err.message,true);return false;}},"確認送出");},
  /* 公司退回 → 把那次的修改帶回編輯器 */
  redo(id){const x=this.subs.find(y=>y.id===id);if(!x)return;(x.ch||[]).forEach(c=>{(this.ED[c.k]=this.ED[c.k]||{})[c.key]=c.n;});Object.keys(x.ev||{}).forEach(k=>{if(x.ev[k])this.EVK[k]=true;});this.touch();toast("已把退回的修改帶回編輯器，改好再送出");this.ef="mine";this.go("ped");},
  /* ── 🗂 送出紀錄／下載 PIQ ── */
  paintMine(B){const d=this.doc(),ix=(this.ix.ships||{})[SHIP]||{},m=C.mapOf(d);
    const dlc=`<div class="card pq-dlc"><div class="o1-dr"><b>📄 目前 PIQ 正式版</b>${d?`<span>${e(fd(pd(d.date))||d.date)}</span>`:""}<span class="hint">${ix.at?`公司 ${e(fmtT(ix.at))} 上傳`:""}</span><span class="sp"></span>${ix.file&&ix.file.url?`<button class="btn o" type="button" onclick="PiqShip.dl()">📥 下載 PDF 存檔</button>`:'<span class="hint">公司還沒有上傳 PDF</span>'}</div>
      ${(ix.hist||[]).length?`<details class="hgd"><summary>以前的版本（${ix.hist.length}）</summary>${ix.hist.map((h,i)=>h.file&&h.file.url?`<div class="pq-hl">${e(fd(pd(h.date))||h.date)} <button class="btn sm" type="button" onclick="PiqShip.dl(${i})">📥 下載</button></div>`:"").join("")}</details>`:""}
      <div class="hint">船上改的 PIQ，公司到 OCIMF 網站改好後會上傳新的 PDF；核對完成後請下載最新版存檔。</div></div>`;
    B.innerHTML=dlc+(this.subs.length?this.subs.map(x=>{const si=STEPS.findIndex(s=>s[0]===x.st),mi=new Set((x.chk&&x.chk.miss)||[]);
      const flow=x.st==="ret"?`<span class="pq-stp x">↩ 公司退回：${e((x.ret&&x.ret.why)||"")}</span>`:STEPS.map((s,i)=>`<span class="pq-stp ${i<si||x.st==="vf"?"d":i===si?"c":""}">${i<=si?"✓ ":""}${s[1]}</span>`).join("");
      return `<div class="card pq-sub"><div class="o1-dr"><b>${e(fmtT(x.at))}</b><span>${e(x.by||"")}</span><span class="hint">改了 ${new Set((x.ch||[]).map(y=>y.k)).size} 題 ${(x.ch||[]).length} 格</span><span class="sp"></span><span class="pq-st ${ST[x.st]?ST[x.st][1]:""}">${e(ST[x.st]?ST[x.st][0]:x.st)}</span></div>
        <div class="pq-flow">${flow}</div>${x.note?`<div class="hint">💬 ${e(x.note)}</div>`:""}
        ${x.chk&&x.chk.miss&&x.chk.miss.length&&x.st!=="vf"?`<div class="callout red">公司 ${e(fd(pd(x.chk.date))||x.chk.date)} 上傳的新 PDF 還有 ${x.chk.miss.length} 格跟你改的不一樣，公司會再確認</div>`:""}
        ${x.st==="vf"?`<div class="callout blue">✓ 新 PDF 已核對，都改好了 <button class="btn o sm" type="button" onclick="PiqShip.dl()">📥 下載最新 PDF 存檔</button></div>`:""}
        <details class="hgd"><summary>看改了什麼</summary><table class="pq-sumt"><thead><tr><th>題號</th><th>欄位</th><th>原本</th><th>改成</th>${x.chk?"<th>新 PDF</th>":""}</tr></thead><tbody>${(x.ch||[]).map(c=>`<tr><td><b>${e(c.k)}</b> ${e(ZH[c.k]||"")}</td><td>${e(c.lb)}</td><td><s>${e(c.o||"（空白）")}</s></td><td><b>${e(c.n||"（清空）")}</b></td>${x.chk?`<td>${mi.has(c.k+"|"+c.key)?'<span class="pq-no">⚠ 還不一樣</span>':'<span class="pq-ok">✓</span>'}</td>`:""}</tr>`).join("")}</tbody></table></details>
        ${x.st==="ret"?`<div style="margin-top:6px"><button class="btn o" type="button" onclick="PiqShip.redo('${e(x.id)}')">✏️ 帶回編輯器修改</button></div>`:""}</div>`;}).join(""):'<div class="empty">還沒有送出過 PIQ 修改。</div>');},
  /* 下載 PDF：存成「船代碼_PIQ_日期.pdf」；跨網域抓不到就另開 */
  async dl(i){const ix=(this.ix.ships||{})[SHIP]||{},h=i==null?{date:ix.date,file:ix.file}:(ix.hist||[])[i];if(!h||!h.file||!h.file.url){toast("沒有 PDF");return;}
    const nm=`${SHIP}_PIQ_${(fd(pd(h.date))||"").replace(/\//g,"")}.pdf`;busy(true,"下載中…");
    try{const r=await fetch(h.file.url);if(!r.ok)throw new Error("HTTP "+r.status);const b=await r.blob();const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("✓ 已下載 "+nm);}
    catch(err){window.open(h.file.url,"_blank","noopener");}busy(false);},
  /* ── 畫面 ── */
  go(t){S.tab=t;paint();window.scrollTo(0,0);},
  async paint(){const B=document.getElementById("body");if(!B)return;if(!this.loaded){B.innerHTML='<div class="empty">讀取 PIQ 資料中…</div>';try{await this.load();}catch(err){B.innerHTML=`<div class="empty">⚠ 讀不到 PIQ 資料：${e(err.message)}</div>`;return;}if(!isP(S.tab))return;}
    const t=S.tab;if(t==="pchk")this.paintChk(B);else if(t==="pcit")this.paintCit(B);else if(t==="ped")this.paintEd(B);else if(t==="pmine")this.paintMine(B);this.badges();},
  badges(){if(!this.loaded)return;const n=this.todo(),set=(id,v)=>{const el=document.getElementById(id);if(el){el.textContent=v;el.style.display=v?"":"none";}};set("nPchk",n||"");set("hpPq",n||"");
    const nE=this.edCount(),dr=document.getElementById("nPed");if(dr)dr.style.display=nE?"":"none";
    const r=this.subs.filter(x=>x.st==="ret").length,pm=document.getElementById("nPmine");if(pm){pm.textContent=r?"退回":"";pm.style.display=r?"":"none";}}
};
window.PiqShip=PS;

/* ── 上方切換＋功能列 ── */
const st=document.getElementById("st");if(!st)return;
const mk=(t,h)=>{const b=document.createElement("button");b.type="button";b.dataset.t=t;b.className="pqb";b.innerHTML=h;b.onclick=()=>{S.tab=t;paint();window.scrollTo(0,0);};return b;};
const bChk=st.querySelector('button[data-t="chk"]'),bMemo=st.querySelector('button[data-t="memo"]'),bChat=document.getElementById("chatBtn");
if(bChk)bChk.after(mk("pchk",'🧾 PIQ 檢查<span class="n" id="nPchk" style="display:none"></span>'));
if(bMemo)bMemo.before(mk("pcit","📚 船隊被開過"));
if(bChat){bChat.before(mk("ped",'✏️ PIQ 線上編輯<span class="n or" id="nPed" style="display:none">草稿</span>'));bChat.before(mk("pmine",'🗂 送出紀錄／下載 PIQ<span class="n" id="nPmine" style="display:none"></span>'));}
const sw=document.createElement("div");sw.id="hpSw";
sw.innerHTML=`<div class="sw"><button type="button" class="h" data-m="h"><span>⚓ HVPQ<i id="hpHv" style="display:none"></i></span><small>船舶細節問卷・匯出 .ocimf</small></button><button type="button" class="p" data-m="p"><span>🧾 PIQ<i id="hpPq" style="display:none"></i></span><small>檢查前問卷・期限／報告</small></button></div><span class="hp-h" id="hpHint"></span>`;
st.parentNode.insertBefore(sw,st);
let M=LS("vsm_hvpq_mode")==="p"?"p":"h";const qt=new URLSearchParams(location.search).get("tab")||"";if(/^p(iq|chk|cit|ed|mine)/.test(qt))M="p";else if(qt)M="h";
const last={h:"chk",p:"pchk"};
function mode(){[...st.children].forEach(el=>{const t=el.dataset&&el.dataset.t;let g="";if(t&&isP(t))g="p";else if(t&&HONLY[t])g="h";el.classList.toggle("hp-off",!!g&&g!==M);});
  st.classList.toggle("pq-mode",M==="p");document.documentElement.classList.toggle("pqm",M==="p");
  sw.querySelectorAll(".sw button").forEach(b=>b.classList.toggle("on",b.dataset.m===M));
  document.getElementById("hpHint").textContent=M==="p"?"本船 PIQ 期限、要附的報告、跟同型船比對、線上編輯送公司":"同型船比對、線上編輯器送公司、督導建議事項";LS("vsm_hvpq_mode",M);}
sw.addEventListener("click",ev=>{const b=ev.target.closest("button[data-m]");if(!b||b.dataset.m===M)return;M=b.dataset.m;mode();S.tab=last[M]||(M==="p"?"pchk":"chk");paint();window.scrollTo(0,0);if(M==="p")PS.load().then(()=>PS.badges());});
/* paint：PIQ 分頁自己畫，其他交給原本的 */
const _paint=window.paint;
window.paint=function(){const t=S.tab;if(isP(t)){if(M!=="p"){M="p";mode();}last.p=t;
    st.querySelectorAll("button[data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===t));document.documentElement.classList.remove("pgmx");return PS.paint();}
  if(HONLY[t]&&M!=="h"){M="h";mode();}if(HONLY[t])last.h=t;return _paint.apply(this,arguments);};
/* HVPQ 那邊要確認的題數（原本 🔍 HVPQ 檢查 上的數字）也顯示在 HVPQ 切換鈕 */
const nChk=document.getElementById("nChk");const hvB=()=>{const i=document.getElementById("hpHv");if(i&&nChk){const v=nChk.style.display==="none"?"":nChk.textContent;i.textContent=v;i.style.display=v?"":"none";}};
if(nChk){new MutationObserver(hvB).observe(nChk,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:["style"]});hvB();}
mode();if(M==="p"){S.tab=isP(qt)?qt:"pchk";}
/* 先在背景讀 PIQ，切換鈕上的數字才出得來 */
setTimeout(()=>PS.load().then(()=>{PS.badges();if(isP(S.tab))paint();}).catch(()=>{}),300);
})();
