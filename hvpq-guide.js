/* ════════ HVPQ 各題「填寫說明」（2026-12-04）════════
   主系統 hvpq.html（上傳GitHub）與船上平台 hvpq-ship.html（上傳GitHub_船上）共用 —— 兩個 repo 的 hvpq-guide.js、hvpq6-guide.js 要一模一樣。
   ・預設說明：hvpq6-guide.js（window.HVPQ_GUIDE_DEF = {題號:說明}），852 題初稿
   ・公司修改：雲端 app_db hvpq_guide = {題號:{text 新說明, by, at}}；有修改就用修改版，「恢復預設」＝刪掉這一題的修改
   ・存檔一律「先抓雲端最新 → 只改這一題 → 寫回」，兩個人同時改不同題不會互相蓋掉
   主程式：HvpqGuide.init({url,key,who:()=>姓名,canEdit:()=>true/false,onChange:fn}); await HvpqGuide.load();
          HvpqGuide.html(題號) 題目下方的說明列；HvpqGuide.icon(題號) 表格用的小圖示；HvpqGuide.edit(題號,題目) 開修改視窗 */
(function(){
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const KEY="hvpq_guide";
const STY=`
.hg{margin-top:5px;padding:5px 9px;border-radius:7px;background:#f3f7fb;border:1px solid #dbe6f0;font-size:12.5px;line-height:1.55;color:#33495c}
.hg .hg-l{font-weight:800;color:#1a4c75;margin-right:4px;white-space:nowrap}
.hg .hg-t{white-space:pre-line}
.hg .hg-m{display:inline-block;margin-left:4px;font-size:11px;font-weight:700;color:#8a4b12;background:#fff3dc;border:1px solid #e0a54f;border-radius:8px;padding:0 6px}
.hg .hg-e{margin-left:6px;border:0;background:none;color:#d97a2b;font:inherit;font-size:12px;font-weight:700;cursor:pointer;padding:0;white-space:nowrap}
.hg .hg-e:hover{text-decoration:underline}
.hg.empty{background:#fafbfc;border-style:dashed;color:#8195a0}
.hg-i{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;margin-left:5px;border-radius:50%;border:1px solid #9db8d0;color:#1a4c75;background:#fff;font-size:11px;font-weight:800;cursor:pointer;vertical-align:1px;font-family:Georgia,serif;font-style:italic}
.hg-i.m{border-color:#e0a54f;color:#8a4b12;background:#fff3dc}
#hgPop{position:fixed;z-index:2147483000;inset:0;background:rgba(15,30,45,.38);display:none;align-items:center;justify-content:center;padding:14px}
#hgPop.on{display:flex}
#hgPop .bx{background:#fff;border-radius:12px;width:min(640px,100%);max-height:calc(100vh - 28px);overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.25);font-size:14px;color:#22313d}
#hgPop .hd{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-bottom:1px solid #e3e9ef;background:#1a4c75;color:#fff;border-radius:12px 12px 0 0}
#hgPop .hd b{font-size:15px}#hgPop .hd .q{font-size:13px;opacity:.9;margin-top:2px}
#hgPop .hd button{margin-left:auto;border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:6px;padding:3px 9px;cursor:pointer;font:inherit}
#hgPop .bd{padding:12px 14px;display:flex;flex-direction:column;gap:8px}
#hgPop .lab{font-size:12.5px;font-weight:800;color:#1a4c75}
#hgPop .ro{white-space:pre-line;background:#f5f8fb;border:1px solid #e3e9ef;border-radius:8px;padding:8px 10px;line-height:1.6}
#hgPop textarea{width:100%;min-height:150px;border:1px solid #c6d4e1;border-radius:8px;padding:8px 10px;font:inherit;line-height:1.6;resize:vertical;box-sizing:border-box}
#hgPop textarea:focus{outline:2px solid #d97a2b;outline-offset:0;border-color:#d97a2b}
#hgPop .meta{font-size:12px;color:#8195a0}
#hgPop .bt{display:flex;gap:8px;flex-wrap:wrap}
#hgPop .bt button{border:1px solid #c6d4e1;background:#fff;border-radius:8px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer;color:#1a4c75}
#hgPop .bt button.p{background:#d97a2b;border-color:#d97a2b;color:#fff}
#hgPop .bt button:disabled{opacity:.5;cursor:default}
@media(max-width:640px){#hgPop{padding:0;align-items:stretch}#hgPop .bx{border-radius:0;max-height:100vh;width:100%}#hgPop .hd{border-radius:0}#hgPop textarea{min-height:200px}}`;
let cssDone=false;function css(){if(cssDone)return;cssDone=true;const s=document.createElement("style");s.textContent=STY;document.head.appendChild(s);}
const toast=(m,e)=>{if(typeof window.toast==="function")window.toast(m,e);else alert(m);};
const fmtT=t=>{try{return new Date(t).toLocaleString("zh-TW",{hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});}catch(e){return "";}};

const G={def:null,ov:{},cfg:{},loaded:false,titles:{},
  init(cfg){this.cfg=cfg||{};this.def=window.HVPQ_GUIDE_DEF||{};css();return this;},
  H(x){const k=this.cfg.key;return Object.assign({"apikey":k,"Authorization":"Bearer "+k,"Content-Type":"application/json"},x||{});},
  async fetchOv(){const r=await fetch(`${this.cfg.url}/rest/v1/app_db?select=payload&k=eq.${KEY}`,{headers:this.H(),cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();return (j&&j[0]&&j[0].payload)||{};},
  async load(){if(!this.def)this.init(this.cfg);try{this.ov=await this.fetchOv();}catch(e){console.warn("hvpq_guide",e);this.ov=this.ov||{};}this.loaded=true;return this;},
  /* 題號對應：先找完整題號，找不到再往上一層（例 9.15.3.4 → 9.15.3） */
  key(n){const a=String(n||"").split("~")[0].split(".");for(let i=a.length;i>=3;i--){const p=a.slice(0,i).join(".");if(this.ov[p]||Object.prototype.hasOwnProperty.call(this.def||{},p))return p;}return "";},
  get(n){const k=this.key(n);if(!k)return "";const o=this.ov[k];return o&&typeof o.text==="string"?o.text:((this.def||{})[k]||"");},
  edited(n){const k=this.key(n);return !!(k&&this.ov[k]);},
  canEdit(){try{return !!(this.cfg.canEdit&&this.cfg.canEdit());}catch(e){return false;}},
  shown(){try{return localStorage.getItem("hvpq_guide_hide")!=="1";}catch(e){return true;}},
  setShown(on){try{localStorage.setItem("hvpq_guide_hide",on?"":"1");}catch(e){}},
  /* 題目下方的說明列 */
  html(n,title,force){if(!force&&!this.shown())return ""; /* 2026-12-04 force：不一樣清單、看同型船一律顯示，不受編輯器「顯示填寫說明」開關影響 */const k=this.key(n)||String(n).split("~")[0];const t=this.get(n);if(title)this.titles[k]=title;const ce=this.canEdit();
    if(!t&&!ce)return "";
    return `<div class="hg ${t?"":"empty"}" data-hg="${esc(k)}"><span class="hg-l">📝 填寫說明</span><span class="hg-t">${t?esc(t):"（還沒有說明）"}</span>${this.edited(k)?`<span class="hg-m" title="${esc((this.ov[k].by||"")+" "+fmtT(this.ov[k].at))}">公司已修改</span>`:""}${ce?`<button type="button" class="hg-e" onclick="event.stopPropagation();HvpqGuide.edit('${esc(k)}')">✏️ 修改</button>`:""}</div>`;},
  /* 表格裡用的小 i 圖示：滑過看、點一下開視窗 */
  icon(n,title){const t=this.get(n);if(!t&&!this.canEdit())return "";const k=this.key(n)||String(n).split("~")[0];if(title)this.titles[k]=title;
    return `<span class="hg-i ${this.edited(k)?"m":""}" title="填寫說明：${esc(t||"（還沒有說明）")}" onclick="event.stopPropagation();HvpqGuide.edit('${esc(k)}')">i</span>`;},
  edit(k,title){css();if(title)this.titles[k]=title;const ce=this.canEdit();const o=this.ov[k],def=(this.def||{})[k]||"";const cur=this.get(k);
    let p=document.getElementById("hgPop");if(!p){p=document.createElement("div");p.id="hgPop";document.body.appendChild(p);p.addEventListener("click",e=>{if(e.target===p)this.close();});}
    const qt=this.titles[k]||"";
    p.innerHTML=`<div class="bx" role="dialog" aria-label="填寫說明"><div class="hd"><div><b>📝 ${esc(k)} 填寫說明</b>${qt?`<div class="q">${esc(qt)}</div>`:""}</div><button type="button" data-a="x">✕</button></div><div class="bd">
      ${ce?`<div class="lab">說明內容（存檔後主系統、船上平台都會看到）</div><textarea id="hgTxt">${esc(cur)}</textarea>
        ${o?`<div class="meta">公司已修改：${esc(o.by||"")}　${esc(fmtT(o.at))}</div><div class="lab">原本的預設說明</div><div class="ro">${def?esc(def):"（沒有預設說明）"}</div>`:`<div class="meta">目前是系統預設說明（初稿，可直接修改）</div>`}
        <div class="bt"><button type="button" class="p" data-a="save">💾 存檔</button>${o?`<button type="button" data-a="reset">↩ 恢復預設說明</button>`:""}<button type="button" data-a="x">取消</button></div>`
      :`<div class="ro">${cur?esc(cur):"（還沒有說明）"}</div>${o?`<div class="meta">公司更新：${esc(fmtT(o.at))}</div>`:""}<div class="bt"><button type="button" data-a="x">關閉</button></div>`}
    </div></div>`;
    p.classList.add("on");
    p.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==="x")return this.close();if(a==="save")return this.save(k,(p.querySelector("#hgTxt").value||"").trim(),b);if(a==="reset")return this.save(k,null,b);});
    if(!this._esc){this._esc=e=>{const q=document.getElementById("hgPop");if(e.key==="Escape"&&q&&q.classList.contains("on")){e.stopPropagation();this.close();}};document.addEventListener("keydown",this._esc,true);}
    setTimeout(()=>{const t=p.querySelector("#hgTxt");if(t)t.focus();},30);},
  close(){const p=document.getElementById("hgPop");if(p)p.classList.remove("on");},
  /* 存檔：先抓雲端最新，只改這一題再寫回；text=null ＝恢復預設 */
  async save(k,text,btn){if(!this.canEdit())return toast("⚠ 沒有修改權限",true);
    const def=(this.def||{})[k]||"";if(text!=null&&text===def&&!this.ov[k]){this.close();return;}
    if(btn)btn.disabled=true;
    try{const cur=await this.fetchOv();
      if(text==null||text===def)delete cur[k];else cur[k]={text,by:(this.cfg.who&&this.cfg.who())||"",at:Date.now()};
      const r=await fetch(`${this.cfg.url}/rest/v1/app_db?on_conflict=k`,{method:"POST",headers:this.H({"Prefer":"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify([{k:KEY,payload:cur,updated:Date.now(),by:(this.cfg.who&&this.cfg.who())||""}])});
      if(!r.ok)throw new Error("HTTP "+r.status+" "+(await r.text()).slice(0,120));
      this.ov=cur;this.close();toast(text==null||text===def?`↩ ${k} 已恢復預設說明`:`✅ ${k} 填寫說明已存檔`);this.refresh(k);
      try{this.cfg.onChange&&this.cfg.onChange(k);}catch(e){}
    }catch(e){toast("⚠ 存檔失敗："+e.message,true);if(btn)btn.disabled=false;}},
  /* 畫面上已經畫出來的說明列，直接換成新內容 */
  refresh(k){document.querySelectorAll(`.hg[data-hg="${CSS.escape(k)}"]`).forEach(el=>{const h=this.html(k);if(h)el.outerHTML=h;else el.remove();});},
  count(){return {def:Object.keys(this.def||{}).length,ov:Object.keys(this.ov||{}).length};}
};
window.HvpqGuide=G;
})();
