/* ════ 2026-12-04 📢 HVPQ 船隊提醒（主系統 hvpq.html 與船上平台 hvpq-ship.html 共用，兩個 repo 要同步）════
   app_db hvpq_memo            {list:[{id,src,head,items:[{k,t}],to:{all,groups:[gid],ships:[]},mode:"ack"|"each",due,by,at,closed,closedAt,closedBy}]}
                               公司（海技）寫；mode ack＝船上按一次「✔ 已閱讀確認」就好（有的船型不同，預設這個）；each＝每題各自確認
   app_db hvpq_memo_st_<船>    {m:{<id>:{seen,ack:{by,at},it:{<題號>:{st:"ok"|"fix"|"na",by,at,v}}}}}  船上寫自己的，不會互蓋
   提醒規則：還沒處理完的才出現在最上面橫幅；處理完就不再催。內容一直留在題目下面當參考（結案也留）。過了期限不再出現在橫幅。 */
const HM={o:null,memo:{list:[]},st:{},
  init(o){this.o=o;},
  esc(s){return String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));},
  t(x){try{return new Date(x).toLocaleString("zh-TW",{hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});}catch(e){return "";}},
  d(x){try{return new Date(x).toLocaleDateString("zh-TW");}catch(e){return "";}},
  nid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);},
  groups(){return this.o.groups||[];},
  gOf(s){return this.groups().find(g=>g.ships.includes(s));},
  async load(ships){const o=this.o;try{const m=await o.get("hvpq_memo");this.memo=m&&Array.isArray(m.list)?m:{list:[]};}catch(e){console.warn("memo",e);}
    if(ships&&ships.length){try{const r=await o.api(`app_db?select=k,payload&k=in.(${ships.map(s=>"hvpq_memo_st_"+s).join(",")})`)||[];r.forEach(x=>{this.st[x.k.replace("hvpq_memo_st_","")]=x.payload||{m:{}};});}catch(e){console.warn("memo st",e);}}},
  targets(m,s){const t=m.to||{};if(t.all)return true;if((t.ships||[]).includes(s))return true;const g=this.gOf(s);if(!g)return false;const G=t.groups||[];if(G.includes(g.id))return true;
    /* 2026-12-10 VLCC 拆成兩組前建立的提醒，勾「VLCC」＝6 艘都算 */
    return g.id==="VLCC2"&&G.includes("VLCC")&&(m.at||0)<1796950000000;},
  shipsOf(m){const all=[].concat(...this.groups().map(g=>g.ships));return all.filter(s=>this.targets(m,s));},
  toTxt(m){const t=m.to||{};if(t.all)return "全部船";const L=[];(t.groups||[]).forEach(id=>{const g=this.groups().find(x=>x.id===id);if(g)L.push(g.label);});if((t.ships||[]).length)L.push((t.ships||[]).join("、"));return L.join("、")||"（沒有選對象）";},
  mine(s){return this.memo.list.filter(m=>this.targets(m,s)).sort((a,b)=>b.at-a.at);},
  stOf(s,id){return ((this.st[s]||{}).m||{})[id]||{};},
  itemDone(s,m,k){const x=(this.stOf(s,m.id).it||{})[k];return !!(x&&x.st);},
  done(s,m){const st=this.stOf(s,m.id);if(m.mode==="each")return (m.items||[]).every(i=>this.itemDone(s,m,i.k))||!!st.ack;return !!st.ack;},
  expired(m){return !!(m.due&&Date.now()>new Date(m.due+"T23:59:59").getTime());},
  /* 要催的：對象是本船、沒結案、沒過期、還沒處理完 */
  pending(s){return this.mine(s).filter(m=>!m.closed&&!this.expired(m)&&!this.done(s,m));},
  stTxt(x){return x.st==="ok"?"✔ 本船正確":x.st==="fix"?"✏️ 已修改":x.st==="na"?"— 不適用":"";},
  /* ── 船上：寫自己的狀態（先讀雲端最新再改） ── */
  async mutSt(s,fn){const o=this.o;const cur=await o.get("hvpq_memo_st_"+s)||{};if(!cur.m)cur.m={};const r=fn(cur);this.st[s]=cur;if(r===false)return cur;await o.set("hvpq_memo_st_"+s,cur);this.st[s]=cur;return cur;},
  async ack(s,id){if(!this.o.canWrite()){this.o.toast("預覽模式不會寫入");return;}const by=await this.o.needWho();if(!by)return;
    try{await this.mutSt(s,cur=>{const x=cur.m[id]=cur.m[id]||{};x.ack={by,at:Date.now()};});this.o.toast("✔ 已確認，公司那邊會看到");this.changed();}catch(e){this.o.toast("⚠ 沒有存進雲端："+e.message,true);}},
  async setItem(s,id,k,st){if(!this.o.canWrite()){this.o.toast("預覽模式不會寫入");return;}const by=await this.o.needWho();if(!by)return;
    try{await this.mutSt(s,cur=>{const x=cur.m[id]=cur.m[id]||{};x.it=x.it||{};if(st)x.it[k]={st,by,at:Date.now()};else delete x.it[k];});this.o.toast(st?`✔ ${k} 已標「${this.stTxt({st}).replace(/^\S+ /,"")}」`:"已改回待確認");this.changed();}catch(e){this.o.toast("⚠ 沒有存進雲端："+e.message,true);}},
  async seen(s){if(!this.o.canWrite())return;const L=this.mine(s).filter(m=>!m.closed&&!this.stOf(s,m.id).seen);if(!L.length)return;
    try{await this.mutSt(s,cur=>{L.forEach(m=>{const x=cur.m[m.id]=cur.m[m.id]||{};x.seen=Date.now();});});}catch(e){}},
  /* 船上送出時：逐題確認的提醒，有改到的題目自動標「已修改」 */
  async autoFix(s,qs,v,by){const set=new Set(qs);const hit=[];this.mine(s).forEach(m=>{if(m.closed||m.mode!=="each")return;(m.items||[]).forEach(i=>{if(set.has(i.k)&&!this.itemDone(s,m,i.k))hit.push([m.id,i.k]);});});if(!hit.length)return 0;
    await this.mutSt(s,cur=>{hit.forEach(([id,k])=>{const x=cur.m[id]=cur.m[id]||{};x.it=x.it||{};if(!x.it[k])x.it[k]={st:"fix",by,at:Date.now(),v,auto:true};});});return hit.length;},
  changed(){this.o.onChange&&this.o.onChange();},
  /* ── 船上畫面 ── */
  bannerHtml(s){const P=this.pending(s);if(!P.length)return "";const ks=[...new Set([].concat(...P.map(m=>(m.items||[]).map(i=>i.k))))];
    return `<div class="hm-ban">📢 <b>公司提醒 ${P.length} 則待確認</b>：${this.esc(P[0].src||P[0].head||"").slice(0,40)}${ks.length?`（${this.esc(ks.slice(0,5).join("、"))}${ks.length>5?"…":""}）`:""}<span class="sp"></span><button type="button" class="btn o sm" onclick="${this.o.goMemo}">去確認</button></div>`;},
  cardHtml(s,m){const e=x=>this.esc(x),st=this.stOf(s,m.id),can=this.o.canWrite(),dn=this.done(s,m);
    const itH=(m.items||[]).map(i=>{const x=(st.it||{})[i.k];return `<div class="hm-it"><span class="qn">${e(i.k)}</span><div><b>${e(this.o.qTitle?this.o.qTitle(i.k)||"":"")}</b><div>${e(i.t)}</div>${this.o.cur?`<div class="hint">本船現在：${this.o.cur(i.k)}</div>`:""}</div>
      <div class="hm-r">${x&&x.st?`<span class="hm-st ${x.st}">${e(this.stTxt(x))}</span><div class="hint">${e(x.by||"")} ${e(this.d(x.at))}${x.auto?"（送出時自動）":""}</div>${can&&!m.closed?`<a class="hint" style="cursor:pointer" onclick="HM.setItem('${s}','${m.id}','${e(i.k)}','')">改回</a>`:""}`
        :m.mode==="each"&&can&&!m.closed?`<div class="hm-acts"><button type="button" class="btn sm g" onclick="HM.setItem('${s}','${m.id}','${e(i.k)}','ok')">✔ 本船正確</button><button type="button" class="btn sm" onclick="HM.setItem('${s}','${m.id}','${e(i.k)}','na')">不適用</button>${this.o.goEdit?`<button type="button" class="btn sm" onclick="${this.o.goEdit}('${e(i.k)}')">✏️ 去改</button>`:""}</div>`:""}</div></div>`;}).join("");
    return `<div class="hm-card ${dn?"done":""} ${m.closed?"closed":""}"><div class="hm-mt"><span class="hm-tag">📢 公司提醒</span>${e(m.by||"")}・${e(this.d(m.at))}${m.src?`・來源：${e(m.src)}`:""}${m.due?`・期限 ${e(m.due)}`:""}${m.closed?'<span class="hm-st na">已結案</span>':dn?'<span class="hm-st ok">✔ 本船已處理</span>':'<span class="hm-st w">待確認</span>'}</div>
      ${m.head?`<div class="hm-hd">${e(m.head)}</div>`:""}${itH}
      ${m.mode!=="each"?`<div class="hm-foot">${st.ack?`<span class="hm-st ok">✔ 已閱讀確認</span> <span class="hint">${e(st.ack.by||"")} ${e(this.d(st.ack.at))}</span>`:can&&!m.closed?`<button type="button" class="btn p" onclick="HM.ack('${s}','${m.id}')">✔ 已閱讀確認</button> <span class="hint">看完、確認本船這幾題（需要的話已修改）後按這裡；船型不同不適用也按這裡</span>`:""}</div>`
        :`<div class="hm-foot hint">每題按「本船正確」「不適用」，或在編輯器改完「📤 送出公司」（會自動標已修改）。全部處理完就不會再出現在最上面。</div>`}</div>`;},
  listHtml(s){const L=this.mine(s);if(!L.length)return '<div class="empty">目前沒有公司提醒</div>';const P=L.filter(m=>!m.closed&&!this.done(s,m)),D=L.filter(m=>m.closed||this.done(s,m));
    return P.map(m=>this.cardHtml(s,m)).join("")+(D.length?`<details class="hm-old" ${P.length?"":"open"}><summary>已處理／已結案 ${D.length} 則</summary>${D.map(m=>this.cardHtml(s,m)).join("")}</details>`:"");},
  /* 題目下面的小框：跟這題有關的提醒（處理完、結案都還顯示，當參考） */
  qHtml(s,k){const e=x=>this.esc(x);const L=[];this.mine(s).forEach(m=>(m.items||[]).forEach(i=>{if(i.k===k||String(k).startsWith(i.k+".")||String(i.k).startsWith(k+"."))L.push([m,i]);}));if(!L.length)return "";
    return L.map(([m,i])=>{const x=(this.stOf(s,m.id).it||{})[i.k];const dn=x&&x.st||this.stOf(s,m.id).ack;return `<div class="hm-q">📢 <b>公司提醒</b>${m.src?`（${e(m.src)}）`:""}：${e(i.t)}${dn?` <span class="hint">✔ 本船已確認</span>`:""}</div>`;}).join("");},
  /* ── 公司畫面：進度、新增／編輯、結案 ── */
  progress(m){const ships=this.shipsOf(m);const rows=m.mode==="each"?(m.items||[]).map(i=>({k:i.k,c:ships.map(s=>{const st=this.stOf(s,m.id);const x=(st.it||{})[i.k];return x&&x.st?x.st:st.ack?"ok":st.seen?"w":"un";})})):[{k:"確認",c:ships.map(s=>{const st=this.stOf(s,m.id);return st.ack?"ok":st.seen?"w":"un";})}];
    const left=ships.filter(s=>!this.done(s,m));return {ships,rows,left};},
  coCard(m){const e=x=>this.esc(x),p=this.progress(m),lab={ok:"✔",fix:"改",na:"—",w:"待",un:"未讀"},can=this.o.canWrite();
    return `<div class="card hm-co ${m.closed?"closed":""}"><h2>📢 ${e(m.src||"船隊提醒")} <span class="hint" style="font-weight:400">${e(m.by||"")}・${e(this.d(m.at))}・對象：${e(this.toTxt(m))}・${m.mode==="each"?"每題確認":"確認訊息"}${m.due?`・期限 ${e(m.due)}${this.expired(m)?"（已過期）":""}`:""}</span>${m.closed?'<span class="hm-st na">已結案</span>':""}
      <span class="x">${can?`<button class="btn sm" onclick="HMCo.edit('${m.id}')">✎ 編輯</button>${m.closed?`<button class="btn sm" onclick="HMCo.close('${m.id}',false)">重新開啟</button>`:`<button class="btn sm" onclick="HMCo.close('${m.id}',true)">結案</button>`}`:""}<button class="btn sm" onclick="HMCo.copy('${m.id}')">📋 複製給未處理的船</button></span></h2>
      ${m.head?`<div style="margin-bottom:6px;white-space:pre-wrap;line-height:1.7">${e(m.head)}</div>`:""}${(m.items||[]).map(i=>`<div class="hm-it co"><span class="qn">${e(i.k)}</span><div>${e(i.t)}</div></div>`).join("")}
      <div style="overflow-x:auto;margin-top:8px"><table class="hm-pg"><thead><tr><th></th>${p.ships.map(s=>`<th>${s}</th>`).join("")}</tr></thead><tbody>${p.rows.map(r=>`<tr><td class="qn">${e(r.k)}</td>${r.c.map(c=>`<td><span class="hm-p ${c}">${lab[c]}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <div class="hint" style="margin-top:4px">✔ 確認／本船正確・改＝已修改送出・—＝不適用・待＝看過還沒處理・未讀＝還沒打開。${p.left.length?`還沒處理完：<b>${e(p.left.join("、"))}</b>`:"✅ 對象船全部處理完"}</div></div>`;}
};
/* 公司端（hvpq.html 用）：新增／編輯表單 */
const HMCo={
  async save(fn,msg){const o=HM.o;try{const cur=await o.get("hvpq_memo")||{};if(!Array.isArray(cur.list))cur.list=[];if(fn(cur.list)===false)return false;await o.set("hvpq_memo",cur);HM.memo=cur;o.toast(msg);HM.changed();return true;}catch(e){o.toast("⚠ 沒有存進雲端："+e.message,true);return false;}},
  close(id,c){const by=HM.o.who();this.save(L=>{const m=L.find(x=>x.id===id);if(!m)return false;m.closed=c;if(c){m.closedAt=Date.now();m.closedBy=by;}},c?"✓ 已結案（船上橫幅收起，題目下面的內容保留）":"✓ 已重新開啟");},
  copy(id){const m=HM.memo.list.find(x=>x.id===id);if(!m)return;const p=HM.progress(m);
    const t=`【HVPQ 公司提醒】${m.src?m.src+"\n":""}${m.head||""}\n\n${(m.items||[]).map(i=>`${i.k}：${i.t}`).join("\n")}\n\n請至船上平台「🧰 HVPQ 工具 → 📢 公司提醒」確認${m.due?`（期限 ${m.due}）`:""}。${p.left.length?`\n尚未確認：${p.left.join("、")}`:""}`;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>HM.o.toast("📋 已複製，可以貼到 E-mail／LINE／WeChat"),()=>{prompt("請複製以下文字：",t);});},
  /* pre＝預先帶入（例如從常見缺失帶題號、來源）。2026-12-04：有 o.side 就開右邊分割畫面，欄位由上而下 ①～⑥ 依序填 */
  edit(id,pre){const o=HM.o,e=x=>HM.esc(x);if(!o.canWrite()){o.toast("⚠ 限海技人員登入",true);return;}const m=id?JSON.parse(JSON.stringify(HM.memo.list.find(x=>x.id===id)||{})):Object.assign({mode:"ack",to:{all:false,groups:[],ships:[]},items:[{k:"",t:""}]},pre||{});
    if(!m.items||!m.items.length)m.items=[{k:"",t:""}];const t=m.to||{groups:[],ships:[]};const G=HM.groups();
    const row=(i,n)=>`<div class="hm-er" data-n="${n}"><input class="hm-k" placeholder="題號，例：9.15.1" value="${e(i.k||"")}"><button type="button" class="btn sm" data-rm title="刪除這題">✕</button><textarea class="hm-t" rows="3" placeholder="這題要注意什麼（會顯示在船上該題下面）">${e(i.t||"")}</textarea></div>`;
    const st=(n,title,hint,body)=>`<div class="hm-step"><div class="hm-sh"><span class="hm-sn">${n}</span><b>${title}</b>${hint?`<span class="hint">${hint}</span>`:""}</div>${body}</div>`;
    const html=`<div class="hm-form">`
      +st(1,"來源","這則提醒是從哪裡來的",`<input id="hmSrc" value="${e(m.src||"")}" placeholder="例：F29 2026/12/01 SIRE 缺失">`)
      +st(2,"說明（整則）","船上會先看到這段",`<textarea id="hmHead" rows="4" placeholder="例：請各輪確認以下項目是否正確，如需修改，修改後傳給海技組負責經辦更新 OCIMF 網站，謝謝。">${e(m.head||"")}</textarea>`)
      +st(3,"逐題內容","可以不填；一題一格",`<div id="hmRows">${m.items.map(row).join("")}</div><button type="button" class="btn sm" id="hmAdd">＋ 加一題</button>`)
      +st(4,"給哪些船","可複選船組，或直接勾船",`<div class="hm-to"><label><input type="checkbox" id="hmAll" ${t.all?"checked":""}> <b>全部船</b></label></div>
        <div class="hm-sub">船組</div><div class="hm-to">${G.map(g=>`<label><input type="checkbox" class="hmG" value="${g.id}" ${(t.groups||[]).includes(g.id)?"checked":""}> ${e(g.label)}</label>`).join("")}</div>
        <div class="hm-sub">或指定船</div><div class="hm-to">${[].concat(...G.map(g=>g.ships)).map(s=>`<label><input type="checkbox" class="hmS" value="${s}" ${(t.ships||[]).includes(s)?"checked":""}> ${s}</label>`).join("")}</div>
        <div class="hint" id="hmCnt" style="margin-top:4px"></div>`)
      +st(5,"船上怎麼確認","",`<div class="hm-to col"><label><input type="radio" name="hmMode" value="ack" ${m.mode!=="each"?"checked":""}> 確認訊息就好（按一次「已閱讀確認」，船型不同也適用）</label><label><input type="radio" name="hmMode" value="each" ${m.mode==="each"?"checked":""}> 每題各自確認（本船正確／不適用／改完送出）</label></div>`)
      +st(6,"期限","選填；過了期限船上就不再提醒",`<input type="date" id="hmDue" value="${e(m.due||"")}" style="max-width:200px">`)
      +`</div>`;
    const doSave=async()=>{
      const items=[...document.querySelectorAll("#hmRows .hm-er")].map(r=>({k:r.querySelector(".hm-k").value.trim().replace(/^q/i,""),t:r.querySelector(".hm-t").value.trim()})).filter(x=>x.k||x.t);
      if(items.some(x=>!x.k||!/^\d+(\.\d+)+$/.test(x.k))){o.toast("⚠ ③ 逐題內容的題號要填，例如 9.15.1",true);return false;}
      const to={all:document.getElementById("hmAll").checked,groups:[...document.querySelectorAll(".hmG:checked")].map(x=>x.value),ships:[...document.querySelectorAll(".hmS:checked")].map(x=>x.value)};
      const head=document.getElementById("hmHead").value.trim(),src=document.getElementById("hmSrc").value.trim();
      if(!head&&!items.length){o.toast("⚠ 請寫 ② 說明或 ③ 逐題內容",true);return false;}if(!to.all&&!to.groups.length&&!to.ships.length){o.toast("⚠ 請在 ④ 選給哪些船",true);return false;}
      const mode=(document.querySelector('input[name="hmMode"]:checked')||{}).value||"ack",due=document.getElementById("hmDue").value;const by=o.who();
      const nm={src,head,items,to,mode,due};const n=HM.shipsOf(nm).length;
      return await HMCo.save(L=>{if(id){const x=L.find(y=>y.id===id);if(!x)return false;Object.assign(x,nm,{editedBy:by,editedAt:Date.now()});}else L.unshift(Object.assign({id:HM.nid(),by,at:Date.now()},nm));},id?"✓ 已更新":`✓ 已發布給 ${n} 艘船，船上平台馬上看得到`);};
    const title=id?"✎ 編輯船隊提醒":"📢 新增船隊提醒";let md=null;
    if(o.side){o.side.open(title,html+`<div class="hm-sfoot"><button type="button" class="btn" id="hmCancel">取消</button><button type="button" class="btn o" id="hmOk">${id?"儲存":"📢 發布"}</button></div>`);
      document.getElementById("hmCancel").onclick=()=>o.side.close();
      const ok=document.getElementById("hmOk");ok.onclick=async()=>{ok.disabled=true;let r=false;try{r=await doSave();}catch(x){o.toast("⚠ "+x.message,true);}if(r===false){ok.disabled=false;return;}o.side.close();};}
    else md=o.modal(title,html,doSave,id?"儲存":"發布");
    const rows=document.getElementById("hmRows");const bind=()=>rows.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{b.closest(".hm-er").remove();});bind();
    document.getElementById("hmAdd").onclick=()=>{rows.insertAdjacentHTML("beforeend",row({k:"",t:""},Date.now()));bind();const ks=rows.querySelectorAll(".hm-k");if(ks.length)ks[ks.length-1].focus();};
    /* ④ 即時顯示會發給幾艘船 */
    const cnt=()=>{const el=document.getElementById("hmCnt");if(!el)return;const to={all:document.getElementById("hmAll").checked,groups:[...document.querySelectorAll(".hmG:checked")].map(x=>x.value),ships:[...document.querySelectorAll(".hmS:checked")].map(x=>x.value)};const L=HM.shipsOf({to});el.innerHTML=L.length?`會發給 <b>${L.length}</b> 艘：${L.join("、")}`:'<span style="color:#b33a2b">還沒選船</span>';};
    document.querySelectorAll("#hmAll,.hmG,.hmS").forEach(x=>x.addEventListener("change",cnt));cnt();
    return md;}
};
/* 共用樣式 */
(function(){if(document.getElementById("hmCss"))return;const st=document.createElement("style");st.id="hmCss";st.textContent=`
.hm-ban{background:#fff7ef;border:1px solid #f0c9a0;border-left:5px solid #d97a2b;border-radius:10px;padding:9px 12px;margin-bottom:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.hm-ban b{color:#8a4210}.hm-ban .sp{flex:1}
.hm-card{border:1px solid #f0dcc8;background:#fffaf5;border-radius:10px;padding:10px 12px;margin-bottom:10px}.hm-card.done,.hm-card.closed{background:#f7faf8;border-color:#d6e8db}
.hm-mt{font-size:12px;color:#6b7a88;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.hm-tag{background:#fff1e0;color:#8a4210;border:1px solid #f0c9a0;border-radius:9px;padding:0 7px}
.hm-hd{font-weight:700;margin:6px 0;white-space:pre-wrap}
.hm-it{border-top:1px dashed #f0dcc8;padding:8px 0;display:grid;grid-template-columns:72px 1fr auto;gap:8px;align-items:start;font-size:13.5px}.hm-it.co{grid-template-columns:72px 1fr}
.hm-it .qn{font-family:Consolas,monospace;color:#1a4c75;font-weight:700}.hm-r{text-align:right}.hm-acts{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}
.hm-st{font-size:12px;border-radius:10px;padding:1px 8px;white-space:nowrap}.hm-st.ok{background:#e2f3e6;color:#2d7a3e}.hm-st.fix{background:#e3edf7;color:#1a4c75}.hm-st.na{background:#eef1f4;color:#6b7a88}.hm-st.w{background:#fdf1e6;color:#a85a1a}
.hm-foot{border-top:1px dashed #f0dcc8;padding-top:8px;margin-top:4px}
.hm-old summary{cursor:pointer;color:#1a4c75;font-weight:700;padding:6px 0}
.hm-q{background:#fff7ef;border-left:3px solid #d97a2b;padding:5px 9px;border-radius:6px;font-size:12.5px;margin:4px 0;line-height:1.6}
.hm-pg th,.hm-pg td{text-align:center;padding:3px 2px;font-size:12px;white-space:nowrap}.hm-pg td.qn{text-align:left;font-family:Consolas,monospace;color:#1a4c75;font-weight:700}
.hm-p{display:inline-block;min-width:30px;border-radius:5px;padding:1px 3px;font-size:11px}.hm-p.ok{background:#e2f3e6;color:#2d7a3e}.hm-p.fix{background:#e3edf7;color:#1a4c75}.hm-p.na{background:#eef1f4;color:#6b7a88}.hm-p.w{background:#fdf1e6;color:#a85a1a}.hm-p.un{background:#f1f4f7;color:#9aa8b4}
.hm-co.closed{opacity:.75}
.hm-er{display:grid;grid-template-columns:150px auto 1fr;gap:6px;margin-bottom:10px;align-items:start;padding-bottom:8px;border-bottom:1px dashed #e3e8ee}.hm-er .hm-t{grid-column:1/-1;width:100%}.hm-form{display:flex;flex-direction:column;gap:12px}.hm-step{border:1px solid #e3e8ee;border-radius:10px;padding:10px 12px;background:#fff}.hm-step input:not([type=checkbox]):not([type=radio]),.hm-step textarea{width:100%;box-sizing:border-box}.hm-sh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px;color:#1a4c75}.hm-sh .hint{font-weight:400}.hm-sn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#1a4c75;color:#fff;font-size:12px;font-weight:700;flex:0 0 auto}.hm-sub{font-size:12px;color:#6b7a88;margin:8px 0 3px}.hm-to.col{flex-direction:column;gap:6px}.hm-sfoot{position:sticky;bottom:-12px;background:#fff;border-top:1px solid #e3e8ee;margin:12px -16px -12px;padding:10px 16px;display:flex;gap:8px;justify-content:flex-end}.hm-to{display:flex;gap:4px 14px;flex-wrap:wrap}.hm-to label{font-weight:400!important;display:inline-flex!important;gap:4px;align-items:center;margin:0!important;font-size:13px}
@media(max-width:699px){.hm-it{grid-template-columns:1fr}.hm-r{text-align:left}.hm-acts{justify-content:flex-start}.hm-er{grid-template-columns:1fr auto}}`;document.head.appendChild(st);})();
