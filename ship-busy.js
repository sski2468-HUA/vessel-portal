/* ════ 跳轉中／儲存中 提示（2026-11-30）════
   點了之後要等一下的動作，畫面中間跳出「‧‧‧ 跳轉中 🚢 ‧‧‧」，避免以為沒反應。自動偵測三種情況：
   ① 點擊後，畫面上的 iframe（右邊分割、嵌入頁面）開始載入 → 「跳轉中」，載完收起
   ② 點擊後送出的雲端寫入（POST／PATCH／DELETE）超過 0.4 秒 → 「儲存中」
   ③ 點擊後讀取雲端資料超過 0.6 秒 → 「載入中」
   背景自動同步（不是使用者剛點的）不會跳出來。其他程式也可以直接用 ShipBusy.show("文字")／ShipBusy.hide()。
   主系統、內部檢查登錄、船舶平台共用同一份（兩個 repo 各放一份，內容要一致）。 */
(function(){
  if(window.ShipBusy)return;
  const CSS=`#shipBusy{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(241,244,247,.55);backdrop-filter:blur(1.5px)}
#shipBusy.on{display:flex}
#shipBusy .sb-card{background:#fff;border:1px solid #d5dde3;border-radius:14px;box-shadow:0 12px 32px rgba(20,40,60,.18);padding:16px 26px 14px;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:250px;max-width:88vw}
#shipBusy .sb-row{display:flex;align-items:center;gap:8px;color:#1a4c75;font:800 16px/1.2 "Microsoft JhengHei","PingFang TC",sans-serif;white-space:nowrap}
#shipBusy .sb-dots{display:inline-flex;gap:5px}
#shipBusy .sb-dots i{width:5px;height:5px;border-radius:50%;background:#d97a2b;opacity:.25;animation:sbDot 1.2s infinite}
#shipBusy .sb-dots i:nth-child(2){animation-delay:.15s}#shipBusy .sb-dots i:nth-child(3){animation-delay:.3s}#shipBusy .sb-dots i:nth-child(4){animation-delay:.45s}#shipBusy .sb-dots i:nth-child(5){animation-delay:.6s}#shipBusy .sb-dots i:nth-child(6){animation-delay:.75s}
#shipBusy .sb-dots.r i:nth-child(1){animation-delay:.9s}#shipBusy .sb-dots.r i:nth-child(2){animation-delay:1.05s}#shipBusy .sb-dots.r i:nth-child(3){animation-delay:1.2s}#shipBusy .sb-dots.r i:nth-child(4){animation-delay:1.35s}#shipBusy .sb-dots.r i:nth-child(5){animation-delay:1.5s}#shipBusy .sb-dots.r i:nth-child(6){animation-delay:1.65s}
#shipBusy .sb-ship{width:112px;height:42px;animation:sbBob 1.6s ease-in-out infinite}
#shipBusy .sb-sub{font:12px "Microsoft JhengHei","PingFang TC",sans-serif;color:#6b7c8c;min-height:15px}
@keyframes sbDot{0%,100%{opacity:.2;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}
@keyframes sbBob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-3px) rotate(2deg)}}
@media(prefers-reduced-motion:reduce){#shipBusy .sb-dots i,#shipBusy .sb-ship{animation:none}#shipBusy .sb-dots i{opacity:.7}}`;
  const SHIP=`<svg class="sb-ship" viewBox="0 0 80 30" aria-hidden="true"><rect x="10" y="2.5" width="4.2" height="5" rx=".6" fill="#d97a2b"/><rect x="6" y="7" width="15" height="1.8" fill="#1a4c75"/><rect x="8" y="8.5" width="11" height="7.6" fill="#1a4c75"/><rect x="9.5" y="9.8" width="1.8" height="1.6" fill="#fff"/><rect x="12.6" y="9.8" width="1.8" height="1.6" fill="#fff"/><rect x="15.7" y="9.8" width="1.8" height="1.6" fill="#fff"/><path d="M21 14.6H70" stroke="#7fa6c6" stroke-width="1.1"/><rect x="42" y="12.4" width="3" height="3.8" fill="#1a4c75"/><path d="M70 8.5V16" stroke="#1a4c75" stroke-width="1.2"/><path d="M4 16H74.5L77.5 17.2L73.5 24.5H8L4 18.5Z" fill="#1a4c75"/><path d="M7.6 22.6H74.4L73.5 24.5H8Z" fill="#d97a2b"/><text x="42" y="21.2" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="5.6" letter-spacing=".6" fill="#fff">FPMC</text><path d="M1 28c3 0 3-1.5 6-1.5s3 1.5 6 1.5 3-1.5 6-1.5 3 1.5 6 1.5 3-1.5 6-1.5 3 1.5 6 1.5 3-1.5 6-1.5 3 1.5 6 1.5 3-1.5 6-1.5 3 1.5 6 1.5 3-1.5 6-1.5 3 1.5 6 1.5" stroke="#7fa6c6" stroke-width="1.3" fill="none"/></svg>`;
  let el=null,showT=null,hideT=null,cnt=0,lastClick=0;
  function ensure(){if(el)return el;const root=document.body||document.documentElement;if(!root)return null; /* 2026-11-30 頁面還沒有 body 時（大檔剛開始載入）先掛在 html 上 */
    const st=document.createElement("style");st.id="shipBusy-css";st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
    el=document.createElement("div");el.id="shipBusy";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
    const d=`<span class="sb-dots">${"<i></i>".repeat(6)}</span>`;
    el.innerHTML=`<div class="sb-card"><div class="sb-row">${d}<span class="sb-t">跳轉中</span>${SHIP}${d.replace("sb-dots","sb-dots r")}</div><div class="sb-sub"></div></div>`;
    root.appendChild(el);return el;}
  function show(msg,sub){const e=ensure();if(!e)return;clearTimeout(hideT);e.querySelector(".sb-t").textContent=msg||"跳轉中";e.querySelector(".sb-sub").textContent=sub||"請稍候";e.classList.add("on");
    hideT=setTimeout(hide,25000);} // 最多 25 秒，避免卡住
  function hide(){clearTimeout(showT);clearTimeout(hideT);showT=null;if(el)el.classList.remove("on");}
  /* 延遲顯示：很快就完成的動作不閃一下 */
  function later(msg,ms){cnt++;if(!showT&&!(el&&el.classList.contains("on")))showT=setTimeout(()=>{showT=null;if(cnt>0)show(msg);},ms);}
  function done(){cnt=Math.max(0,cnt-1);if(!cnt)hide();}
  window.ShipBusy={show,hide,
    async wrap(p,msg){show(msg);try{return await p;}finally{hide();}}};
  const recent=()=>Date.now()-lastClick<2500;
  document.addEventListener("pointerdown",()=>{lastClick=Date.now();},true);
  document.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")lastClick=Date.now();},true);
  /* ② ③ 雲端讀寫 */
  const of=window.fetch;
  if(of)window.fetch=function(u,o){
    if(!recent())return of.apply(this,arguments);
    const m=((o&&o.method)||(u&&u.method)||"GET").toUpperCase(),w=m!=="GET"&&m!=="HEAD";
    later(w?"儲存中":"載入中",w?400:600);
    const p=of.apply(this,arguments);p.then(done,done);return p;};
  /* ① iframe 開始載入 */
  function watchFrame(f){if(!recent())return;
    setTimeout(()=>{if(!f.isConnected||f.offsetWidth<120||f.offsetHeight<80)return; // 列印、背景用的小 iframe 不算
      let fin=false;const end=()=>{if(fin)return;fin=true;f.removeEventListener("load",end);done();};
      f.addEventListener("load",end);later("跳轉中",250);setTimeout(end,20000);},30);}
  new MutationObserver(ms=>ms.forEach(m=>{
    if(m.type==="attributes"&&m.target.tagName==="IFRAME"&&m.target.getAttribute("src"))watchFrame(m.target);
    else if(m.type==="childList")m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;(n.tagName==="IFRAME"?[n]:n.querySelectorAll?[...n.querySelectorAll("iframe[src]")]:[]).forEach(f=>{if(f.getAttribute("src"))watchFrame(f);});});
  })).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
  window.addEventListener("pageshow",hide);
})();
