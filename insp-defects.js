/* 2026-12-28 船舶平台「檢查紀錄」：點缺失數／正面評價數 → 右邊分割視窗看那一次檢查的內容（比照主系統檢查紀錄）
   ・正面評價用畫面上已讀的 D.pos（跟「正面評價」頁同一份）；同一張登錄單可能掛多個檢查來源，拆開比
   ・只讀本船自己的 sync_defs，不寫任何資料；公司的分類、分析欄位不讀也不顯示
   ・對應：內部檢查用登錄單編號（intAuditId）＋檢查來源；其他用同一天＋檢查來源
   ・日期剛被修訂、總表還沒跟著改時（前後 3 天、同來源、筆數相同、沒有別次檢查）也對得到
   ・內部檢查：公司還沒發出改善單的先不顯示內容 */
(function(){
const q=encodeURIComponent,low=s=>String(s||"").trim().toLowerCase(),isoOf=v=>(pd(v)||{}).iso||"";
const F=["id","date","itype","code","psc","detail","actual","photosBefore","photosAfter"].map(k=>`${k}:payload->${k}`).join(",")+",ia:payload->>intAuditId,cm:payload->>intAuditCloseMode";
let openId=null,seq=0;
async function find(r){
  const base=`sync_defs?payload->>ship=eq.${q(D.ship)}&limit=500`,sameT=d=>low(d.itype)===low(r.itype);
  if(r.intAuditId){
    const a=(await api(`${base}&select=${F}&payload->>intAuditId=eq.${q(r.intAuditId)}`)||[]).filter(sameT);
    if(a.length)return a;
  }
  const d=pd(r.date);if(!d)return [];
  const p=n=>String(n).padStart(2,"0"),v=[...new Set([`${d.y}/${d.m}/${d.d}`,`${d.y}/${p(d.m)}/${p(d.d)}`,`${d.y}-${p(d.m)}-${p(d.d)}`,`${d.y}-${d.m}-${d.d}`])];
  const okIa=x=>!r.intAuditId||!x.ia;
  const b=(await api(`${base}&select=${F}&payload->>date=in.(${q(v.map(s=>`"${s}"`).join(","))})`)||[]).filter(x=>sameT(x)&&okIa(x));
  if(b.length||!(+r.ndef))return b;
  const near=(await api(`${base}&select=id,date:payload->>date,itype:payload->>itype,ia:payload->>intAuditId&payload->>itype=eq.${q(r.itype)}`)||[])
    .filter(x=>okIa(x)&&isoOf(x.date)&&Math.abs(new Date(isoOf(x.date))-new Date(d.iso))<=3*864e5&&!D.insp.some(i=>low(i.itype)===low(r.itype)&&isoOf(i.date)===isoOf(x.date)));
  if(new Set(near.map(x=>isoOf(x.date))).size!==1||near.length!==+r.ndef)return [];
  return await api(`${base}&select=${F}&id=in.(${near.map(x=>q(x.id)).join(",")})`)||[];
}
const MODE={"FLOW":["flow","FLOW 系統"],"內控":["ic","內控"],"系統內結案":["sys","系統內結案"]};
function photos(d){
  return [["改善前",d.photosBefore],["改善後",d.photosAfter]].map(([lab,a])=>(Array.isArray(a)?a:[]).map(x=>{
    const u=x&&(x.url||x.dataUrl);if(!u)return "";
    if(/pdf/i.test(x.type||x.name||x.path||""))return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.name||"PDF")}</a>`;
    return `<img src="${esc(u)}" alt="${esc(lab+"："+(x.name||""))}" title="${esc(lab)}" loading="lazy" onclick="airPhoto(this.src,this.alt)">`;}).join("")).join("");
}
function table(ds){
  const has=v=>!!String(v||"").trim(),act=ds.some(d=>has(d.actual)),ph=ds.map(photos),anyPh=ph.some(Boolean);
  return `<table class="idf"><thead><tr><th>No</th><th>CODE／項目</th><th>缺失內容</th>${act?"<th>實際情況</th>":""}${anyPh?"<th>照片</th>":""}</tr></thead><tbody>${ds.map((d,i)=>{
    const m=MODE[d.cm],at=(Array.isArray(d.psc)?d.psc:String(d.psc||"").split(/[‖,、\s]+/)).filter(Boolean).join(", ");
    return `<tr><td class="no">${i+1}</td><td class="cd"><b>${esc(String(d.code||"").trim()||"—")}</b>${at?`<small>Action Taken ${esc(at)}</small>`:""}${m?`<span class="idf-m ${m[0]}">${m[1]}</span>`:""}</td><td class="tx">${has(d.detail)?esc(String(d.detail).trim()):"（未填寫）"}</td>${act?`<td class="tx${has(d.actual)?"":" nil"}" data-l="實際情況">${has(d.actual)?esc(String(d.actual).trim()):"—"}</td>`:""}${anyPh?`<td class="ph${ph[i]?"":" nil"}">${ph[i]||"—"}</td>`:""}</tr>`;}).join("")}</tbody></table>`;
}
window.inspDefs=async function(id,btn){
  const r=(D.insp||[]).find(x=>String(x.id)===String(id));if(!r||typeof PSplit==="undefined")return;
  const n=+r.ndef||0,my=++seq;
  const info=[r.loc,r.inspector&&"檢查員："+r.inspector,r.unit].filter(Boolean).map(esc).join("　｜　");
  PSplit.openHtml(`缺失內容　${esc(r.itype||"")}　${dateRange(r)}`,`<div class="idf-w"><div class="hint">${info}</div><div id="idfBody"><p class="hint">讀取中…</p></div></div>`,btn&&btn.closest("tr"));
  const box=document.getElementById("idfBody");if(!box)return; // 右邊有還沒送出的填單，選擇不離開
  setOpen("d:"+id);
  const put=h=>{if(my===seq&&box.isConnected)box.innerHTML=h;},msg=t=>`<div class="idf-none">${t}</div>`;
  try{
    if(r.intAuditId){
      const x=(await api(`intaudit_records?id=eq.${q(r.intAuditId)}&payload->>ship=eq.${q(D.ship)}&select=iss:payload->issuedAt,dr:payload->draft`)||[])[0];
      if(x&&(!x.iss||x.dr))return put(msg("公司還沒有發出這次檢查的改善單，發出後就可以在這裡看到缺失內容。"));
    }
    const ds=(await find(r)).sort((a,b)=>a.id-b.id);
    if(!ds.length)return put(msg("系統裡沒有這次檢查的缺失明細（較早期的檢查只登錄了缺失數量）。"));
    put(`<div class="idf-n">共 <b>${ds.length}</b> 項缺失${ds.length!==n?`<span>（檢查紀錄登錄 ${n} 項，系統目前有 ${ds.length} 項明細）</span>`:""}</div>`+table(ds));
  }catch(e){put(msg("讀取失敗，可能是網路連線不穩。")+`<button type="button" class="btn" onclick="inspDefs('${esc(String(id))}')">再試一次</button>`);}
};
/* 正面評價 */
function findPos(r){
  const iso=isoOf(r.date);
  return (D.pos||[]).filter(x=>(r.intAuditId&&x.intAuditId?String(x.intAuditId)===String(r.intAuditId):isoOf(x.date)===iso)
    &&String(x.itype||"").split(/[、‖]/).some(t=>low(t)===low(r.itype))).sort((a,b)=>(+a.id||0)-(+b.id||0));
}
window.inspPos=function(id,btn){
  const r=(D.insp||[]).find(x=>String(x.id)===String(id));if(!r||typeof PSplit==="undefined")return;
  const n=+r.npos||0,ps=findPos(r);seq++;
  const info=[r.loc,r.inspector&&"檢查員："+r.inspector,r.unit].filter(Boolean).map(esc).join("　｜　"),t=v=>esc(String(v||"").trim());
  const rows=ps.map((x,i)=>`<tr><td class="no">${i+1}</td><td class="cd">${posPpl(x)}</td><td class="tx${t(x.item)||t(x.code)?"":" nil"}" data-l="檢查項目">${[t(x.code),t(x.item)].filter(Boolean).join("　")||"—"}</td><td class="tx" data-l="評語">${t(x.comment||x.content)||"（未填寫）"}</td></tr>`).join("");
  PSplit.openHtml(`正面評價　${esc(r.itype||"")}　${dateRange(r)}`,`<div class="idf-w"><div class="hint">${info}</div><div id="idfBody">${ps.length
    ?`<div class="idf-n">共 <b>${ps.length}</b> 則正面評價${ps.length!==n?`<span>（檢查紀錄登錄 ${n} 則，系統目前有 ${ps.length} 則內容）</span>`:""}</div><table class="idf idf-p"><thead><tr><th>No</th><th>人員</th><th>檢查項目</th><th>評語</th></tr></thead><tbody>${rows}</tbody></table>`
    :`<div class="idf-none">系統裡沒有這次檢查的正面評價內容（只登錄了數量）。</div>`}</div></div>`,btn&&btn.closest("tr"));
  if(document.getElementById("idfBody"))setOpen("p:"+id);
};
function setOpen(k){openId=k;document.querySelectorAll(".idf-b").forEach(b=>b.classList.toggle("on",b.dataset.k===k));}
const on=k=>openId===k&&document.getElementById("idfBody")?" on":"";
window.inspP=r=>+r.npos>0?`<button type="button" class="idf-b${on("p:"+r.id)}" data-k="p:${esc(String(r.id))}" onclick="inspPos('${esc(String(r.id))}',this)" title="看這次檢查的正面評價內容" aria-label="看這次檢查的 ${esc(r.npos)} 則正面評價">${esc(r.npos)}</button>`:"—";
/* 清單上的缺失數：有缺失才可以點 */
window.inspN=r=>+r.ndef>0?`<button type="button" class="idf-b${on("d:"+r.id)}" data-k="d:${esc(String(r.id))}" onclick="inspDefs('${esc(String(r.id))}',this)" title="看這次檢查的缺失內容" aria-label="看這次檢查的 ${esc(r.ndef)} 項缺失">${esc(r.ndef)}</button>`:esc(r.ndef||0);
window.inspCur=r=>(openId==="d:"+r.id||openId==="p:"+r.id)&&document.getElementById("idfBody")?' class="ps-cur"':"";
const st=document.createElement("style");st.id="idf-css";st.textContent=`
.idf-b{font:inherit;color:inherit;font-weight:inherit;min-width:34px;min-height:26px;padding:1px 9px;border:1px solid #b9cbdb;border-radius:7px;background:#fff;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.idf-b:hover,.idf-b:focus-visible,tr.ps-cur .idf-b.on{background:#1a4c75;border-color:#1a4c75;color:#fff}
.idf-w{padding:14px 18px 28px}.idf-n{margin:10px 0 8px;color:#1a4c75}.idf-n span{color:#6b7c88;font-size:13px}
.idf-none{margin:14px 0;padding:14px 16px;border-radius:9px;background:#f1f4f7;color:#46586a}
table.idf{width:100%;border-collapse:collapse;border:1px solid var(--line,#dde4ea)}
.idf th{background:#f3f6f9;color:#5d6f7d;font-size:12.5px;text-align:left;padding:8px 10px;white-space:nowrap}
.idf td{padding:10px;border-top:1px solid var(--line,#dde4ea);vertical-align:top}
.idf .no{font-weight:800;color:#1a4c75}.idf .cd{min-width:96px;max-width:170px;overflow-wrap:break-word}.idf .cd small{display:block;color:#6b7c88;margin-top:2px}
.idf .tx{white-space:pre-line;overflow-wrap:anywhere;line-height:1.65}.idf .nil{color:#aab6c0}
.idf-p .cd{min-width:120px;max-width:200px}.idf .ph{width:148px}.idf .ph img{width:62px;height:62px;object-fit:cover;border-radius:6px;border:1px solid #dde3e8;cursor:zoom-in;margin:0 5px 5px 0;vertical-align:top}
.idf .ph a{display:block;overflow-wrap:anywhere;margin-bottom:5px}
.idf-m{display:table;margin-top:5px;border-radius:6px;padding:1px 8px;font-size:12px;font-weight:700;white-space:nowrap;background:#eef1f4;color:#46586a}.idf-m.flow{background:#e6f0f8;color:#1a4c75}.idf-m.ic{background:#fff1e3;color:#9a5b00}
body.ps-on:not(.ps-full) #iTb tr>:nth-child(3),body.ps-on:not(.ps-full) #iTb tr>:nth-child(5){display:none}
@media(max-width:1099px){.idf-b{min-width:44px;min-height:38px}}
@media(max-width:700px){.idf-w{padding:12px 12px 28px}table.idf,.idf tbody{display:block;border:0}.idf thead{display:none}
.idf tr{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;border:1px solid var(--line,#dde4ea);border-left:4px solid #1a4c75;border-radius:9px;padding:11px 12px;margin-bottom:10px;background:#fff}
.idf td{display:block;border:0;padding:0}.idf .cd{max-width:none}.idf .tx,.idf .ph{grid-column:1/-1;width:auto}.idf td.nil{display:none}
.idf td[data-l]::before{content:attr(data-l);display:block;font-size:12.5px;font-weight:700;color:#6b7c88}.idf .ph img{width:84px;height:84px}}
@media screen and (max-width:640px){#iTb,#iTb tbody{display:block}#iTb thead{display:none}
#iTb tr{display:grid;grid-template-columns:1fr auto auto;gap:3px 10px;align-items:center;padding:11px 12px;border-top:1px solid var(--line,#dde4ea)}#iTb tr:first-child{border-top:0}
#iTb td{display:block;border:0;padding:0;text-align:left;white-space:normal}#iTb td:nth-child(1){grid-area:1/1}#iTb td:nth-child(2){grid-area:2/1}
#iTb td:nth-child(n+3):nth-child(-n+5){grid-column:1/-1;font-size:13.5px;color:#5d6f7d}#iTb td:empty{display:none}
#iTb td:nth-child(6){grid-area:1/2/3/3;text-align:center}#iTb td:nth-child(7){grid-area:1/3/3/4;text-align:center;min-width:44px}#iTb td:nth-child(6)::before,#iTb td:nth-child(7)::before{content:"缺失";display:block;font-size:12px;font-weight:400;color:#6b7c88}#iTb td:nth-child(7)::before{content:"正評"}#iTb td.empty{grid-column:1/-1}}
@media print{.idf-b{border:0;padding:0;text-decoration:none}}`;document.head.appendChild(st);
try{if(D.insp&&document.querySelector("#iTb tbody"))renderInsp();}catch(e){}
})();
