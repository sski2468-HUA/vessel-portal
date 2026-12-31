/* ════════ 2026-12-28 外部檢查線上填單紀錄：⬇ 下載 Excel（After Inspection Review）════════
   船上反映填單時忘了下載存檔 → 清單每一列都能補下載。只讀取，不寫入任何資料。2026-12-31 Excel 加「照片證據」工作表，另可下載 CAR Word（含照片）。
   ・2026-12-28 使用者決定：要等公司對外回覆全部完成才開放下載，免得船上提早下載到自己填的版本；
     海技標記「不需對外回覆」或沒有缺失的不用等。按下去時會再向雲端確認一次（airXlCalc，規則在 index.html）
   ・內容＝公司整理後的最新內容（跟「查看」相同：合併、順序、修改都同步）
   ・公司已確認送出的對外回覆（air_reply_drafts，條件跟「查看」相同）：那一條的 5 個回覆欄位改放公司回覆（中文在上、英文在下），
     不再放船上填寫的；公司還在整理的不帶內容，最後一欄「回覆來源」寫清楚每一條是誰的版本
   ・airReviewBook() 的內容是從 submit-airform.html 的 downloadExcelFile() 原樣取出的，那邊改欄位時這裡要一起改 */
(function(){
const NC_OPINION_OPTS=[["none","無"],["inspector_opinion","檢查員個人意見"],["best_practice","Best Practice（建議做法）"]];
function airReviewBook(payload){
  const wb = XLSX.utils.book_new();
  const b = payload.basic;
  // 序號：跟系統「匯入 Excel」的比對邏輯一致，是用來把「基本資料」「缺失改善明細」「正向評論明細」
  // 三張工作表的列連結回同一筆填單的代號，不是缺失自己的編號——這裡固定只有一筆記錄，全部列都填 1，
  // 缺失彼此的順序單純看列在表裡出現的先後，不需要各自不同的序號（之前這裡誤填缺失編號 i+1，
  // 會讓系統匯入時只認到序號=1 的第一筆缺失，其餘缺失全部被漏掉）。
  const shipRow = { 序號:1, 船名:b.ship, 船型:b.vtype, 檢查來源:b.itype, "FLAG項目":b.flagType||"", 檢查日期:b.date, 檢查地點:b.place,
    "檢查單位/油公司":b.oilco, 檢查員:b.inspector, 缺失數:payload.defects.length, 正面評論數:(payload.posComments||[]).length };
  /* 2026-11-06 美化：表頭深藍底白字、框線、自動換行、凍結表頭、欄寬依內容。
     ⚠ 第 1 列一定要是欄位名稱、工作表名稱與欄位名稱不能改——系統「匯入 Excel」靠這些對欄位。 */
  const prettySheet=(rows,widths,longCols)=>{
    const ws=XLSX.utils.json_to_sheet(rows.length?rows:[{}]);
    const ref=ws["!ref"];if(!ref)return ws;
    const R=XLSX.utils.decode_range(ref);
    const border={top:{style:"thin",color:{rgb:"B9C6D2"}},bottom:{style:"thin",color:{rgb:"B9C6D2"}},left:{style:"thin",color:{rgb:"B9C6D2"}},right:{style:"thin",color:{rgb:"B9C6D2"}}};
    const hdrs=[];
    for(let c=R.s.c;c<=R.e.c;c++){
      const h=ws[XLSX.utils.encode_cell({r:0,c})];hdrs[c]=h?String(h.v):"";
      if(h)h.s={font:{bold:true,color:{rgb:"FFFFFF"},name:"Microsoft JhengHei",sz:10},fill:{fgColor:{rgb:"1E3A5F"}},alignment:{horizontal:"center",vertical:"center",wrapText:true},border};
      for(let r=1;r<=R.e.r;r++){
        const a=XLSX.utils.encode_cell({r,c});if(!ws[a])ws[a]={t:"s",v:""};
        const long=longCols&&longCols.includes(hdrs[c]);
        ws[a].s={font:{name:"Microsoft JhengHei",sz:10},alignment:{vertical:"top",horizontal:long?"left":"center",wrapText:true},border,fill:r%2===0?{fgColor:{rgb:"F4F7FA"}}:undefined};
      }
    }
    ws["!cols"]=hdrs.map(h=>({wch:(widths&&widths[h])||Math.max(8,Math.min(30,String(h).length*2+2))}));
    ws["!rows"]=[{hpt:32}];
    ws["!freeze"]={xSplit:0,ySplit:1};ws["!views"]=[{state:"frozen",ySplit:1}];
    ws["!autofilter"]={ref:XLSX.utils.encode_range({s:{r:0,c:R.s.c},e:{r:Math.max(R.e.r,1),c:R.e.c}})};
    return ws;
  };
  XLSX.utils.book_append_sheet(wb, prettySheet([shipRow],{序號:6,船名:22,船型:9,檢查來源:12,"FLAG項目":14,檢查日期:12,檢查地點:22,"檢查單位/油公司":20,檢查員:16,缺失數:8,正面評論數:10}), "基本資料");

  const NC_OPINION_LABEL = Object.fromEntries(NC_OPINION_OPTS);
  const defRows = payload.defects.map((d,i)=>({
    序號: 1,
    "PSC Action Taken": d.psc||"",
    CODE: d.code,
    實際情況: d.actual,
    缺失詳情: d.detail,
    "Initial Operator Comment": d.opComment||"",
    "直接原因 Immediate Cause": d.immediateCause||"",
    改善措施: d.corrective,
    根本原因: d.rootCause,
    預防措施: d.preventive,
    責任人職位: d.rank,
    責任人姓名: d.person,
    問題別: (d.ncProb||"").split("‖").map(p=>p==="设备问题"?"設備問題":p==="作业问题"?"作業問題":p).join("、"),
    大類: (d.ncMain||"").split("‖").join("、"),
    具體名稱: (d.ncLeaf||"").split("‖").join("、"),
    根因分類: d.ncRoot||"",
    三要素: d.ncFactor,
    重要程度: d.ncImp,
    重點關注: d.ncFocus,
    需內控: d.internalControl ? "是" : "否",
    缺失性質判定: NC_OPINION_LABEL[d.ncOpinion] || "無",
    風險: d.risk,
    矯正前照片張數: (d.photosBefore||[]).length,
    矯正後照片張數: (d.photosAfter||[]).length,
    ...(d._src?{回覆來源:d._src}:{}), // 只有這裡有，填單頁沒有這一欄
  }));
  XLSX.utils.book_append_sheet(wb, prettySheet(defRows,
    {序號:6,"PSC Action Taken":12,CODE:10,實際情況:40,缺失詳情:40,"Initial Operator Comment":32,"直接原因 Immediate Cause":30,改善措施:32,根本原因:30,預防措施:30,責任人職位:12,責任人姓名:12,問題別:12,大類:20,具體名稱:20,根因分類:22,三要素:12,重要程度:9,重點關注:9,需內控:8,缺失性質判定:14,風險:6,矯正前照片張數:10,矯正後照片張數:10,回覆來源:22,...(payload.nRep?{"Initial Operator Comment":48,"直接原因 Immediate Cause":48,改善措施:48,根本原因:48,預防措施:48}:{})},
    ["實際情況","缺失詳情","Initial Operator Comment","直接原因 Immediate Cause","改善措施","根本原因","預防措施","大類","具體名稱","根因分類"]), "缺失改善明細");

  const posRows = [];
  (payload.posComments||[]).forEach(pc=>{
    const people = (pc.people && pc.people.length) ? pc.people : [{rank:"", person:""}];
    people.forEach(p=>{
      posRows.push({ 序號:1, "CODE（章節）":pc.code, 評論項目:pc.item, 正向評論內容:pc.comment, 職稱:p.rank, 姓名:p.person });
    });
  });
  XLSX.utils.book_append_sheet(wb, posRows.length?prettySheet(posRows,{序號:6,"CODE（章節）":12,評論項目:24,正向評論內容:50,職稱:12,姓名:14},["評論項目","正向評論內容"]):XLSX.utils.json_to_sheet(posRows), "正向評論明細");

  if(payload.nRep)replySheet(wb,payload);
  return wb;
}
/* 「公司對外回覆」工作表：公司回覆多半很長，擠在明細表一格裡會超過 Excel 單列高度上限（約 25 行）而看不到，
   所以另外排成一個項目一列、中文／英文分兩欄；一格超過 24 行就接到下一列（續） */
const REP=[["opComment","Initial Operator Comment"],["immediateCause","直接原因\nImmediate Cause"],["rootCause","根本原因\nRoot Cause"],["corrective","改善措施\nCorrective Action"],["preventive","預防措施\nPreventive Action"]];
const WC=66,WE=80,MAXL=24;
const cw=c=>c.charCodeAt(0)>255?2:1;
function wrapLines(s,W){ // 依欄寬估算折行（英文不切斷單字），回傳每一行的文字
  const out=[],lim=W*.9;
  String(s||"").replace(/\r\n?/g,"\n").split("\n").forEach(p=>{
    let cur="",n=0;
    (p.match(/[^\s\u0100-\uffff]+|[\s\S]/g)||[]).forEach(tk=>{const w=[...tk].reduce((a,c)=>a+cw(c),0);
      if(n+w>lim&&cur){out.push([cur,0]);cur="";n=0;}cur+=tk;n+=w;while(n>lim*1.0&&w>lim){n-=lim;out.push(["",0]);}});
    out.push([cur,1]);});
  return out;
}
function parts(s,W){ // 每 24 行切成一段
  s=String(s||"").trim();if(!s)return [];const L=wrapLines(s,W),r=[];
  for(let i=0;i<L.length;i+=MAXL){const g=L.slice(i,i+MAXL);r.push({t:g.map(x=>x[0]+(x[1]?"\n":"")).join("").replace(/\n+$/,""),n:g.length});}
  return r;
}
function replySheet(wb,p){
  const rows=[["缺失","CODE","項目","中文","English"]],h=[26],mg=[],head=[],ln=n=>Math.min(405,Math.max(1,n)*16+6);
  p.defects.forEach((d,i)=>{if(!d._rep)return;
    parts(d.detail,WC+WE).forEach((x,k)=>{const r=rows.length;rows.push([k?"":"#"+(i+1),k?"":d.code||"","缺失詳情"+(k?"（續）":""),x.t,""]);h.push(ln(x.n));mg.push({s:{r,c:3},e:{r,c:4}});head.push(r);});
    REP.forEach(([k,lab])=>{const a=parts(d._rep[k+"Cn"],WC),b=parts(d._rep[k+"En"],WE);
      for(let j=0;j<Math.max(a.length,b.length);j++){rows.push(["#"+(i+1),d.code||"",lab+(j?"（續）":""),a[j]?a[j].t:"",b[j]?b[j].t:""]);h.push(ln(Math.max(2,a[j]?a[j].n:0,b[j]?b[j].n:0)));}});
  });
  const ws=XLSX.utils.aoa_to_sheet(rows),line={style:"thin",color:{rgb:"B9C6D2"}},border={top:line,bottom:line,left:line,right:line};
  rows.forEach((r,y)=>r.forEach((v,c)=>{const a=XLSX.utils.encode_cell({r:y,c});if(!ws[a])ws[a]={t:"s",v:""};const hd=head.includes(y);
    ws[a].s={font:{name:"Microsoft JhengHei",sz:10,bold:!y||hd||c===2,color:{rgb:y?"15262F":"FFFFFF"}},alignment:{vertical:y?"top":"center",horizontal:!y||c<2?"center":"left",wrapText:true},border,
      fill:!y?{fgColor:{rgb:"1E3A5F"}}:hd?{fgColor:{rgb:"E6F0F8"}}:undefined};}));
  ws["!cols"]=[{wch:7},{wch:11},{wch:24},{wch:WC},{wch:WE}];ws["!rows"]=h.map(x=>({hpt:x}));ws["!merges"]=mg;
  XLSX.utils.book_append_sheet(wb,ws,"公司對外回覆");
}
let libP=null;
function lib(){
  if(typeof XLSX!=="undefined")return Promise.resolve();
  if(libP)return libP;
  const add=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no();};document.head.appendChild(s);});
  libP=add("https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js").catch(()=>add("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"))
    .then(()=>{if(typeof XLSX==="undefined")throw 0;}).catch(()=>{libP=null;throw new Error("Excel 功能載入失敗，請確認網路後再按一次");});
  return libP;
}
/* 讀這一份的內容（只讀本船的） */
async function load(id){
  const ship=D.ship,q=encodeURIComponent;
  const r=((await api(`air_submissions?id=eq.${q(id)}&submitted_ship=eq.${q(ship)}&select=id,status,payload`))||[])[0];
  if(!r)throw new Error("找不到這份填單");
  const li=(D.air||[]).find(y=>String(y.id)===String(id));
  if(r.status!=="imported")throw {lock:r.status==="pending"?"pending":"off",li};
  const p=r.payload||{};let b=Object.assign({},p.basic||{}),defects=p.defects||[],pos=p.posComments||[],nRep=0;
  if(p.revBase==="company"&&Array.isArray(p.revView))defects=p.revView.map(i=>defects[i]).filter(Boolean).concat(defects.slice((p.baseDefects||[]).length));
  if(r.status==="imported"){
    let co=null,qid=id,n=0;
    while(!co&&qid&&n++<6){
      const s=await api(`sync_air?select=payload&payload->>ship=eq.${q(ship)}&payload->>importedFromQueueId=eq.${q(qid)}&limit=1`);
      co=s&&s[0]&&s[0].payload||null;
      if(!co){const m=await api(`sync_air?select=payload&payload->>ship=eq.${q(ship)}&payload->mergedQueueIds=cs.${q(JSON.stringify([+qid]))}&limit=1`);co=m&&m[0]&&m[0].payload||null;} // 併案匯入的
      if(!co){const x=(D.air||[]).find(y=>String(y.id)===String(qid));qid=x&&x.revOf;}
    }
    if(!co){if(li)li.xl={k:"norec"};throw {lock:"norec",li};}
    if(co){
      const ds=co.defects||[],o=[];
      (Array.isArray(co.viewOrder)?co.viewOrder:[]).map(Number).forEach(i=>{if(i>=0&&i<ds.length&&!o.includes(i))o.push(i);});
      ds.forEach((_,i)=>{if(!o.includes(i))o.push(i);});
      defects=o.filter(i=>ds[i]&&ds[i].mergedInto==null).map(i=>Object.assign({},ds[i],{_i:i}));
      /* 公司對外回覆：讀不到就讓下載失敗重試，不能默默給船上填寫的版本 */
      if(!defects.length){if(li)li.xl={k:"zero"};}
      else{
        const rp={};(await api(`air_reply_drafts?air_record_id=eq.${q(co.id)}&select=defect_idx,items,stage,confirmed_at`)||[]).forEach(x=>rp[x.defect_idx]=x);
        const s=airXlCalc({ds,nr:co.noReply},rp);if(li)li.xl=s;
        if(s.k==="part"||s.k==="none")throw {lock:s.k,li};
        defects.forEach(d=>{
          const x=rp[d._i];
          if(!x){d._src="船上填寫（公司尚未回覆）";return;}
          if(!(+x.stage>=3||x.confirmed_at)){d._src="船上填寫（公司回覆整理中）";return;}
          const it=(x.items&&x.items[0])||{},v={};
          ["opComment","immediateCause","corrective","rootCause","preventive"].forEach(k=>v[k]=[it[k+"Cn"],it[k+"En"]].map(s=>String(s||"").trim()).filter(Boolean).join("\n\n"));
          if(!Object.values(v).some(Boolean)){d._src="船上填寫（公司回覆沒有內容）";return;}
          Object.assign(d,v,{_rep:it});nRep++;d._src="公司回覆"+(x.confirmed_at?`（${String(x.confirmed_at).slice(0,10)} 確認）`:"");
        });
      }
      pos=co.posComments||pos;
      ["vtype","itype","date","place","oilco","inspector","flagType"].forEach(k=>{if(co[k]!=null&&co[k]!=="")b[k]=co[k];});
    }
  }
  const flat=v=>Array.isArray(v)?v.join("、"):v==null?"":v,keep=["photosBefore","photosAfter","people","_rep"];
  b.ship=b.ship||ship;Object.keys(b).forEach(k=>b[k]=flat(b[k]));
  defects=defects.map(d=>{const x={};Object.keys(d).forEach(k=>x[k]=keep.includes(k)?d[k]:flat(d[k]));return x;});
  return {basic:b,defects,posComments:pos,nRep};
}
const enDate=s=>{const d=pd(s);return d&&d.y?`${d.d}-${["January","February","March","April","May","June","July","August","September","October","November","December"][d.m-1]}-${d.y}`:String(s||"");};
function shipNm(c){let n="";try{const s=SHIPS.find(x=>x.code===c),z=s&&(s.en||s.label)||"";n=z.trim();}catch(e){}return n||c;}
function tip(msg,bad,stay){
  let t=document.getElementById("axlTip");
  if(!t){t=document.createElement("div");t.id="axlTip";t.setAttribute("role","status");document.body.appendChild(t);}
  t.textContent=msg;t.className=bad?"bad":"";t.style.display="block";clearTimeout(tip.t);if(!stay)tip.t=setTimeout(()=>t.style.display="none",bad?9000:5000);
}
const busy=new Set();
/* 2026-12-31 使用者：Excel 要包含照片，也讓船上下載 CAR 的 Word → kind："xlsx"／"car"；照片和 Word 由 car-word.js 處理（主系統同一份） */
function carItems(p){ // 有公司回覆的用公司版本（中、英分開）；不需公司回覆的用船上填寫的
  return p.defects.map((d,i)=>({df:d._rep?Object.assign({},d,{rootCause:"",corrective:"",preventive:""}):d,i,no:i+1,rp:d._rep||{opCommentCn:d.opComment,immediateCauseCn:d.immediateCause}}));
}
function save(blob,f){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=f;a.style.display="none";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},8000);}
window.airExcel=async function(id,kind){
  const car=kind==="car";
  if(busy.has(id))return;busy.add(id);
  const mark=on=>document.querySelectorAll(`[data-axl="${id}"]`).forEach(e=>{e.disabled=on;e.classList.toggle("ing",on);});
  mark(true);
  try{
    if(typeof CarWord==="undefined")throw new Error("下載元件沒有載入，請重新整理頁面");
    const [p]=await Promise.all([load(id),car?null:lib()]);
    if(car&&!p.defects.length){tip("這份沒有缺失，不用 CAR；需要存檔請下載 Excel");return;}
    const b=p.basic,safe=s=>String(s||"").trim().replace(/[\\\/:*?"<>|\s]+/g,"-");
    const iso=(pd(b.date)||{}).iso||safe(b.date);
    const f=[car?"CAR":"AfterInspectionReview",safe(b.ship),iso,safe(b.itype),p.nRep?"公司回覆":""].filter(Boolean).join("_")+(car?".docx":".xlsx");
    const nf=CarWord.count(p.defects);if(nf)tip(`照片讀取中…（共 ${nf} 個檔案，網路慢時請稍候）`,0,1);
    const ev=await CarWord.evidence(p.defects,(i,m)=>tip(`照片讀取中…（${i}／${m}）`,0,1));if(nf)tip("檔案製作中…",0,1);
    save(car?await CarWord.docx(CarWord.carBody(carItems(p),{vessel:shipNm(b.ship),itype:b.itype,place:b.place,date:enDate(b.date),bilingual:true},ev),{ev,lang:"bi"}):await CarWord.photoXlsx(airReviewBook(p),p.defects,ev),f);
    if(ev.failN)tip(`⚠ 已下載，但有 ${ev.failN} 個照片／附件讀取失敗，沒有放進檔案（檔案裡有註明）。網路穩定時請再下載一次`,true);
    else tip("✓ 已下載 "+f+(ev.total?`（含照片／附件 ${ev.total} 個${ev.cutN?`；${ev.cutN} 份 PDF 只放前 10 頁`:""}）`:"（這份沒有附照片）"));
    try{trackAct("下載","外部檢查線上填單",`${D.ship} 下載 ${car?"CAR Word":"Excel"}：${iso} ${b.itype||""}`);}catch(e){}
    try{renderAir();}catch(e){}
  }catch(e){if(e&&e.lock){tip("🔒 還不能下載："+note(e.li||{status:e.lock==="pending"?"pending":"imported",xl:{k:e.lock}}).t+(["pending","none","part"].includes(e.lock)?"。公司完成對外回覆後就會開放":""));try{renderAir();}catch(x){}return;}
    const m=String(e&&e.message||"");tip("⚠ 下載失敗："+(!m||/fetch|network|load failed/i.test(m)?"網路連線不穩":m)+"，請再試一次",true);}
  finally{busy.delete(id);mark(false);}
};
/* 按鈕旁的註記：ok＝可下載 */
function note(r){
  if(r.status==="pending")return {ok:false,t:"海技審核中"};
  if(r.status!=="imported")return {ok:false,off:true,t:"未採用"};
  const s=r.xl;if(!s)return {ok:true,t:""}; // 狀態沒讀到：按下去時再確認
  const d=pd(s.at);
  return {done:{ok:true,g:true,t:"公司已回覆"+(d?` ${d.m}/${d.d}`:"")},noreply:{ok:true,t:"不需公司回覆"},zero:{ok:true,t:"沒有缺失"},
    part:{ok:false,t:`公司回覆中 ${s.ok}／${s.n}`},none:{ok:false,t:"等公司回覆"},norec:{ok:false,t:"公司沒有這筆紀錄"}}[s.k]||{ok:true,t:""};
}
window.airExcelBtn=(id,where)=>{
  const r=(D.air||[]).find(x=>String(x.id)===String(id))||{},n=note(r);if(n.off)return "";
  const ic=n.ok?"M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14":"M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3";
  const bt=(k,t,h)=>`<button type="button" class="btn sm axl${n.ok?"":" lock"}" data-axl="${id}" onclick="airExcel(${id},'${k}')" title="${n.ok?h:n.t+"，還不能下載"}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ic}"/></svg> ${t}</button>`;
  const zero=!!r.xl&&r.xl.k==="zero";
  return `<span class="axl-w axl-${where}"><span class="axl-b">${bt("xlsx","Excel","下載 Excel（After Inspection Review，含照片）")}${zero?"":bt("car","CAR Word","下載 CAR Word 檔（中英文對照，含照片）")}</span>${n.t?`<small class="${n.g?"g":n.ok?"":"w"}">${n.t}</small>`:""}</span>`;
};
/* 電腦：最右邊獨立一欄；手機／平板直向或右邊開著查看視窗時：移到「查看」旁邊，不用左右滑 */
const st=document.createElement("style");st.id="axl-css";st.textContent=`
.axl{white-space:nowrap}.axl-b{display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.axl.lock,.axl.lock:hover{background:#eef1f4;color:#8794a0;border-color:#d5dce2}
.axl-w{display:inline-block;text-align:center;vertical-align:top}.axl-w small{display:block;font-size:11.5px;line-height:1.4;color:#6b7c88;margin-top:2px;white-space:nowrap}.axl-w small.g{color:#1f6b3e;font-weight:700}.axl-w small.w{color:#9a5b00;font-weight:700}
.axl.ing{opacity:.55;cursor:wait}
#p-air .axl-m{display:none}#p-air .axl-td{text-align:right;white-space:nowrap}
@media(max-width:820px){#p-air .axl-td{display:none}#p-air .axl-m{display:inline-block}#p-air #aList .btn.sm{min-height:36px}}
@media(max-width:640px){
#p-air #aList table.tb thead{display:none}
#p-air #aList table.tb tr{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;padding:11px 12px;border-top:1px solid var(--line)}
#p-air #aList table.tb tr:first-child{border-top:0}
#p-air #aList table.tb td{display:block;border:0;padding:0}
#p-air #aList table.tb td:nth-child(3)::before{content:"缺失 ";color:#6b7c88;font-size:12.5px}
#p-air #aList table.tb td:nth-child(4),#p-air #aList table.tb td:nth-child(5){grid-column:1/-1;white-space:normal!important}
#p-air #aList table.tb td.axl-td{display:none}
}
body.ps-on #p-air .axl-td{display:none}body.ps-on #p-air .axl-m{display:inline-block}
#axlTip{display:none;position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10050;max-width:92vw;background:#1a4c75;color:#fff;padding:10px 18px;border-radius:9px;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.28);word-break:break-word}
#axlTip.bad{background:#b3261e}`;document.head.appendChild(st);
try{if(typeof D!=="undefined"&&D.air&&document.querySelector("#aList table"))renderAir();}catch(e){}
})();
