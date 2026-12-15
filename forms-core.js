/* ════════ 2026-12-10 📄 表單收件控管（共用：主系統 forms.html／船上平台 forms-ship.html，兩個 repo 要一模一樣）════════
   流程：船上在平台上傳表單（PDF／照片）→ 甲板／輪機督導在主系統看檔案 → ✍ 核簽（把自己的簽名蓋在 PDF 上）
         或 ✓ 確認（不蓋章）或 ↩ 退回（寫原因）→ 核簽完成的 PDF 取代船上清單裡的檔案，這一期就結案。
   資料：app_db  forms_sub_<船代碼>  {list:[{id,code,per,files:[{name,url,path,type,size}],note,by,at,
                    st:"u"待確認|"r"退回|"k"已結案, rej:{why,by,at}, sign:{by,at}|null, ok:{by,at}, orig:[原始檔], hist:[舊的退回件]}]}
         app_db  forms_cfg        {start:"2026-12"}（從哪一期開始算缺件／逾期；沒有就用 DEF_START）
   檔案：Storage defect-photos 儲存桶 f/前兩碼/內容雜湊.副檔名（同一個檔只存一份，跟照片同一個桶）
   第一批：Excel 範本那 15 張（12/10 使用者）。督導分工預設 SEP-FM26／39＝輪機，其餘＝甲板（待使用者確認）。 */
