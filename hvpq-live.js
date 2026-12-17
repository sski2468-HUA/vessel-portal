/* ════════ HVPQ 線上更新：船岸共用（2026-12-04）════════
   主系統 hvpq.html（side:"co"）與船上平台 hvpq-ship.html（side:"ship"）都載入本檔；兩個 repo 各放一份，內容要一致。
   雲端 app_db：
     hvpq_sub_<船>   {list:[{v,at,rank,name,note,file:{name,url,path},base:{name,url},chg:[{id,n,q,t,o,v}],st:"new"|"ok"|"ret",by,byAt,adv,revOf,redone,imo}]}
                     船上每按一次「📤 送出公司」就多一版（新的在前）；公司 ✅ 確認／↩ 退回
     hvpq_chat_<船>  {msgs:[{id,k,side:"ship"|"co",adv,by,text,at,seen:{ship,co},done,auto,doneBy,doneAt,doneV,wd}]}
                     船岸對話；adv=true 是督導「建議事項」（船上該題下面一定顯示，船上改了該題送出就自動變已處理）
     hvpq_draft_<船> {base:{name,url,src,at,v},edits:{欄位id:值},at,by,n}  船上編輯器草稿（公司看得到）
     hvpq_live_<船>  {v,label,at,by,okAt,file,map:{PDF題號:答案}}  同型船對照「🔄 更新」套用的已確認船上版
   k（題號）＝HVPQ 題號（例 9.6.6，跟編輯器 q.n 一樣）；k="" 是整份 HVPQ。
   每次寫入都先抓雲端最新再改（read-modify-write），不會蓋掉別人剛寫的。 */
