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
      const [docs,ix,ev,cit,dr,sub,tpl]=await Promise.all([ok(api(`app_db?select=k,payload&k=in.(${G.map(s=>"piq_doc_"+s).join(",")})`)),ok(getKey("piq_index")),ok(getKey("piq_ev_"+SHIP)),ok(getKey("piq_cited")),ok(getKey("piq_draft_"+SHIP)),ok(getKey("piq_sub_"+SHIP)),ok(getKey("piq_tpl")),ok(getKey("piq_ok_"+SHIP)),ok(getKey("piq_pol_off"))]).then(a=>{this.polOff=(a[8]&&typeof a[8]==="object")?a[8]:{};this.OK=(a[7]&&a[7].k)?a[7]:{k:{}};return a;});this.tpl=(tpl&&tpl.q)||{};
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
    return C.rows({doc:d,sis:this.sis().map(s=>({s,doc:this.docs[s]})),insp:this.insp(),ev:this.ev,hits:this.hits,polOff:this.polOff,
      hvA:hk=>{const hd=S.docs&&S.docs[SHIP];if(!hd||!hd.map)return null;const b=hd.map[hk];return b?(b.n>0?b.n+" 列":b.a||""):"";}});},
  fleetL(k){const L=Object.keys(this.docs).filter(s=>s!==SHIP).map(s=>{const b=C.mapOf(this.docs[s])[k];return b?b[3]:null;}).filter(Boolean);if(this.tpl&&this.tpl[k])L.push(this.tpl[k]);return L;},
  edCount(){return Object.keys(this.ED).reduce((n,k)=>n+this.diffK(k).length,0);},
  diffK(k){const b=C.mapOf(this.doc())[k];if(!b||!this.ED[k])return [];return C.diff(b[3],this.fleetL(k),this.ED[k]);},
  pend(){return this.subs.filter(x=>x.st==="new"||x.st==="ok"||x.st==="done");},
  /* 要處理的題數（切換鈕、分頁上的紅色數字） */
  todo(){/* 2026-12-22 紅字＝「還沒確認」卡片的題數（＋被公司退回的次數），跟卡片對得上 */const L=this.rows();return L.filter(r=>r.need&&!this.isOk(r)).length+this.subs.filter(x=>x.st==="ret").length;},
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
        ${sp?`<td class="o1-v pv ${r.chg?"chg":""}" data-l="上一版">${r.chg?(r.chg==="（上一版沒有這題）"?'<span class="hint">（上一版沒有這題）</span>':`<s>${C.ansC(String(r.chg).split(" ## "))}</s>`):'<span class="hint">（沒變）</span>'}</td>`:""}
        <td class="o1-v me ${r.chg?"chg":""} ${r.sisDiff?"df":""}" data-l="本船這一版">${C.ansC(r.b[3])}${kp?`<span class="o1-st g">✔ 已確認沒問題${kp.why?`<small>${e(String(kp.why).slice(0,80))}</small>`:""}</span>`:ed?`<span class="o1-st o">✏️ 改了 ${ed} 格<small>還沒送出</small></span>`:this.sentK(r.k)?`<span class="o1-st s">📤 已送出<small>等公司處理</small></span>`:this.vfK(r.k)?`<span class="o1-st g">✓ 船上改的已生效<small>新 PDF 已核對</small></span>`:""}</td>
        ${ss?r.sv.map(y=>{const df=y.b&&C.NZ(C.vals(y.b[3]).filter(v=>!C.DRE.test(v)).join("|"))!==C.NZ(C.vals(r.b[3]).filter(v=>!C.DRE.test(v)).join("|"));return `<td class="o1-v ss ${df?"df":""}" data-l="同型船 ${e(y.s)}">${y.b?C.ansC(y.b[3]):'<span class="hint">（沒有這題）</span>'}</td>`;}).join(""):""}</tr>`;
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
  /* 確認紀錄：app_db piq_ok_<船> = {date:最後存的 PDF 日期, k:{題號:{by,at,why,sig}}}
     2026-12-21 使用者「改」：比照 HVPQ，「維持現況」記住當時的答案（sig）；公司換新 PDF 這題答案沒變就繼續算已確認，變了才重新確認。舊紀錄沒有 sig 的只在同一版 PDF 有效 */
  keepOf(k){const d=this.doc();const o=this.OK||{};const rec=d&&o.k?o.k[k]:null;if(!rec)return null;if(rec.sig!=null){const b=C.mapOf(d)[k];return b&&rec.sig===C.sig(b[3])?rec:null;}return o.date===d.date?rec:null;},
  /* 船上改的、公司上傳新 PDF 核對已改到（這一版） → 算已確認，不用再確認一次 */
  vfK(k){const d=this.doc();if(!d)return false;return this.subs.some(x=>x.chk&&x.chk.date===d.date&&(x.st==="vf"||x.st==="done")&&(x.ch||[]).some(c=>c.k===k)&&!(x.ch||[]).some(c=>c.k===k&&(x.chk.miss||[]).includes(c.k+"|"+c.key)));},
  sentK(k){return this.pend().some(s=>(s.ch||[]).some(c=>c.k===k));},
  isOk(r){return !!(this.keepOf(r.k)||this.diffK(r.k).length||this.sentK(r.k)||this.vfK(r.k));},
  async okSet(k,rec){if(PV){toast("預覽模式不會寫入");return false;}const d=this.doc();
    let cur=null;try{cur=await getKey("piq_ok_"+SHIP);}catch(err){toast("⚠ 連不上系統："+err.message,true);return false;}
    if(!cur)cur={date:d.date,k:{}};cur.k=cur.k||{};const M=C.mapOf(d);/* 舊紀錄補 sig（同一版才補得到）；換版時沒有 sig 的舊紀錄丟掉 */Object.keys(cur.k).forEach(q=>{const x=cur.k[q];if(x&&x.sig==null){if(cur.date===d.date&&M[q])x.sig=C.sig(M[q][3]);else delete cur.k[q];}});cur.date=d.date;if(rec){const b=M[k];rec.sig=C.sig(b?b[3]:[]);cur.k[k]=rec;}else delete cur.k[k];cur.at=Date.now();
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
  paintCit(B){const d=this.doc(),m=C.mapOf(d);const L=Object.entries(this.hits).filter(([k,H])=>H.length>=1).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],undefined,{numeric:true}));
    B.innerHTML=`<div class="o1-basis">📚 船隊在 SIRE 檢查被開過的 PIQ 題目（被開過 <b>1 次以上</b>的都列在這裡，開最多次的排前面）。分本輪／他輪，不顯示日期與他輪船名。右邊是本輪目前填寫，對照看看有沒有同樣的問題。</div>
      ${L.length?`<div class="card" style="padding:0;overflow:hidden"><div class="o1-scr"><table class="o1-t pq-t"><thead><tr><th>題號</th><th>題目</th><th>被開</th><th>被開的內容</th><th class="me">本輪目前填寫</th><th></th></tr></thead><tbody>${L.map(([k,H])=>{const o=H.filter(x=>x.own).length,b=m[k];
        return `<tr><td class="qn">${e(k)}</td><td class="o1-q"><b>${e(ZH[k]||"")}</b><div class="pq-en">${e(b?b[2]:"")}</div></td><td data-l="被開" style="white-space:nowrap"><b>${H.length} 次</b><div class="hint">本輪 ${o}・他輪 ${H.length-o}</div></td>
          <td data-l="被開的內容" class="pq-cx">${H.slice(0,3).map(x=>`<div class="pq-ck"><span class="o1-tg ${x.own?"dr":"ck"}">${x.own?"本輪":"他輪"}</span> ${e(String(x.x).slice(0,220))}</div>`).join("")}${H.length>3?`<div class="hint">…還有 ${H.length-3} 筆</div>`:""}</td>
          <td class="o1-v me" data-l="本輪目前填寫">${b?C.ansHtml(b[3]):'<span class="hint">（本輪 PIQ 沒有這題）</span>'}</td><td>${b?`<button class="btn o sm" type="button" onclick="PiqShip.edQ('${e(k)}')">✏️ 去改</button>`:""}</td></tr>`;}).join("")}</tbody></table></div></div>`
      :`<div class="empty">目前船隊在 SIRE 沒有被開過的 PIQ 題目。</div>`}`;},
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
    const dlc=`<div class="card pq-dlc"><div class="o1-dr"><b>📄 目前 PIQ 正式版</b>${d?`<span>${e(fd(pd(d.date))||d.date)}</span>`:""}<span class="hint">${ix.at?`公司 ${e(fmtT(ix.at))} 上傳`:""}</span><span class="sp"></span>${ix.file&&ix.file.url?`<button class="btn" type="button" onclick="PiqShip.pv()">👁 預覽</button> <button class="btn o" type="button" onclick="PiqShip.dl()">📥 下載 PDF 存檔</button>`:'<span class="hint">公司還沒有上傳 PDF</span>'}</div>
      ${(ix.hist||[]).length?`<details class="hgd"><summary>以前的版本（${ix.hist.length}）</summary>${ix.hist.map((h,i)=>h.file&&h.file.url?`<div class="pq-hl">${e(fd(pd(h.date))||h.date)} <button class="btn sm" type="button" onclick="PiqShip.pv(${i})">👁 預覽</button> <button class="btn sm" type="button" onclick="PiqShip.dl(${i})">📥 下載</button></div>`:"").join("")}</details>`:""}
      <div class="hint">船上改的 PIQ，公司到 OCIMF 網站改好後會上傳新的 PDF；核對完成後請下載最新版存檔。</div></div>`;
    B.innerHTML=dlc+(this.subs.length?this.subs.map(x=>{const si=STEPS.findIndex(s=>s[0]===x.st),mi=new Set((x.chk&&x.chk.miss)||[]);
      const flow=x.st==="ret"?`<span class="pq-stp x">↩ 公司退回：${e((x.ret&&x.ret.why)||"")}</span>`:STEPS.map((s,i)=>`<span class="pq-stp ${i<si||x.st==="vf"?"d":i===si?"c":""}">${i<=si?"✓ ":""}${s[1]}</span>`).join("");
      return `<div class="card pq-sub"><div class="o1-dr"><b>${e(fmtT(x.at))}</b><span>${e(x.by||"")}</span><span class="hint">改了 ${new Set((x.ch||[]).map(y=>y.k)).size} 題 ${(x.ch||[]).length} 格</span><span class="sp"></span><button class="btn sm" type="button" onclick="PiqShip.draft('${e(x.id)}')" title="完整 PIQ，改過的地方紅字標出來，可列印／存 PDF">📄 下載修改草稿</button><span class="pq-st ${ST[x.st]?ST[x.st][1]:""}">${e(ST[x.st]?ST[x.st][0]:x.st)}</span></div>
        <div class="pq-flow">${flow}</div>${x.note?`<div class="hint">💬 ${e(x.note)}</div>`:""}
        ${x.chk&&x.chk.miss&&x.chk.miss.length&&x.st!=="vf"?`<div class="callout red">公司 ${e(fd(pd(x.chk.date))||x.chk.date)} 上傳的新 PDF 還有 ${x.chk.miss.length} 格跟你改的不一樣，公司會再確認</div>`:""}
        ${x.st==="vf"?`<div class="callout blue">✓ 新 PDF 已核對，都改好了 <button class="btn o sm" type="button" onclick="PiqShip.dl()">📥 下載最新 PDF 存檔</button></div>`:""}
        <details class="hgd"><summary>看改了什麼</summary><table class="pq-sumt"><thead><tr><th>題號</th><th>欄位</th><th>原本</th><th>改成</th>${x.chk?"<th>新 PDF</th>":""}</tr></thead><tbody>${(x.ch||[]).map(c=>`<tr><td><b>${e(c.k)}</b> ${e(ZH[c.k]||"")}</td><td>${e(c.lb)}</td><td><s>${e(c.o||"（空白）")}</s></td><td><b>${e(c.n||"（清空）")}</b></td>${x.chk?`<td>${mi.has(c.k+"|"+c.key)?'<span class="pq-no">⚠ 還不一樣</span>':'<span class="pq-ok">✓</span>'}</td>`:""}</tr>`).join("")}</tbody></table></details>
        ${x.st==="ret"?`<div style="margin-top:6px"><button class="btn o" type="button" onclick="PiqShip.redo('${e(x.id)}')">✏️ 帶回編輯器修改</button></div>`:""}</div>`;}).join(""):'<div class="empty">還沒有送出過 PIQ 修改。</div>');},
  /* 2026-12-21 使用者：船上平台 PIQ 改完也可下載草稿自己看（版面照主系統 piq.js draft，改了要兩邊一起改）
     主系統原註解：確認前可下載修改草稿＝完整 PIQ，改過的格子「原本（刪除線）→ 改成（紅字）」，背景 DRAFT 浮水印，列印／存 PDF 拿去 OCIMF 網站改
     2026-12-21 使用者：版面要跟 OCIMF 官網 PIQ Report 一樣（封面、章節深藍條、小節灰藍條、題目淺灰底、答案藍綠字），只是多 DRAFT */
  draft(id){const c=SHIP,X=this.subs.filter(x=>x.id===id);if(!X.length){toast("找不到這筆送出");return;}
    const w=window.open("","_blank");if(!w){toast("⚠ 瀏覽器擋住新視窗，請允許彈出視窗後再按一次",true);return;}
    const U=[].concat(...X.map(x=>(x.ch||[]).map(ch=>({ch,x,prev:[]})))),doc=this.doc(),sh={},byK={};U.forEach(u=>(byK[u.ch.k]=byK[u.ch.k]||[]).push(u));
    const o0=u=>(u.prev[0]||u).ch.o,emp=v=>v===""||v==null,CHE=C.CHE||{};
    const cell=(old,u)=>`<span class="o">${emp(old)?"（blank）":e(old)}</span> <span class="n">${emp(u.ch.n)?"（clear）":e(u.ch.n)}</span>`;
    const val=v=>emp(v)?"":`<span class="v">${e(v)}</span>`;
    const blk=(k,q,L)=>{const us=byK[k]||[],M={},used=new Set();us.forEach(u=>M[u.ch.key]=u);let h="";
      C.parse(L).forEach(it=>{if(it.t==="f"){const u=M["f:"+it.label];if(u)used.add(u);h+=`<div class="fr ${u?"ch":""}"><div class="fl">${e(it.label)}</div><div class="fv">${u?cell(it.val,u):val(it.val)}</div></div>`;return;}
        const hk="t:"+it.hdr.join("|");h+=`<table class="mt"><thead><tr><th></th>${it.hdr.map(x=>`<th>${e(x)}</th>`).join("")}</tr></thead><tbody>${it.rows.map(r=>`<tr><th>${e(r.label)}</th>${it.hdr.map((x,i)=>{const u=M[hk+"#"+r.label+"#"+(i+1)],v=r.cells[i]==null?"":r.cells[i];if(u){used.add(u);return `<td class="ch">${cell(v,u)}</td>`;}return `<td>${val(v)}</td>`;}).join("")}</tr>`).join("")}</tbody></table>`;});
      us.filter(u=>!used.has(u)).forEach(u=>{h+=u.ch.key==="f:__note"?`<div class="fr ch"><div class="fl">（船上說明／Ship's note）</div><div class="fv"><span class="n">${e(u.ch.n||"")}</span></div></div>`:`<div class="fr ch"><div class="fl">＋ ${e(u.ch.lb||u.ch.key)}</div><div class="fv">${cell(o0(u),u)}</div></div>`;});
      return `<div class="qb ${us.length?"chq":""}"><div class="qh"><span class="qn">${e(k)}.</span><span class="qt">${e(q||"")}</span>${us.length?`<span class="tag">已修改 ${us.length} 格</span>`:""}</div>${h}</div>`;};
    let main="";const inDoc=new Set();
    if(doc&&Array.isArray(doc.blocks)){let chap=null,sec=null,cbuf="",chas=false,sbuf="",shas=false;
      const endS=()=>{if(sec!==null)cbuf+=`<div class="sec ${shas?"chs":""}"><div class="sh">${e(sec)}</div>${sbuf}</div>`;sbuf="";shas=false;sec=null;};
      const endC=()=>{endS();if(chap!==null)main+=`<section class="chap ${chas?"chs":""}"><div class="chh">${e(chap)}. ${e(CHE[chap]||"")}</div>${cbuf}</section>`;cbuf="";chas=false;};
      doc.blocks.forEach(b=>{inDoc.add(b[0]);const ch=String(b[0]).split(".")[0];if(ch!==chap){endC();chap=ch;}if(b[1]!==sec){endS();sec=b[1]||"";}if(byK[b[0]]){shas=true;chas=true;}sbuf+=blk(b[0],b[2],b[3]);});endC();}
    const miss=Object.keys(byK).filter(k=>!inDoc.has(k));if(miss.length)main+=`<section class="chap chs"><div class="chh">本船目前 PIQ 沒有的題目</div><div class="sec chs">${miss.map(k=>blk(k,byK[k][0].ch.lb,[])).join("")}</div></section>`;
    const sum=`<section class="chap sumc"><div class="chh">修改清單 Change list（DRAFT）</div><div class="sumh">船上送出：${X.map(x=>e(fmtT(x.at))).join("、")}｜共 ${new Set(U.map(u=>u.ch.k)).size} 題 ${U.length} 格｜同一格送了好幾次以最新為準｜產出：${e(fmtT(Date.now()))}</div>
      <table class="sum"><thead><tr><th>#</th><th>No.</th><th>Field</th><th>Original</th><th>Change to</th><th>Sent</th></tr></thead><tbody>${U.map((u,i)=>`<tr><td>${i+1}</td><td class="k">${e(u.ch.k)}</td><td>${e(u.ch.lb||"")}${ZH[u.ch.k]?`<div class="zh">${e(ZH[u.ch.k])}</div>`:""}</td><td><span class="o">${emp(o0(u))?"（blank）":e(o0(u))}</span></td><td><span class="n">${emp(u.ch.n)?"（clear）":e(u.ch.n)}</span></td><td>${e(fmtT(u.x.at))}${u.prev.length?" 再改":""}</td></tr>`).join("")}</tbody></table>
      ${X.filter(x=>x.note).map(x=>`<div class="note">💬 ${e(fmtT(x.at))} 船上說明：${e(x.note)}</div>`).join("")}</section>`;
    const title=`${c}_PIQ修改草稿_${new Date().toISOString().slice(0,10)}`,vn=(doc&&doc.name)||sh.name||c;
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&display=swap"><style>
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#8a9098;color:#333;font:12px/1.4 "Source Sans 3","Source Sans Pro",Calibri,Arial,"Microsoft JhengHei",sans-serif}
.bar{position:sticky;top:0;z-index:60;background:#003a57;color:#fff;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:9px 16px;font-family:"Microsoft JhengHei",sans-serif}.bar b{font-size:15px}
.bar button{border:0;border-radius:8px;padding:8px 14px;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer;background:#d97a2b;color:#fff}.bar label{display:flex;gap:6px;align-items:center;cursor:pointer;font-size:13px}.bar .h{opacity:.8;font-size:12px}
.wm{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:50}.wm span{transform:rotate(-35deg);font:700 170px/1 Arial,sans-serif;letter-spacing:.06em;color:rgba(200,30,30,.11);border:9px solid rgba(200,30,30,.11);padding:0 .14em;border-radius:22px}
.doc{width:210mm;max-width:100%;margin:14px auto;background:#fff;padding:12mm 11mm;box-shadow:0 2px 10px rgba(0,0,0,.25)}
.cover{background:#003a57;color:#fff;min-height:250mm;padding:24mm 10mm 10mm;position:relative;margin:-12mm -11mm 0}
.cover .dr{position:absolute;right:10mm;top:12mm;font:700 30px/1 Arial,sans-serif;letter-spacing:.12em;border:3px solid #fff;padding:4px 12px;border-radius:6px}
.cover h1{font-weight:400;font-size:30px;margin:80mm 0 22mm}.cover .cr{display:flex;border-bottom:1px solid rgba(255,255,255,.25);padding:7px 0;font-size:13px}.cover .cr span{width:44%;color:#b9c9d6}.cover .cr b{font-weight:600}
.cover .cn{margin-top:18mm;font-family:"Microsoft JhengHei",sans-serif;font-size:13px;line-height:1.7;color:#dce6ee}.cover .cn i{font-style:normal;color:#fff;font-weight:700}
.chap{break-before:page;margin-top:10mm}.chh{background:#003a57;color:#fff;font-size:16px;font-weight:600;padding:9px 12px}
.sh{background:#e2e8ee;color:#1d4560;font-size:13.5px;padding:7px 12px;margin-top:3px}
.qb{background:#f4f6f8;padding:9px 12px 6px;margin-top:3px;break-inside:avoid}
.qh{display:flex;gap:10px;align-items:flex-start;color:#1d4560;font-size:12.5px;padding-bottom:6px;border-bottom:1px solid #dde3e9;margin-bottom:2px}.qn{white-space:nowrap;min-width:52px}.qt{flex:1}
.fr{display:flex;gap:12px;padding:6px 0;border-bottom:1px solid #dde3e9}.fl{width:46%;font-size:11.5px;color:#333}.fv{flex:1;font-size:11.5px}.v{color:#1b8496;font-weight:600}
table.mt{width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:11.5px}.mt th{text-align:left;font-weight:600;color:#333;padding:6px 6px}.mt thead th{padding-top:10px}.mt tbody th{width:17%}.mt td{padding:6px 6px;vertical-align:top}
.o{color:#8d98a3;text-decoration:line-through;font-size:11px}.n{color:#d0021b;font-weight:700}.o+.n::before{content:"→ ";color:#d0021b}
.fr.ch,td.ch{background:#ffe8e8}.qb.chq{box-shadow:inset 4px 0 0 #d0021b;background:#fff3f3}.tag{background:#d0021b;color:#fff;border-radius:9px;padding:0 8px;font-size:10.5px;white-space:nowrap;font-family:"Microsoft JhengHei",sans-serif}
.sumh{font-family:"Microsoft JhengHei",sans-serif;color:#555;font-size:11.5px;margin:8px 0}.zh{color:#777;font-size:10.5px;font-family:"Microsoft JhengHei",sans-serif}
table.sum{width:100%;border-collapse:collapse;font-size:11.5px}.sum th{background:#e2e8ee;color:#1d4560;text-align:left;padding:5px 7px}.sum td{border-bottom:1px solid #dde3e9;padding:5px 7px;vertical-align:top}.sum .k{white-space:nowrap;color:#1d4560;font-weight:600}
.note{background:#fff7e6;border:1px solid #f0d199;border-radius:6px;padding:6px 10px;margin:8px 0;font-family:"Microsoft JhengHei",sans-serif}
.foot{display:flex;justify-content:space-between;border-top:1px solid #ccd3da;margin-top:10mm;padding-top:5px;color:#666;font-size:10px}
body.only .chap:not(.chs):not(.sumc),body.only .sec:not(.chs),body.only .qb:not(.chq){display:none}body.nosum .sumc{display:none}
@media(max-width:700px){.doc{padding:6mm 4mm}.cover{margin:-6mm -4mm 0;min-height:auto;padding-bottom:20mm}.cover h1{margin:30mm 0 12mm}.fr{flex-direction:column;gap:2px}.fl{width:auto}.mt{display:block;overflow-x:auto}.wm span{font-size:90px}}
@page{size:A4;margin:12mm 11mm 14mm;@bottom-left{content:"DRAFT — 船上修改草稿，非 OCIMF 正式版";font-size:9px;color:#888}@bottom-right{content:"Page " counter(page) " of " counter(pages);font-size:9px;color:#888}}
@media print{body{background:#fff}.bar,.foot{display:none}.doc{width:auto;margin:0;padding:0;box-shadow:none}.cover{margin:0;min-height:268mm}.chap{margin-top:0}.wm span{font-size:150px}}
</style></head><body><div class="wm"><span>DRAFT</span></div>
<div class="bar"><b>📄 ${e(c)} PIQ 修改草稿</b><button type="button" onclick="window.print()">🖨 列印／存成 PDF</button><label><input type="checkbox" onchange="document.body.classList.toggle('only',this.checked)"> 只看有修改的題目</label><label><input type="checkbox" checked onchange="document.body.classList.toggle('nosum',!this.checked)"> 附修改清單</label><span class="h">存 PDF：列印視窗「目的地」選「另存為 PDF」；邊界選「預設」</span></div>
<div class="doc"><div class="cover"><div class="dr">DRAFT</div><h1>PIQ Report</h1><div class="cr"><span>Vessel Name</span><b>${e(vn)}</b></div><div class="cr"><span>Date</span><b>${doc?e(doc.date||""):"—"}</b></div><div class="cr"><span>Status</span><b>DRAFT — ship's proposed changes</b></div>
<div class="cn">船上修改草稿（不是 OCIMF 正式版）<br>船上送出：<i>${X.map(x=>e(fmtT(x.at))).join("、")}</i>｜改 <i>${new Set(U.map(u=>u.ch.k)).size} 題 ${U.length} 格</i><br>改過的地方：<span style="text-decoration:line-through;color:#9fb2c2">原本的內容</span> → <span style="color:#ff8a8a;font-weight:700">船上改成的內容（紅字）</span></div></div>
${sum}${main||'<section class="chap"><div class="note">還沒有本船 PIQ PDF，只能列出修改清單。</div></section>'}<div class="foot"><span>DRAFT — 船上修改草稿，非 OCIMF 正式版</span><span>${e(fmtT(Date.now()))}</span></div></div></body></html>`);
    w.document.close();},
  /* 下載 PDF：存成「船代碼_PIQ_日期.pdf」；跨網域抓不到就另開 */
  async dl(i){const ix=(this.ix.ships||{})[SHIP]||{},h=i==null?{date:ix.date,file:ix.file}:(ix.hist||[])[i];if(!h||!h.file||!h.file.url){toast("沒有 PDF");return;}
    const nm=`${SHIP}_PIQ_${(fd(pd(h.date))||"").replace(/\//g,"")}.pdf`;busy(true,"下載中…");
    try{const r=await fetch(h.file.url);if(!r.ok)throw new Error("HTTP "+r.status);const b=await r.blob();const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast("✓ 已下載 "+nm);}
    catch(err){window.open(h.file.url,"_blank","noopener");}busy(false);},
  /* 2026-12-22 預覽 PDF：用 pdf.js 一頁一頁畫，手機、平板也看得到；只畫看得到的頁，省記憶體 */
  async pv(i){const ix=(this.ix.ships||{})[SHIP]||{},h=i==null?{date:ix.date,file:ix.file}:(ix.hist||[])[i];if(!h||!h.file||!h.file.url){toast("沒有 PDF");return;}
    if(!document.getElementById("pq-pv-css")){const st=document.createElement("style");st.id="pq-pv-css";st.textContent="#pq-pv{position:fixed;inset:0;z-index:9999;background:rgba(20,32,44,.94);display:flex;flex-direction:column}#pq-pv .pv-h{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#1a4c75;color:#fff;flex-wrap:wrap}#pq-pv .pv-h .sp{flex:1}#pq-pv .pv-n{font-size:12px;opacity:.85}#pq-pv .pv-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 8px 40px;display:flex;flex-direction:column;align-items:center;gap:10px}#pq-pv .pv-pg{background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.35);max-width:100%;position:relative}#pq-pv .pv-pg canvas{display:block;width:100%;height:100%}#pq-pv .pv-pg i{position:absolute;right:6px;bottom:4px;font-size:11px;color:#8a97a3;font-style:normal}#pq-pv .pv-err{color:#fff;padding:30px;text-align:center}";document.head.appendChild(st);}
    let ov=document.getElementById("pq-pv");if(ov)ov.remove();ov=document.createElement("div");ov.id="pq-pv";
    ov.innerHTML=`<div class="pv-h"><b>👁 ${e(SHIP)} PIQ ${e(fd(pd(h.date))||h.date||"")}</b><span class="pv-n">載入中…</span><span class="sp"></span><button class="btn sm" type="button" id="pv-dl">📥 下載</button><button class="btn sm" type="button" id="pv-x">✕ 關閉</button></div><div class="pv-b"></div>`;
    document.body.appendChild(ov);let io=null;const esc=ev=>{if(ev.key==="Escape")close();},close=()=>{if(io)io.disconnect();ov.remove();document.removeEventListener("keydown",esc);};document.addEventListener("keydown",esc);
    ov.querySelector("#pv-x").onclick=close;ov.querySelector("#pv-dl").onclick=()=>this.dl(i);
    const B=ov.querySelector(".pv-b"),N=ov.querySelector(".pv-n");
    try{if(!window.pdfjsLib)await new Promise((ok,ng)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";sc.onload=ok;sc.onerror=()=>ng(new Error("預覽元件載入失敗"));document.head.appendChild(sc);});
      try{pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";}catch(err){}
      const r=await fetch(h.file.url);if(!r.ok)throw new Error("HTTP "+r.status);const pdf=await pdfjsLib.getDocument({data:await r.arrayBuffer()}).promise;
      if(!document.body.contains(ov))return;N.textContent=`共 ${pdf.numPages} 頁`;
      const W=Math.min(B.clientWidth-16,900),dpr=Math.min(window.devicePixelRatio||1,2),p1=await pdf.getPage(1),v1=p1.getViewport({scale:1}),H=Math.round(W*v1.height/v1.width);
      const draw=async el=>{if(el.dataset.st)return;el.dataset.st="1";const pg=await pdf.getPage(+el.dataset.p),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:W/v0.width*dpr}),c=document.createElement("canvas");c.width=vp.width;c.height=vp.height;el.insertBefore(c,el.firstChild);await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;el.style.height=Math.round(W*vp.height/vp.width)+"px";};
      const drop=el=>{if(!el.dataset.st)return;const c=el.querySelector("canvas");if(c){c.width=0;c.height=0;c.remove();}delete el.dataset.st;};
      io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)draw(x.target).catch(()=>{});else drop(x.target);}),{root:B,rootMargin:"1200px 0px"});
      for(let p=1;p<=pdf.numPages;p++){const el=document.createElement("div");el.className="pv-pg";el.dataset.p=p;el.style.width=W+"px";el.style.height=H+"px";el.innerHTML=`<i>${p} / ${pdf.numPages}</i>`;B.appendChild(el);io.observe(el);}}
    catch(err){B.innerHTML=`<div class="pv-err">⚠ 預覽失敗（${e(err.message)}），請改按「📥 下載」。</div>`;}},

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
if(bChk)bChk.after(mk("pchk",'🧾 PIQ 檢查<span class="n rdot" id="nPchk" title="還有題目還沒確認" style="display:none"></span>'));
if(bMemo)bMemo.before(mk("pcit","📚 船隊被開過"));
if(bChat){bChat.before(mk("ped",'✏️ PIQ 線上編輯<span class="n or" id="nPed" style="display:none">草稿</span>'));bChat.before(mk("pmine",'🗂 送出紀錄／下載 PIQ<span class="n" id="nPmine" style="display:none"></span>'));}
const sw=document.createElement("div");sw.id="hpSw";
sw.innerHTML=`<div class="sw"><button type="button" class="h" data-m="h"><span>⚓ HVPQ<i id="hpHv" class="rdot" title="HVPQ 還有題目還沒確認" style="display:none"></i></span><small>船舶細節問卷・匯出 .ocimf</small></button><button type="button" class="p" data-m="p"><span>🧾 PIQ<i id="hpPq" class="rdot" title="PIQ 還有題目還沒確認" style="display:none"></i></span><small>檢查前問卷・期限／報告</small></button></div><span class="hp-h" id="hpHint"></span>`;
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