const FormsCore=(()=>{
  const CLOUD={url:"https://iqmbircjokdzdssouwkr.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlxbWJpcmNqb2tkemRzc291d2tyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyNDAwODIsImV4cCI6MjA5NjgxNjA4Mn0.OZ2ez6ondz49kT90gwneYUXG7CbE8iiB6PnXE5fR6iY"};
  const BUCKET="defect-photos",FILE_MAX=10*1024*1024,DEF_START="2026-12",OPEN_FROM="2026-01";/* 12/10 使用者：2026 整年都可以收（開始月份之前的只是不算缺件／逾期） */
  const ALL=[1,2,3,4,5,6,7,8,9,10,11,12],Q=[3,6,9,12];
  /* ship："all" 全部船；"B" 散裝（代碼 B 開頭）；"T" 油輪（C／F／S／P 開頭） */
  const FORMS=[
    {c:"SAR-FM01",n:"季度船長查證紀錄",f:"季",m:Q,ship:"all",who:"dk"},
    {c:"SAR-FM02",n:"船長安全管理制度審查報告",f:"季",m:Q,ship:"all",who:"dk"},
    {c:"SEP-FM01",n:"年度船上應急操演計畫",f:"年",m:[12],ship:"B",who:"dk"},
    {c:"SEP-FM26",n:"每月防污設備檢查表",f:"月",m:ALL,ship:"B",who:"en"},
    {c:"SEP-FM27",n:"洩(漏)油／應急操演報告",f:"月",m:ALL,ship:"B",who:"dk"},
    {c:"SEP-FM37",n:"年度船上應急操演計畫",f:"年",m:[12],ship:"T",who:"dk"},
    {c:"SEP-FM38",n:"洩(漏)油／應急操演報告",f:"月",m:ALL,ship:"T",who:"dk"},
    {c:"SEP-FM39",n:"每月防污設備檢查表",f:"月",m:ALL,ship:"T",who:"en"},
    {c:"TDP-FM6-1",n:"季度法定演練摘要",f:"季",m:Q,ship:"all",who:"dk"},
    {c:"TDP-FM16",n:"強制性應急演練計畫",f:"年",m:[12],ship:"all",who:"dk"},
    {c:"TDP-FM17",n:"滅火演練報告",f:"月",m:ALL,ship:"all",who:"dk"},
    {c:"TDP-FM18",n:"棄船演練（放落）",f:"月",m:ALL,ship:"all",who:"dk",alt:["TDP-FM18-1"],altT:"可交 18 或 18-1（擇一）"},
    {c:"TDP-FM19",n:"棄船演練（著水）",f:"季",m:Q,ship:"all",who:"dk",alt:["TDP-FM19-1","TDP-FM19-2"],altT:"可交 19／19-1／19-2（擇一）",first:1},
    {c:"TDP-FM20",n:"緊急操舵演練報告",f:"季",m:Q,ship:"all",who:"dk",first:1},
    {c:"TDP-FM21",n:"進入密閉艙間救援演練",f:"2個月",m:[1,3,5,7,9,11],ship:"all",who:"dk",first:1},
    /* 12/10 使用者：應收清單上沒勾月份的也要放，但沒有強制頻率 → free（可上傳、不算缺件／逾期） */
    {c:"CEP-FM02",n:"公司應急操演",f:"不定期",m:[],free:1,ship:"all",who:"dk"},
    {c:"DCP-FM02-2",n:"航次寄送清單",f:"不定期",m:[],free:1,ship:"all",who:"dk"},
    {c:"MOC-FM01",n:"變更管理操作系統申請記錄表",f:"不定期",m:[],free:1,ship:"all",who:"dk"},
    {c:"SAR-FM06",n:"ISPS 報告",f:"不定期",m:[],free:1,ship:"all",who:"dk"},
    {c:"SAR-FM21",n:"動態航行檢查評估表",f:"不定期",m:[],free:1,ship:"all",who:"dk"}
  ];
  const WHO={dk:"甲板",en:"輪機"};
  const isBulk=s=>/^B/i.test(String(s||"").replace(/\s/g,""));
  /* 適用船舶：照「表單收件核對範本1209.xlsx」應收清單 D 欄＋船舶清單（35 艘；F25、F26、PH、PI 不在清單 → 不用交） */
  const FLEET={B:["B105","B106","B107","B108","B201","B202","BF","BG","BH","BI","BJ","BK","BL","BM","BN"],
    T:["CI","CJ","CL","CM","CN","CO","F27","F28","F29","F30","F31","F32","F33","F34","F35","F36","SA","SE","SR","SS"]};
  const applies=(f,s)=>{const c=String(s||"").replace(/\s/g,"").toUpperCase(),b=FLEET.B.includes(c),t=FLEET.T.includes(c);if(!b&&!t)return false;return f.ship==="all"||(f.ship==="B"?b:t);};
  const formOf=c=>FORMS.find(f=>f.c===c||(f.alt||[]).includes(c));
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const pad=n=>String(n).padStart(2,"0");
  const perKey=(y,m)=>`${y}-${pad(m)}`;
  const perY=p=>+String(p).slice(0,4),perM=p=>+String(p).slice(5,7);
  function perLabel(f,p){const y=perY(p),m=perM(p);if(f.f==="年")return `${y} 年`;if(f.f==="季")return `${y} Q${Math.ceil(m/3)}`;if(f.f==="2個月")return `${y}/${pad(m-1||12)}～${pad(m)}`;return `${y}/${pad(m)}`;}
  /* 截止日：期末那個月的最後一天＋10 天 */
  function dueOf(p){const y=perY(p),m=perM(p);const d=new Date(y,m,0);d.setDate(d.getDate()+10);d.setHours(23,59,59);return d;}
  const fmtD=d=>{d=new Date(d);return `${d.getMonth()+1}/${d.getDate()}`;};
  const fmtT=t=>{if(!t)return "";const d=new Date(t);return `${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;};
  const nowPer=()=>{const d=new Date();return perKey(d.getFullYear(),d.getMonth()+1);};
  /* 某表單從 start 到 until（含）的各期 */
  function periods(f,start,until){const out=[];let y=perY(start),m=perM(start);const Y=perY(until),M=perM(until);
    while(y<Y||(y===Y&&m<=M)){if(f.m.includes(m))out.push(perKey(y,m));m++;if(m>12){m=1;y++;}}return out;}
  /* 這一期「現在該交」的那期：月底還沒到的這期（本月或本季末、年底） */
  function openPer(f,ref){const d=ref?new Date(ref):new Date();let y=d.getFullYear(),m=d.getMonth()+1;for(let i=0;i<24;i++){if(f.m.includes(m))return perKey(y,m);m++;if(m>12){m=1;y++;}}return null;}
  /* 某船某表單某期的狀態：k 已結案、u 待確認、r 退回、x 逾期、w 還沒到期、n 不用交、s 尚未開始（首份起算的表單還沒交過） */
  function subOf(list,f,p){return (list||[]).filter(x=>(x.code===f.c||(f.alt||[]).includes(x.code))&&x.per===p).sort((a,b)=>(b.at||0)-(a.at||0))[0]||null;}
  function stOf(list,f,ship,p,start){
    if(!applies(f,ship))return "n";
    if(f.free){const s=subOf(list,f,p);return s?(s.st||"u"):"n";}/* 不定期：有交才有狀態 */
    if(!f.m.includes(perM(p)))return "n";
    const s=subOf(list,f,p);if(s)return s.st||"u";
    if(p<(start||DEF_START))return p>=OPEN_FROM?"p":"n";
    if(f.first&&!(list||[]).some(x=>x.code===f.c||(f.alt||[]).includes(x.code)))return "s";
    return Date.now()>dueOf(p).getTime()?"x":"w";
  }
  const ST={k:["已結案","#1f7a44","#e6f4ec"],u:["待督導確認","#a4520f","#fff4e6"],r:["退回・待補件","#b63a2b","#fdecea"],x:["逾期未交","#b63a2b","#fdecea"],w:["還沒到期","#6b7a88","#eef1f4"],n:["不用交","#aab4bd","#f6f8fa"],s:["尚未開始","#6b7a88","#eef1f4"],p:["可補交（不算缺件）","#6b7a88","#f6f8fa"]};
  const SYM={k:"✔",u:"待",r:"退",x:"✘",w:"…",n:"–",s:"·",p:"＋"};
  const pill=st=>{const a=ST[st]||ST.w;return `<span class="fm-st" style="color:${a[1]};background:${a[2]}">${a[0]}</span>`;};
  /* ── 雲端 ── */
  const H=x=>Object.assign({"apikey":CLOUD.key,"Authorization":"Bearer "+CLOUD.key,"Content-Type":"application/json"},x||{});
  async function api(p,o){const r=await fetch(`${CLOUD.url}/rest/v1/${p}`,Object.assign({headers:H()},o||{}));if(!r.ok){const t=await r.text().catch(()=>"");throw new Error("HTTP "+r.status+" "+t.slice(0,100));}const t=await r.text();return t?JSON.parse(t):null;}
  async function getKey(k){const r=await api(`app_db?select=payload&k=eq.${encodeURIComponent(k)}`);return r&&r[0]?r[0].payload:null;}
  async function setKey(k,payload,by){await api("app_db?on_conflict=k",{method:"POST",headers:H({"Prefer":"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify([{k,payload,updated:Date.now(),by:by||""}])});}
  const subKey=s=>"forms_sub_"+String(s).replace(/\s/g,"");
  async function loadShip(s){const p=await getKey(subKey(s));return (p&&p.list)||[];}
  async function loadAll(){const r=await api("app_db?select=k,payload&k=like.forms_sub_*")||[];const o={};r.forEach(x=>{o[x.k.replace(/^forms_sub_/,"")]=(x.payload&&x.payload.list)||[];});return o;}
  async function loadCfg(){try{return (await getKey("forms_cfg"))||{};}catch(e){return {};}}
  /* 讀最新 → 只改一筆 → 寫回（不會蓋掉別人剛交的） */
  async function mutate(s,fn,by){const list=await loadShip(s);const r=fn(list);if(r===false)return list;await setKey(subKey(s),{list,at:Date.now()},by);return list;}
  async function sha(buf){const h=await crypto.subtle.digest("SHA-256",buf);return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("");}
  /* 檔案上 Storage：f/前兩碼/雜湊.副檔名（檔名只用英數，Storage 不收中文） */
  async function upload(file,name){
    if(file.size>FILE_MAX)throw new Error(`「${name||file.name}」超過 10MB（${(file.size/1048576).toFixed(1)}MB），請壓縮或拆檔`);
    if(navigator.onLine===false)throw new Error("需要連網才能上傳");
    const buf=await file.arrayBuffer(),h=await sha(buf);
    const isPdf=file.type==="application/pdf"||/\.pdf$/i.test(name||file.name||"");
    const ext=isPdf?"pdf":((/\.(jpe?g|png|webp|heic)$/i.exec(name||file.name||"")||[,"jpg"])[1].toLowerCase());
    const type=isPdf?"application/pdf":(file.type||"image/jpeg");
    const path=`f/${h.slice(0,2)}/${h}.${ext}`;
    const r=await fetch(`${CLOUD.url}/storage/v1/object/${BUCKET}/${path}`,{method:"POST",headers:{"apikey":CLOUD.key,"Authorization":"Bearer "+CLOUD.key,"Content-Type":type,"x-upsert":"false"},body:new Blob([buf],{type})});
    if(!r.ok){const t=await r.text().catch(()=>"");if(!(r.status===409||/exists|duplicate/i.test(t)))throw new Error(`上傳失敗 HTTP ${r.status} ${t.slice(0,80)}`);}
    return {name:name||file.name||("file."+ext),url:`${CLOUD.url}/storage/v1/object/public/${BUCKET}/${path}`,path,type,size:file.size};
  }
  const isPdfF=x=>x&&(x.type==="application/pdf"||/\.pdf(\?|#|$)/i.test(x.url||x.name||""));
  const fileLinks=(files)=>(files||[]).map(x=>`<a class="fm-file" href="${esc(x.url)}" target="_blank" rel="noopener">${isPdfF(x)?"📄":"🖼"} ${esc(x.name)}</a>`).join(" ");
  const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  /* 共用樣式 */
  const CSS=`.fm-st{display:inline-block;font-size:12px;border-radius:10px;padding:1px 8px;white-space:nowrap;font-weight:700}
  .fm-file{display:inline-block;border:1px solid #d9e1e8;border-radius:7px;padding:2px 8px;margin:2px 4px 2px 0;color:#1a4c75;text-decoration:none;font-size:12.5px;background:#fff;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}
  .fm-file:hover{border-color:#1a4c75}`;
  return {CLOUD,FORMS,FLEET,WHO,ALL,isBulk,applies,formOf,esc,pad,perKey,perY,perM,perLabel,dueOf,fmtD,fmtT,nowPer,periods,openPer,subOf,stOf,ST,SYM,pill,
    api,getKey,setKey,subKey,loadShip,loadAll,loadCfg,mutate,upload,isPdfF,fileLinks,newId,DEF_START,OPEN_FROM,CSS,FILE_MAX};
})();