const HL={o:null,subs:{},chat:{},cur:null,_poll:null,
  CIR:"①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳",
  /* o：{side,api(path),get(k),set(k,payload),who()→名字或""，needWho()→Promise<名字|null>，canWrite()，qTitle(k)，qOptions()→[[k,t]]，onChange(ship)，toast(msg,err)} */
  init(o){this.o=o;this.css();if(!document.getElementById("hlChat")){const d=document.createElement("div");d.id="hlChat";document.body.appendChild(d);}
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&this.cur&&!document.querySelector(".modal"))this.close();});},
  esc(s){return String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));},
  t(ms){if(!ms)return "";const d=new Date(ms),p=n=>String(n).padStart(2,"0");return `${d.getFullYear()!==new Date().getFullYear()?d.getFullYear()+"/":""}${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;},
  cir(n){return n>=1&&n<=20?this.CIR[n-1]:"("+n+")";},
  /* ── 讀取 ── */
  async load(ships){if(!ships.length)return;const ks=[];ships.forEach(s=>{ks.push("hvpq_sub_"+s,"hvpq_chat_"+s);});
    const rows=await this.o.api(`app_db?select=k,payload&k=in.(${ks.map(encodeURIComponent).join(",")})`)||[];
    ships.forEach(s=>{this.subs[s]={list:[]};this.chat[s]={msgs:[]};});
    rows.forEach(r=>{if(r.k.startsWith("hvpq_sub_"))this.subs[r.k.slice(9)]=r.payload&&Array.isArray(r.payload.list)?r.payload:{list:[]};else if(r.k.startsWith("hvpq_chat_"))this.chat[r.k.slice(10)]=r.payload&&Array.isArray(r.payload.msgs)?r.payload:{msgs:[]};});},
  /* 2026-12-08 只讀送出紀錄（船上平台讀姊妹船的「送出中」用，不讀別船的對話） */
  async loadSubs(ships){if(!ships.length)return;const rows=await this.o.api(`app_db?select=k,payload&k=in.(${ships.map(s=>encodeURIComponent("hvpq_sub_"+s)).join(",")})`)||[];
    ships.forEach(s=>{this.subs[s]={list:[]};});rows.forEach(r=>{this.subs[r.k.slice(9)]=r.payload&&Array.isArray(r.payload.list)?r.payload:{list:[]};});},
  /* 定時重抓（預設 60 秒），有變才通知畫面更新 */
  poll(ships,ms){clearInterval(this._poll);this._poll=setInterval(async()=>{if(document.hidden)return;const before=JSON.stringify([ships.map(s=>this.subs[s]),ships.map(s=>this.chat[s])]);
      try{await this.load(ships);}catch(e){return;}if(JSON.stringify([ships.map(s=>this.subs[s]),ships.map(s=>this.chat[s])])!==before){ships.forEach(s=>this.o.onChange&&this.o.onChange(s));if(this.cur)this.paint();}},ms||60000);},
  subsOf(s){return ((this.subs[s]||{}).list||[]).slice().sort((a,b)=>(b.v||0)-(a.v||0));},
  sub(s,v){return this.subsOf(s).find(x=>x.v===v)||null;},
  msgs(s){return ((this.chat[s]||{}).msgs||[]);},
  /* 版本名稱＝送出日期＋當天第幾次（例 12/04 ②），不是今年就加年份 */
  VL(s,x){if(!x)return "";const d=new Date(x.at),day=d.toDateString(),p=n=>String(n).padStart(2,"0");const nth=this.subsOf(s).filter(y=>new Date(y.at).toDateString()===day&&(y.v||0)<=(x.v||0)).length||1;
    const md=p(d.getMonth()+1)+"/"+p(d.getDate());return (d.getFullYear()===new Date().getFullYear()?md:d.getFullYear()+"/"+md)+" "+this.cir(nth);},
  VLn(s,v){return this.VL(s,this.sub(s,v));},
  nextVL(s){const d=new Date(),day=d.toDateString(),p=n=>String(n).padStart(2,"0");return p(d.getMonth()+1)+"/"+p(d.getDate())+" "+this.cir(this.subsOf(s).filter(y=>new Date(y.at).toDateString()===day).length+1);},
  /* 2026-12-08 流程改成以 OCIMF PDF 為準：new 等海技審核 → ok 海技已上傳 OCIMF 網站 → done 更新後的 PDF 已含（自動核對） */
  ST(x){return x.st==="done"?'<span class="hl-tag ok">✓ 已生效（更新後的 PDF 已含）</span>':x.st==="ok"?'<span class="hl-tag b">✔ 已上傳 OCIMF，等更新後的 PDF</span>':x.st==="ret"?'<span class="hl-tag r">↩ 公司退回</span>':'<span class="hl-tag new">⏳ 等海技審核／上傳 OCIMF</span>';},
  latestOk(s){return this.subsOf(s).find(x=>x.st==="ok")||null;},
  retOpen(s){return this.subsOf(s).find(x=>x.st==="ret"&&!x.redone)||null;},
  /* ── 對話／建議事項 ── */
  /* 2026-12-04 使用者：只留建議事項，不用對話（用 LINE／WeChat）→ 新訊息只算建議事項（船上：新的建議；公司：船上處理完的） */
  isNew(m,side){if(!m.adv||m.wd)return false;return side==="ship"?m.side!=="ship"&&!(m.seen||{}).ship:!!m.done&&(m.seen||{}).co===false;},
  unread(s,side){side=side||this.o.side;return this.msgs(s).filter(m=>this.isNew(m,side)).length;},
  advList(s,k){return this.msgs(s).filter(m=>m.adv&&!m.wd&&(k==null||m.k===k));},
  advKeys(s){return [...new Set(this.advList(s).filter(m=>m.k&&!m.done).map(m=>m.k))];},
  doneTxt(s,a){return a.auto?`隨 ${this.VLn(s,a.doneV)||"送出"} 自動處理`:`船上已處理 ${this.t(a.doneAt)}`;},
  /* 題目下面的建議事項：船上只顯示待處理的（處理完就消失）；公司待處理＋已處理（綠色）都顯示 */
  advHtml(s,k,side){side=side||this.o.side;const L=this.advList(s,k).filter(a=>side!=="ship"||!a.done);if(!L.length)return "";const e=x=>this.esc(x);
    return `<div class="hl-advl">${L.map(a=>`<div class="hl-adv ${a.done?"done":""}">${a.done?"✔":"📌"} 督導建議事項（${e(this.t(a.at))}${a.by?" "+e(a.by):""}）：${e(a.text)}${a.done?`　<b>${e(this.doneTxt(s,a))}</b>`:""}${side==="ship"&&this.o.canWrite()?`　<a onclick="HL.advDone('${s}','${a.id}')">✔ 已處理</a>`:""}</div>`).join("")}</div>`;},
  chatBtn(s,k,label){const L=this.advList(s,k).filter(m=>!m.done),u=L.filter(m=>this.isNew(m,this.o.side)).length;if(!L.length)return "";label="📌 建議";
    return `<button type="button" class="btn sm" onclick="HL.open('${s}','${this.esc(k)}')">${label||"💬"}${L.length?` ${L.length}`:""}${u?`<span class="hl-badge">${u}</span>`:""}</button>`;},
  /* 雲端 read-modify-write：fn(cur) 回傳 false＝不用寫 */
  async mut(s,fn){const cur=await this.o.get("hvpq_chat_"+s)||{};if(!Array.isArray(cur.msgs))cur.msgs=[];const r=fn(cur);this.chat[s]=cur;if(r===false)return cur;await this.o.set("hvpq_chat_"+s,cur);this.chat[s]=cur;return cur;},
  async mutSub(s,fn){const cur=await this.o.get("hvpq_sub_"+s)||{};if(!Array.isArray(cur.list))cur.list=[];const r=fn(cur);this.subs[s]=cur;if(r===false)return cur;await this.o.set("hvpq_sub_"+s,cur);this.subs[s]=cur;return cur;},
  nid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);},
  async post(s,k,text,adv,by){const side=this.o.side;const m={id:this.nid(),k:k||"",side,by,text,at:Date.now(),seen:{[side]:true}};if(adv)m.adv=true;await this.mut(s,cur=>{cur.msgs.push(m);});return m;},
  async advDone(s,id){if(!this.o.canWrite()){this.o.toast("預覽模式不會寫入");return;}const by=await this.o.needWho();if(!by)return;let st=false;
    try{await this.mut(s,cur=>{const m=cur.msgs.find(x=>String(x.id)===String(id));if(!m)return false;m.done=!m.done;st=m.done;if(m.done){m.doneBy=by;m.doneAt=Date.now();m.auto=false;}else{delete m.doneBy;delete m.doneAt;delete m.auto;delete m.doneV;}m.seen=Object.assign({},m.seen,{co:false});});
      this.o.toast(st?"✔ 已標為處理完成，督導那邊會看到":"已改回待處理");this.changed(s);}catch(e){this.o.toast("⚠ 沒有存進雲端："+e.message,true);}},
  async advWd(s,id){try{await this.mut(s,cur=>{const m=cur.msgs.find(x=>String(x.id)===String(id));if(!m)return false;m.wd=true;m.wdAt=Date.now();});this.o.toast("已撤回這則建議事項（船上不再顯示）");this.changed(s);}catch(e){this.o.toast("⚠ "+e.message,true);}},
  /* 船上送出時：有改到的題目，待處理的建議事項自動標「已處理」 */
  async autoDone(s,keys,v,by){const set=new Set(keys);let n=0;await this.mut(s,cur=>{cur.msgs.forEach(m=>{if(m.adv&&!m.wd&&!m.done&&m.k&&set.has(m.k)){Object.assign(m,{done:true,auto:true,doneBy:by,doneAt:Date.now(),doneV:v});m.seen=Object.assign({},m.seen,{co:false});n++;}});if(!n)return false;});return n;},
  async markSeen(s,f){const side=this.o.side;const hit=m=>this.isNew(m,side)&&(f==="all"||m.k===f);if(!this.msgs(s).some(hit)||!this.o.canWrite())return;
    try{await this.mut(s,cur=>{let n=0;cur.msgs.forEach(m=>{if(hit(m)){m.seen=Object.assign({},m.seen,{[side]:true});n++;}});if(!n)return false;});this.changed(s,true);}catch(e){}},
  changed(s,quiet){if(this.cur&&this.cur.s===s)this.paint();this.o.onChange&&this.o.onChange(s,quiet);},
  /* ── 💬 船岸溝通視窗：上＝📌 建議事項、下＝💬 對話・補充說明，中間可上下拖拉 ── */
  async open(s,k,focus){this.cur={s,f:k||"all",focus:focus||""};this.paint();try{await this.load([s]);}catch(e){}if(!this.cur||this.cur.s!==s)return;this.paint();this.markSeen(s,this.cur.f);},
  close(){this.cur=null;const el=document.getElementById("hlChat");if(el)el.classList.remove("on");},
  advH(){try{return +localStorage.getItem("hvpq_chat_advh")||0;}catch(e){return 0;}},
  bindSplit(el){const sp=el.querySelector(".hl-split"),adv=el.querySelector(".hl-adv-sec");if(!sp||!adv)return;let h=this.advH();
    const apply=()=>{if(h){adv.style.flex="none";adv.style.height=h+"px";}else{adv.style.flex="";adv.style.height="";}};apply();
    sp.onpointerdown=e=>{e.preventDefault();try{sp.setPointerCapture(e.pointerId);}catch(x){}sp.classList.add("on");const y0=e.clientY,h0=adv.getBoundingClientRect().height;const max=el.getBoundingClientRect().bottom-adv.getBoundingClientRect().top-170;
      sp.onpointermove=ev=>{h=Math.round(Math.max(90,Math.min(max,h0+ev.clientY-y0)));apply();};
      sp.onpointerup=()=>{sp.onpointermove=null;sp.onpointerup=null;sp.classList.remove("on");try{localStorage.setItem("hvpq_chat_advh",h);}catch(x){}};};
    sp.ondblclick=()=>{h=0;try{localStorage.removeItem("hvpq_chat_advh");}catch(x){}apply();};},
  paint(){const c=this.cur;if(!c)return;const el=document.getElementById("hlChat");el.classList.add("on");const e=x=>this.esc(x),side=this.o.side,s=c.s,canW=this.o.canWrite();
    const inK=m=>c.f==="all"||m.k===c.f;
    const talk=this.msgs(s).filter(m=>!m.adv&&!m.wd&&inK(m)).sort((a,b)=>a.at-b.at);
    const advs=this.advList(s).filter(inK).sort((a,b)=>(!!a.done-!!b.done)||a.at-b.at);
    const ks=[...new Set(this.advList(s).filter(m=>m.k).map(m=>m.k).concat(c.f!=="all"?[c.f]:[]))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
    const nPend=advs.filter(a=>!a.done).length,nDone=advs.length-nPend;
    const qc=k=>`<span class="hl-qc" data-k="${e(k||"all")}">${k?e(k):"整份"}</span>`;
    const adCard=a=>`<div class="hl-ad ${a.done?"done":""}"><div class="mt">${qc(a.k)}<b>🏢 ${e(a.by)}</b><span>${e(this.t(a.at))}</span>${a.done?`<span class="hl-tag ok">✔ ${e(this.doneTxt(s,a))}</span>`:'<span class="hl-tag r">待處理</span>'}</div><div class="tx">${e(a.text)}</div>
      ${canW?`<div class="row">${side==="ship"?`<button class="btn sm" data-done="${e(a.id)}">${a.done?"↺ 改回待處理":"✔ 已處理"}</button>`:`${a.done?"":`<button class="btn sm" data-wd="${e(a.id)}">撤回</button>`}`}</div>`:""}</div>`;
    const qt=c.f!=="all"?(this.o.qTitle(c.f)||""):"";
    el.innerHTML=`<div class="hl-h"><b>📌 ${e(s)} 督導建議事項</b><span class="sub">${side==="ship"?"公司督導寫給本船":"寫給船上"}</span><button type="button" data-x>✕</button></div>
      <div class="hl-f"><span class="hint">看：</span><select id="hlF"><option value="all">全部題目</option>${ks.map(k=>`<option value="${e(k)}" ${c.f===k?"selected":""}>${e(k)}（${this.advList(s,k).length}）</option>`).join("")}</select>${c.f!=="all"?`<span class="hl-q"><b>${e(c.f)}</b> ${e(qt)}</span>`:""}</div>
      <div class="hl-sec hl-adv-sec"><div class="hl-st">📌 建議事項 <span class="hint">（待處理 ${nPend}${nDone?`／已處理 ${nDone}`:""}）</span></div>
        <div class="hl-al">${advs.filter(a=>!a.done).map(adCard).join("")||`<div class="hl-day">${side==="ship"?"目前沒有待處理的建議事項 👍":"沒有待處理的建議事項"}</div>`}
          ${nDone?`<details class="hl-done"><summary>✔ 已處理 ${nDone} 則（點開看）</summary>${advs.filter(a=>a.done).map(adCard).join("")}</details>`:""}</div>
        ${side==="co"&&canW?`<div class="hl-i adv"><div class="row"><span class="hint">題號</span><input id="hlAK" list="hlAKL" value="${c.f!=="all"?e(c.f):""}" placeholder="空白＝整份 HVPQ" style="width:150px"><datalist id="hlAKL">${(this.o.qOptions()||[]).map(([k,t])=>`<option value="${e(k)}">${e(String(t||"").slice(0,40))}</option>`).join("")}</datalist></div>
          <textarea id="hlAT" rows="2" placeholder="寫給船上的建議事項（船上該題下面一定會顯示）…"></textarea>
          <div class="row"><span class="hint">寫在這裡就會顯示在船上；船上改了該題送出會自動變已處理</span><span class="sp"></span><button class="btn p sm" id="hlAGo">＋ 加入建議事項</button></div></div>`
        :side==="ship"?`<div class="hl-i adv"><span class="hint">改好該題並「📤 送出公司」，建議事項會自動變已處理；確認原本就對，也可以直接按「✔ 已處理」。</span></div>`:""}</div>
      <div class="hl-foot hint">${side==="ship"?"有問題要問督導，請用 LINE／WeChat 聯絡。":"其他溝通請用 LINE／WeChat。"}</div>`;
    /* 2026-12-04 對話區取消（舊的對話資料保留在 hvpq_chat_，只是不顯示） */
    el.querySelector("[data-x]").onclick=()=>this.close();
    el.querySelector("#hlF").onchange=ev=>{c.f=ev.target.value;this.paint();this.markSeen(s,c.f);};
    el.querySelectorAll(".hl-qc").forEach(x=>x.onclick=()=>{c.f=x.dataset.k;this.paint();this.markSeen(s,c.f);});
    el.querySelectorAll("[data-done]").forEach(x=>x.onclick=()=>this.advDone(s,x.dataset.done));
    el.querySelectorAll("[data-wd]").forEach(x=>x.onclick=()=>this.advWd(s,x.dataset.wd));
    el.querySelectorAll("[data-reply]").forEach(x=>x.onclick=()=>{c.f=x.dataset.reply;c.focus="talk";this.paint();});
    const go=el.querySelector("#hlGo");if(go)go.onclick=async()=>{const t=el.querySelector("#hlT").value.trim();if(!t){this.o.toast("⚠ 請輸入內容",true);return;}const by=await this.o.needWho();if(!by)return;go.disabled=true;
      try{await this.post(s,c.f==="all"?"":c.f,t,false,by);c.focus="talk";this.changed(s);this.o.toast(side==="ship"?"已送出，公司督導會看到":"已送出，船上平台會看到");}catch(err){go.disabled=false;this.o.toast("⚠ 沒有送出："+err.message,true);}};
    const ag=el.querySelector("#hlAGo");if(ag)ag.onclick=async()=>{const t=el.querySelector("#hlAT").value.trim();if(!t){this.o.toast("⚠ 請輸入建議事項",true);return;}const k=el.querySelector("#hlAK").value.trim();const by=await this.o.needWho();if(!by)return;ag.disabled=true;
      try{await this.post(s,k,t,true,by);c.focus="adv";this.changed(s);this.o.toast(`已加入建議事項，船上${k?" "+k+" 這題下面":"工具最上面"}會顯示`);}catch(err){ag.disabled=false;this.o.toast("⚠ 沒有存進雲端："+err.message,true);}};
    if(c.focus==="adv"&&el.querySelector("#hlAT"))el.querySelector("#hlAT").focus();else if(c.focus==="talk"&&el.querySelector("#hlT"))el.querySelector("#hlT").focus();c.focus="";},
  /* ── 共用：.ocimf 上傳到 Storage（內容雜湊當檔名，同一份不重複存） ── */
  async upOcimf(xml){const C=this.o.cloud;const buf=new TextEncoder().encode(xml);const hb=await crypto.subtle.digest("SHA-256",buf);const hash=[...new Uint8Array(hb)].map(b=>b.toString(16).padStart(2,"0")).join("");const path=`hvpq/${hash.slice(0,2)}/${hash}.ocimf`;
    const r=await fetch(`${C.url}/storage/v1/object/defect-photos/${path}`,{method:"POST",headers:{"apikey":C.key,"Authorization":"Bearer "+C.key,"Content-Type":"text/plain;charset=UTF-8","x-upsert":"false"},body:new Blob([buf],{type:"text/plain"})});
    if(!r.ok){const t=await r.text().catch(()=>"");if(!(r.status===409||/exists|duplicate/i.test(t)))throw new Error("HTTP "+r.status+" "+t.slice(0,120));}
    return {url:`${C.url}/storage/v1/object/public/defect-photos/${path}`,path};},
  async fetchText(url){const r=await fetch(url);if(!r.ok)throw new Error("HTTP "+r.status);return r.text();},
  /* 兩份 .ocimf（Ed.parse 的結果）逐欄比較，回傳不一樣的欄位 id（圖表題不比） */
  same(a,b){const emp=x=>!x||(x.cells?!x.cells.some(c=>String(c.v).trim()!==""):String(x.v==null?"":x.v)==="");if(emp(a)&&emp(b))return true;if(emp(a)!==emp(b))return false;
    if(a.cells||b.cells){const m=x=>{const o={};(x.cells||[]).forEach(c=>{if(String(c.v).trim()!=="")o[c.row+"|"+c.col]=String(c.v);});return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));};return m(a)===m(b);}
    return String(a.v)===String(b.v);},
  /* 2026-12-04 同型船怎麼填：列出每個不同的答案＋哪幾艘船填的、哪幾艘空白（原本只寫「同型船多數」，只有 1 艘填也叫多數，會誤會）
     x＝比對項目 {vals,ships,i}（i＝本船在 ships 的位置） */
  sisGroups(x){const NZ=v=>String(v==null?"":v).toLowerCase().replace(/[^a-z0-9.]/g,"").replace(/\.(?!\d)/g,"");const G={},empty=[];
    (x.ships||[]).forEach((s,j)=>{if(j===x.i)return;const v=(x.vals||[])[j];if(!v){empty.push(s);return;}const n=NZ(v);(G[n]=G[n]||{v,s:[]}).s.push(s);});
    return {list:Object.values(G).sort((a,b)=>b.s.length-a.s.length),empty,n:(x.ships||[]).length-(x.i>=0?1:0)};},
  sisTxt(x){const g=this.sisGroups(x);if(!g.list.length)return "同型船也都沒填";
    return g.list.map(y=>`${y.s.join("、")} 填「${y.v}」`).join("；")+(g.empty.length?`；${g.empty.join("、")} 空白`:"");},
  /* 2026-12-04 不一樣的字標橘底：以字詞（空白、逗號、斜線、括號分開）比對，a 裡面 b 沒有的字詞標起來；大小寫不算不同 */
  diffMark(a,b){const e=s=>this.esc(s);a=String(a==null?"":a);b=String(b==null?"":b);if(!a||!b||/ 列/.test(a)||/ 列/.test(b))return e(a);
    const tk=s=>s.split(/(\s+|[,;\/()、，；]+)/).filter(t=>t!=="");const sep=t=>/^(\s+|[,;\/()、，；]+)$/.test(t);const nz=t=>t.toLowerCase();
    const A=tk(a),B=tk(b).filter(t=>!sep(t)).map(nz);const W=A.map((t,i)=>[nz(t),i]).filter(([t,i])=>!sep(A[i]));
    const n=W.length,m=B.length;if(n*m>40000)return e(a);const L=Array.from({length:n+1},()=>new Uint16Array(m+1));
    for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=W[i][0]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
    const keep=new Set();let i=0,j=0;while(i<n&&j<m){if(W[i][0]===B[j]){keep.add(W[i][1]);i++;j++;}else if(L[i+1][j]>=L[i][j+1])i++;else j++;}
    if(!keep.size)return e(a);
    return A.map((t,k)=>sep(t)||keep.has(k)?e(t):`<mark class="hl-df" style="background:#fbd9b6;color:#8a4210;border-radius:3px;padding:0 2px" title="這裡跟另一邊不一樣">${e(t)}</mark>`).join("");},
  /* 本船的值，標出跟同型船（最多艘填的那個答案）不一樣的字 */
  mineHtml(x){const v=(x.vals||[])[x.i];const g=this.sisGroups(x);return g.list.length?this.diffMark(v,g.list[0].v):this.esc(v||"");},
  /* sisTxt 的 HTML 版（同型船的值標出跟本船不一樣的字） */
  sisInline(x){const g=this.sisGroups(x),e=s=>this.esc(s),me=(x.vals||[])[x.i];if(!g.list.length)return "同型船也都沒填";
    return g.list.map(y=>`${e(y.s.join("、"))} 填「${this.diffMark(y.v,me)}」`).join("；")+(g.empty.length?`；${e(g.empty.join("、"))} 空白`:"");},
  sisHtml(x){const g=this.sisGroups(x),e=s=>this.esc(s);if(!g.list.length)return '<span style="color:#8a96a3">同型船也都沒填</span>';const me=(x.vals||[])[x.i];
    return g.list.map(y=>`<div>${this.diffMark(y.v,me)} <small style="color:#5a6b7b;font-weight:700;white-space:nowrap">（${e(y.s.join("、"))}${g.n>1?`，${y.s.length}/${g.n} 艘`:""}）</small></div>`).join("")
      +(g.empty.length?`<div style="color:#8a96a3;font-size:11.5px">空白：${e(g.empty.join("、"))}</div>`:"");},
  diffIds(ix,A,B){const out=[];new Set(Object.keys(A).concat(Object.keys(B))).forEach(id=>{const c=ix.c[id];if(!c||c.type==="diagrameditor"||(A[id]&&A[id].type==="diagrameditor"))return;if(!this.same(A[id],B[id]))out.push(id);});return out;},
  /* 顯示用的值：表格題＝幾列，其他用 Ed.fmtVal（日期 15 July 2010、Yes／No、數字＋單位） */
  disp(Ed,c,r){if(!r)return "";if(r.cells){const n=new Set(r.cells.filter(x=>String(x.v).trim()!=="").map(x=>x.row)).size;return n?n+" 列（表格）":"";}return Ed.fmtVal(c,r);},
  /* ── 同型船對照「🔄 更新」：已確認的船上版 → 跟比對用的 PDF 答案逐題比，意思不同的才記下來（格式差異如 m／mtrs、日期寫法不算） ── */
  liveMap(Ed,P,doc){const pi=Ed.pdfIndex(),map={};const NZ=v=>String(v==null?"":v).toLowerCase().replace(/[^a-z0-9.]/g,"").replace(/\.(?!\d)/g,"");
    doc.order.forEach(k0=>{let k=k0,b=doc.map[k];if(!b||b.n>0)return;const id=pi[String(k).split("~")[0]];if(!id)return;
      /* 2026-12-04 PDF 有些題目答案放在子項「.1」（例：9.12.2 標題空白、9.12.2.1＝Yes），編輯器只有 9.12.2 → 改用 .1 比對、寫回 .1 */
      if(!((b.a0!==undefined?b.a0:b.a)||"")&&doc.map[k+".1"]&&!pi[k+".1"]){k=k+".1";b=doc.map[k];if(!b||b.n>0)return;}const c=Ed.ix.c[id];if(!c||["gridentry","multientry","diagrameditor"].includes(c.type))return;
      const r=P.resp[id];const old=(b.a0!==undefined?b.a0:b.a)||""; /* a0＝PDF 原本的答案（被舊的船上版蓋過也用 PDF 比） */const nv=r&&!r.cells?String(r.v==null?"":r.v):"";let same;
      if(c.type==="date")same=(Ed.iso(old)||NZ(old))===(nv?nv.slice(0,10):"");
      else if(c.type==="decimal"||c.type==="integer"){const m=String(old).replace(/,/g,"").match(/-?\d+(\.\d+)?/);same=(!m&&nv==="")||(!!m&&nv!==""&&Number(m[0])===Number(nv));}
      else same=NZ(old)===NZ(nv);
      if(same)return;let a=nv===""?"":Ed.fmtVal(c,r);
      if((c.type==="decimal"||c.type==="integer")&&nv!==""){const m=String(old).match(/^\s*-?[\d.,]+\s*(.*)$/);a=nv+(m&&m[1]?" "+m[1]:(c.unit?" "+c.unit:""));}
      map[k]=a;});return map;},
  /* ════ 2026-12-08 比對永遠以 OCIMF 網站下載的 PDF 為準（使用者 12/08 決定）════
     船上送出（new）→ 海技「✔ 已上傳 OCIMF 網站」（ok）→ 海技上傳更新後的 PDF 時自動核對：送出的欄位都在更新後的 PDF 裡 → done（已生效）
     比對表不疊任何船上版本；還沒生效的修改只用「送出中 → 新值」標在格子下面 */
  act(x){return !!x&&(x.st==="new"||x.st==="ok");},
  NZv(v){return String(v==null?"":v).toLowerCase().replace(/[^a-z0-9.]/g,"").replace(/\.(?!\d)/g,"");},
  pdfB(doc,n){if(!doc||!doc.map||!n)return null;const m=doc.map;let b=m[n];if(b&&!(b.a||b.n)&&m[n+".1"])b=m[n+".1"];return b||null;},
  /* 送出的值（編輯器顯示格式）跟 PDF 答案是不是同一個：true 一樣／false 不一樣／null PDF 找不到這題 */
  pdfHas(doc,c){const b=this.pdfB(doc,c&&c.n);if(!b)return null;const v=String(c.v==null?"":c.v).trim();
    const rows=v.match(/^(\d+)\s*列/);if(rows)return +rows[1]===(b.n||0);if(b.n>0)return v===""?false:null;
    const a=String(b.a||"").trim();if(!v)return !a;if(!a)return false;const NZ=x=>this.NZv(x);if(NZ(a)===NZ(v))return true;
    const MON=/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i,dt=x=>{x=String(x);if(!MON.test(x)&&!/\d{4}-\d{2}-\d{2}/.test(x))return null;const t=Date.parse(x.replace(/(\d{1,2})[-\/ ]([A-Za-z]{3,})[-\/ ](\d{4})/,"$1 $2 $3"));return isNaN(t)?null:new Date(t).toDateString();};
    {const x=dt(a),y=dt(v);if(x&&y)return x===y;}
    const num=x=>{const m=String(x).replace(/,/g,"").match(/^\s*(-?\d+(?:\.\d+)?)/);return m?Number(m[1]):null;};const x1=num(a),y1=num(v);
    if(x1!==null&&y1!==null&&/^\s*-?[\d.,]+\s*[a-z°%\s.\/³²]*$/i.test(v)&&/^\s*-?[\d.,]+\s*[a-z°%\s.\/³²]*$/i.test(a))return x1===y1;
    return false;},
  /* 還沒生效的修改：PDF 題號 → 最新一版送出的值（更新後的 PDF 已經是這個值就不算） */
  pend(s,doc){const m={};this.subsOf(s).filter(x=>this.act(x)).reverse().forEach(x=>(x.chg||[]).forEach(c=>{if(c&&c.n)m[c.n]={n:c.n,v:c.v,o:c.o,q:c.q,t:c.t,x};}));
    Object.keys(m).forEach(n=>{if(this.pdfHas(doc,m[n])===true)delete m[n];});
    const xs=[...new Set(Object.values(m).map(p=>p.x))].sort((a,b)=>(b.v||0)-(a.v||0));return {map:m,n:Object.keys(m).length,subs:xs,last:xs[0]||null};},
  /* 更新後的 PDF 上傳後逐筆核對（同一欄位後來又改過，以最新那版為準，舊版那欄算通過） */
  check(s,doc){const A=this.subsOf(s).filter(x=>this.act(x)),own={};A.slice().reverse().forEach(x=>(x.chg||[]).forEach(c=>{if(c&&c.n)own[c.n]=x.v;}));
    return A.map(x=>{const rows=(x.chg||[]).filter(c=>c&&c.n).map(c=>{const b=this.pdfB(doc,c.n);const later=own[c.n]!==x.v;
      return {n:c.n,q:c.q,t:c.t,v:c.v,pdf:b?(b.n>0?b.n+" 列":b.a||""):null,ok:later?true:this.pdfHas(doc,c),later:later?own[c.n]:0};});
      return {x,rows,all:rows.length?rows.every(r=>r.ok===true):x.st==="ok"};});},
  /* 流程狀態列：PDF → 船上送出 → 海技審核後上傳 OCIMF → 下載更新後的 PDF 上傳平台 → 自動核對 */
  flowHtml(s,doc,o){o=o||{};const e=x=>this.esc(x),fd=o.fmtD||(x=>x),days=t=>t?Math.max(0,Math.floor((Date.now()-t)/864e5)):0,wt=t=>{const d=days(t);return d?`已等 ${d} 天`:"今天剛到這一步"};
    const P=this.pend(s,doc),A=this.subsOf(s).filter(x=>this.act(x)),cur=A[0]||null,ro=this.retOpen(s),lastDone=this.subsOf(s).find(x=>x.st==="done");
    const st=(c,who,t,sm)=>`<div class="hl-fs ${c}"><i class="${who==="船上"?"":"co"}">${who}</i><b><span class="dot"></span>${t}</b><small>${sm}</small></div>`;
    const pd=doc&&doc.date?fd(doc.date):"（尚未上傳）";let now="",S2,S3,S4,S5;
    if(!cur){S2=st(ro?"now":"",  "船上",ro?"依退回建議修改後重送":"線上編輯器修改＋送出",ro?`${e(this.VL(s,ro))} 被退回<br>${wt(ro.byAt)}`:"有要改的再送出（督導可給建議）");
      S3=st("todo","海技","審核後上傳 OCIMF 網站","可退回船上");S4=st("todo","海技","下載更新後的 PDF 上傳平台","比對表換成更新後的版本");
      S5=st(lastDone?"done":"todo","系統","自動核對",lastDone?`${e(this.VL(s,lastDone))} 已生效`:"送出的修改都在更新後的 PDF → 自動結案");
      now=ro?`現在輪到：船上依建議修改後重送（${wt(ro.byAt)}）`:"目前沒有送出中的修改";}
    else{const n=(cur.chg||[]).length,who=`${e(cur.rank||"")} ${e(cur.name||"")}`.trim();
      S2=st("done","船上","線上編輯器修改＋送出",`${e(this.VL(s,cur))}　${who}<br>改了 ${n||"整份"}${n?" 個欄位":""}${A.length>1?`（共 ${A.length} 版未生效）`:""}`);
      if(cur.st==="new"){S3=st("now","海技","審核後上傳 OCIMF 網站",`${wt(cur.at)}（可退回船上）`);S4=st("todo","海技","下載更新後的 PDF 上傳平台","比對表換成更新後的版本");now=`現在輪到：海技審核後上傳 OCIMF 網站（${wt(cur.at)}）`;}
      else{S3=st("done","海技","審核後上傳 OCIMF 網站",`${e(cur.by||"")} ${e(this.t(cur.byAt))}`);S4=st("now","海技","下載更新後的 PDF 上傳平台",`${wt(cur.byAt)}`);now=`現在輪到：海技從 OCIMF 網站下載更新後的 PDF、上傳平台（${wt(cur.byAt)}）`;}
      const ck=cur.chk&&cur.chk.miss&&cur.chk.miss.length?cur.chk:null;
      S5=st(ck?"warn":"todo","系統","自動核對",ck?`⚠ ${e(fd(ck.date))} 更新後的 PDF 還有 ${ck.miss.length} 題沒改到`:`送出的 ${n||""} ${n?"題":""}都在更新後的 PDF<br>→ 自動結案`);}
    return `<div class="hl-flow">${st(doc&&doc.date?"done":"now","海技","比對依據：OCIMF PDF",pd+" 版")}${S2}${S3}${S4}${S5}</div>
      <div class="hl-who"><span class="o">${now}</span><span>比對表＝OCIMF PDF ${e(pd)}</span>${P.n?`<span>送出中、還沒生效：${P.subs.map(x=>e(this.VL(s,x))).join("、")}（${P.n} 題）</span>`:""}</div>`;},
  /* 載入比對資料後呼叫：PDF 之後才確認的船上版蓋在答案上（PDF 比較新就不蓋）【2026-12-08 起不再使用：比對表只用 OCIMF PDF】 */
  applyLive(docs,lives){Object.entries(lives||{}).forEach(([s,L])=>{const d=docs[s];if(!d||!L||!L.map)return;if(d.at&&L.at&&d.at>L.at)return;
    Object.entries(L.map).forEach(([k,a])=>{const b=d.map[k];if(b){if(b.a0===undefined)b.a0=b.a;b.a=a;}});d.live={v:L.v,label:L.label,okAt:L.okAt,at:L.at};});},
  css(){if(document.getElementById("hlCss"))return;const st=document.createElement("style");st.id="hlCss";st.textContent=`
#hlChat{position:fixed;top:0;right:0;width:400px;max-width:100%;height:100vh;height:100dvh;background:#fff;border-left:1px solid #dfe6eb;box-shadow:-8px 0 30px rgba(0,0,0,.15);z-index:8500;display:none;flex-direction:column;font-size:13.5px}
#hlChat.on{display:flex}
#hlChat .hl-h{background:#1a4c75;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:8px}#hlChat .hl-h .sub{color:#cfe0ee;font-size:12.5px}
#hlChat .hl-h button{margin-left:auto;border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:6px;padding:2px 10px;font:inherit;cursor:pointer}
#hlChat .hl-f{padding:7px 10px;border-bottom:1px solid #dfe6eb;display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#f8fafc}
#hlChat .hl-f select{font:inherit;padding:3px 6px;border:1px solid #c6d4e1;border-radius:6px;max-width:200px}#hlChat .hl-q{font-size:12.5px;color:#33495c;flex-basis:100%}
#hlChat .hl-sec{display:flex;flex-direction:column;min-height:0}
#hlChat .hl-adv-sec{flex:1 1 auto;min-height:150px;background:#fffaf5}#hlChat .hl-foot{padding:6px 10px;border-top:1px solid #dfe6eb;background:#f7f9fb;font-size:12px}#hlChat .hl-talk{flex:1 1 50%}
#hlChat .hl-split{flex:none;height:12px;cursor:row-resize;display:flex;align-items:center;justify-content:center;background:#f1f4f7;border-top:1px solid #dfe6eb;border-bottom:1px solid #dfe6eb;touch-action:none}
#hlChat .hl-split span{width:44px;height:4px;border-radius:2px;background:#9fb3c4}#hlChat .hl-split:hover span,#hlChat .hl-split.on span{background:#d97a2b}
#hlChat .hl-st{padding:6px 10px;font-weight:700;font-size:13px;color:#1a4c75;display:flex;gap:6px;align-items:center;background:#eef3f8;border-bottom:1px solid #dfe6eb}
#hlChat .hl-adv-sec .hl-st{background:#fdf1e6;color:#a85a1a;border-bottom-color:#f0dcc8}
#hlChat .hl-al,#hlChat .hl-b{flex:1;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:7px}#hlChat .hl-b{background:#f5f7f9}
#hlChat .hl-i{border-top:1px solid #dfe6eb;padding:8px 10px;display:flex;flex-direction:column;gap:6px;background:#fff}#hlChat .hl-i.adv{border-top-color:#f0dcc8}
#hlChat textarea,#hlChat input{font:inherit;padding:6px 9px;border:1px solid #c6d4e1;border-radius:8px;box-sizing:border-box}#hlChat textarea{width:100%;resize:vertical}
#hlChat .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#hlChat .sp{flex:1}
.hl-ad{background:#fff;border:1px solid #f1c3a0;border-left:4px solid #d97a2b;border-radius:8px;padding:7px 9px}.hl-ad.done{border-color:#cfe3d6;border-left-color:#2e7d4f;background:#f6fbf8;color:#47604f}
.hl-ad .mt,.hl-msg .mt{font-size:11.5px;color:#8195a0;margin-bottom:3px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.hl-ad .row{margin-top:5px}.hl-ad .tx,.hl-msg .tx{white-space:pre-wrap;word-break:break-word}
.hl-msg{max-width:86%;padding:7px 10px;border-radius:12px;background:#fff;border:1px solid #dfe6eb;align-self:flex-start}.hl-msg.mine{align-self:flex-end;background:#e3eef9;border-color:#c3d7ec}
.hl-qc{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;font-weight:700;color:#2f6690;background:#eef4fb;border:1px solid #c3d7ec;border-radius:6px;padding:0 5px;cursor:pointer}
.hl-day{align-self:center;font-size:12px;color:#8195a0;padding:6px}
.hl-done summary{cursor:pointer;font-size:12.5px;color:#2e6b45;font-weight:700;padding:4px 2px}.hl-done[open]{display:flex;flex-direction:column;gap:7px}
.hl-flow{display:flex;overflow-x:auto;margin:0 0 6px}.hl-fs{flex:1;min-width:148px;padding:9px 11px;border:1px solid #d5dee6;background:#fff;position:relative}
.hl-fs+.hl-fs{border-left:0}.hl-fs:first-child{border-radius:10px 0 0 10px}.hl-fs:last-child{border-radius:0 10px 10px 0}
.hl-fs b{display:block;font-size:13px}.hl-fs small{display:block;color:#5d6b78;font-size:11.5px;line-height:1.5;margin-top:2px}
.hl-fs i{font-style:normal;display:inline-block;font-size:10.5px;font-weight:800;border-radius:6px;padding:0 6px;margin-bottom:3px;background:#eef3f8;color:#1a4c75}.hl-fs i.co{background:#fdf1e6;color:#8a4b12}
.hl-fs .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:1px;background:#c9d3dc}
.hl-fs.done .dot{background:#2e7d4f}.hl-fs.now{background:#fff8ef;border-color:#efcfae}.hl-fs.now .dot{background:#d97a2b;box-shadow:0 0 0 3px rgba(217,122,43,.25)}.hl-fs.now b{color:#8a4b12}.hl-fs.todo{color:#8d99a5}
.hl-fs.warn{background:#fdf0f0}.hl-fs.warn .dot{background:#b23b3b}.hl-fs.warn small{color:#b23b3b;font-weight:700}
.hl-who{display:flex;gap:6px;flex-wrap:wrap;font-size:12.5px;margin-bottom:10px}.hl-who span{background:#eef3f8;color:#1a4c75;border-radius:999px;padding:3px 10px;font-weight:700}.hl-who span.o{background:#fdf1e6;color:#8a4b12}
@media(max-width:640px){.hl-flow{flex-direction:column}.hl-fs{min-width:0;padding:6px 10px;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px}
.hl-fs+.hl-fs{border-left:1px solid #d5dee6;border-top:0}.hl-fs:first-child{border-radius:10px 10px 0 0}.hl-fs:last-child{border-radius:0 0 10px 10px}
.hl-fs i{margin:0}.hl-fs small{margin:0;flex-basis:100%;padding-left:14px}.hl-fs.todo small{display:none}.hl-who{font-size:12px}}
.hl-tag{display:inline-block;font-size:11.5px;font-weight:700;border-radius:10px;padding:0 7px;white-space:nowrap;border:1px solid}
.hl-tag.ok{background:#e6f4ea;color:#2e7d4f;border-color:#b9dfc6}.hl-tag.r{background:#fde8e8;color:#c0392b;border-color:#f3c0c0}.hl-tag.new{background:#fff3dc;color:#8a4b12;border-color:#e0a54f}.hl-tag.b{background:#e6eef6;color:#1a4c75;border-color:#c9dcef}
.hl-advl{margin-top:6px;display:flex;flex-direction:column;gap:4px}
.hl-adv{padding:5px 9px;border-radius:7px;background:#fff6f5;border:1px solid #f1b0a8;font-size:12.5px;color:#8f2a20;line-height:1.55}.hl-adv.done{background:#f3faf5;border-color:#bfdcc9;color:#2e6b45}
.hl-adv a{color:#2f6690;cursor:pointer;font-weight:700;text-decoration:underline;white-space:nowrap}
.hl-badge{display:inline-block;min-width:17px;height:17px;line-height:17px;border-radius:9px;background:#c0392b;color:#fff;font-size:11px;font-weight:800;text-align:center;padding:0 4px;margin-left:4px;vertical-align:middle}
@media(max-width:700px){#hlChat{width:100%}}`;document.head.appendChild(st);}
};
