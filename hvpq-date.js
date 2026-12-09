/* ════════ HVPQ 📅 日期健檢 規則（2026-12-09 抽出共用）════════
   船上平台 hvpq-ship.html「📅 日期健檢」與主系統 hvpq.html「受檢準備 → ① 確認事項」共用同一套規則。
   主系統與船上 repo 各放一份，內容要一模一樣。
   到期類（due／expir／valid until／next）已過＝紅、90 天內＝橘；其他（last／date of…）在未來＝紅；
   1.1.1 超過 6 個月＝橘；最近一次年度檢驗超過 1 年＝橘；前後順序不對（第二次塢修晚於最近一次等）＝紅 */
(function(){
const HvpqDate={
  PAIRS:[["1.5.4.2","1.5.4.1","倒數第二次塢修應早於最近一次塢修"],["1.5.4.1","1.5.4.3","下次塢修到期日應晚於最近一次塢修"],["1.5.6.1","1.5.6.5","下次特檢到期日應晚於最近一次特檢"],["1.5.5.1","1.5.5.2","下次 IWS 到期日應晚於最近一次 IWS"]],
  iso(s){if(s&&typeof s==="object")s=s.v;s=String(s||"").trim();let m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
    const MON=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];m=s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?,?\s+(\d{4})/);if(m){const i=MON.indexOf(m[2].toLowerCase().slice(0,3));if(i>=0)return `${m[3]}-${String(i+1).padStart(2,"0")}-${m[1].padStart(2,"0")}`;}return "";},
  f(v){return String(v||"").replace(/-/g,"/");},
  days(v){const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(v+"T00:00:00")-t)/864e5);},
  /* 日期欄題號（hvpq6-fields.js type=date） */
  keys(){const F=(window.HVPQ_FIELDS||{}).f||{};return Object.keys(F).filter(k=>F[k][0]==="date").sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));},
  /* 用公司上傳的 OCIMF PDF 資料（doc.map[k].a）組出全部日期欄：[{k,t,raw,v}] */
  fromDoc(doc){const F=(window.HVPQ_FIELDS||{}).f||{};return this.keys().map(k=>{const b=(doc&&doc.map&&doc.map[k])||{};const raw=String(b.a||"");return {k,t:b.q||F[k][3]||"",raw,v:this.iso(raw)};});},
  /* 有問題的：[{k,t,v,raw,lv:"r"|"o",msg}]，紅的排前面 */
  check(A){const out=[],by={};A.forEach(x=>by[x.k]=x);
    A.forEach(x=>{if(!x.v)return;const q=(x.t||"").toLowerCase(),n=this.days(x.v);const due=/\bdue\b|expir|valid until|\bnext\b/.test(q);
      if(due){if(n<0)out.push({...x,lv:"r",msg:`已過到期日 ${-n} 天：請確認是否已完成並更新日期`});else if(n<=90)out.push({...x,lv:"o",msg:`90 天內到期（剩 ${n} 天）：檢查時可能已過期，請確認是否已展期或已排定`});}
      else if(n>0)out.push({...x,lv:"r",msg:`日期在未來（還沒發生）：請確認是否填錯年份／月份`});
      if(x.k==="1.1.1"&&n<-183)out.push({...x,lv:"o",msg:`HVPQ 完成日期已超過 6 個月（${-n} 天）：整份檢查後請更新此日期`});
      if(/last annual survey/.test(q)&&n<-365)out.push({...x,lv:"o",msg:`最近一次年度檢驗已超過 1 年：確認是否已有新的年檢日期`});});
    this.PAIRS.forEach(([a,b,msg])=>{const x=by[a],y=by[b];if(x&&y&&x.v&&y.v&&x.v>=y.v)out.push({...y,lv:"r",msg:`${msg}（${a}：${this.f(x.v)}，${b}：${this.f(y.v)}）`});});
    return out;}
};
window.HvpqDate=HvpqDate;
})();
