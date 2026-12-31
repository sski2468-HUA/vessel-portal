/* ════════ 2026-12-31 CAR 匯出：照片證據一起放進檔案（主系統、船舶平台共用，兩個資料夾內容要一樣）════════
   ・證據＝船上填單附的 矯正前／矯正後（photosBefore／photosAfter）＋追蹤更新附的檔案（followUp.log[].files）
   ・PDF 附件也算證據：每一頁轉成圖片放進去（每份最多 10 頁，裁掉白邊）
   ・Word 產生真正的 .docx（圖片存在檔案裡，寄出去、離線都看得到）；原本是網頁格式的 .doc，放不進圖片
   ・讀不到的檔案一定要寫在文件上並回報，不能默默少掉
   ・可匯入的 Word（2026-12-31）：<div data-ev="第幾條" data-g="before"> 只放那一組；每張圖的替代文字記住原本的照片（FPMCREF），匯入時用 readPhotos 帶回來
   CarWord.evidence(缺失陣列,進度) → 每條的圖片；CarWord.docx(html,{ev,lang,landscape}) → Blob；
   html 裡用 <div data-ev="第幾條"></div> 標出照片要放的位置。CarWord.photoXlsx(wb,缺失陣列,ev) → 有「照片證據」工作表的 Excel */
window.CarWord=(function(){
  const CDN="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/",MAXP=10;
  const X=s=>String(s==null?"":s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const H=s=>X(s).replace(/\r\n?|\n/g,"<br/>");
  const isPdf=f=>!!f&&(f.type==="application/pdf"||/\.pdf$/i.test(f.name||"")||/\.pdf(\?|#|$)/i.test(f.url||"")||/^data:application\/pdf/i.test(f.dataUrl||""));
  const addJs=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error("元件載入失敗，請確認網路後再按一次"));};document.head.appendChild(s);});
  let zp=null,pp=null,wk=null;
  async function zipLib(){
    if(!window.JSZip){zp=zp||addJs("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js").catch(()=>addJs("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"));try{await zp;}catch(e){zp=null;throw e;}}
    return window.JSZip;
  }
  /* 主系統已內嵌 pdf.js；船舶平台要用到才從網路載入。解讀放到背景做，畫面不會卡 */
  async function pdfLib(){
    if(!window.pdfjsLib){pp=pp||addJs(CDN+"build/pdf.min.js");try{await pp;}catch(e){pp=null;throw e;}}
    if(!wk||wk.destroyed){wk=null;try{
      const s=[...document.scripts].find(x=>!x.src&&x.textContent.slice(0,6000).includes("pdfjsWorker=t()"));let t=s&&s.textContent;
      if(!t){const r=await fetch(CDN+"build/pdf.worker.min.js");if(r.ok)t=await r.text();}
      if(t){const u=URL.createObjectURL(new Blob([t],{type:"text/javascript"}));pdfjsLib.GlobalWorkerOptions.workerSrc=u;wk=new pdfjsLib.PDFWorker({port:new Worker(u)});}
    }catch(e){console.warn("CAR pdf worker",e);wk=null;}}
    return pdfjsLib;
  }
  /* ── 圖片 ── */
  const jpg=c=>new Promise((ok,no)=>c.toBlob(async b=>{if(!b)return no(new Error("轉檔失敗"));ok(new Uint8Array(await b.arrayBuffer()));},"image/jpeg",.84));
  const mk=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);return [c,g];};
  async function grab(f){
    const src=f.url||f.dataUrl;if(!src)throw new Error("還沒上傳完成");let er;
    for(let i=0;i<3;i++){try{const r=await fetch(src);if(r.ok)return await r.blob();er=new Error("HTTP "+r.status);if(r.status<500)break;}catch(e){er=e;}await new Promise(k=>setTimeout(k,500*(i+1)));}
    throw er;
  }
  async function photo(f){
    const b=await grab(f);let im;
    try{im=await createImageBitmap(b,{imageOrientation:"from-image"});}
    catch(e){im=await new Promise((ok,no)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i);};i.onerror=()=>{URL.revokeObjectURL(u);no(new Error("不是可以顯示的圖片格式"));};i.src=u;});}
    const w=im.width,h=im.height,k=Math.min(1,1500/Math.max(w,h)),[c,g]=mk(w*k,h*k);g.drawImage(im,0,0,c.width,c.height);if(im.close)im.close();
    return [{u8:await jpg(c),w:c.width,h:c.height,cm:c.width/37.8}];
  }
  function trim(c,g){ // 裁掉白邊；整頁空白回傳 null
    const {width:w,height:h}=c,d=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const i=(y*w+x)*4;if(d[i]<244||d[i+1]<244||d[i+2]<244){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
    if(x1<0)return null;const p=14;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(w,x1+p);y1=Math.min(h,y1+p);
    const [o,q]=mk(x1-x0,y1-y0);q.drawImage(c,-x0,-y0);return o;
  }
  async function pdf(f){
    const L=await pdfLib(),b=await grab(f),o={data:new Uint8Array(await b.arrayBuffer()),cMapUrl:CDN+"cmaps/",cMapPacked:true,standardFontDataUrl:CDN+"standard_fonts/"};if(wk)o.worker=wk;
    const d=await L.getDocument(o).promise,out=[];
    try{const n=Math.min(d.numPages,MAXP);
      for(let i=1;i<=n;i++){const pg=await d.getPage(i),v0=pg.getViewport({scale:1}),s=Math.min(3,1500/Math.max(v0.width,v0.height)),v=pg.getViewport({scale:s}),[c,g]=mk(v.width,v.height);
        await pg.render({canvasContext:g,viewport:v,intent:"print"}).promise;const t=trim(c,g);if(t)out.push({u8:await jpg(t),w:t.width,h:t.height,cm:t.width/s/72*2.54,pdf:1,page:i,pages:d.numPages});pg.cleanup();}
      out.total=d.numPages;}
    finally{try{d.destroy();}catch(e){}}
    return out;
  }
  const same=(a,b)=>a===b||(a.length===b.length&&a.every((v,i)=>v===b[i])); // 同一張照片重複上傳 → 只放一次
  const files=d=>({before:(d&&d.photosBefore)||[],after:(d&&d.photosAfter)||[],follow:[].concat(...(((d&&d.followUp&&d.followUp.log)||[]).map(l=>(l&&l.files)||[])))});
  const count=ds=>ds.reduce((a,d)=>{const f=files(d);return a+[f.before,f.after,f.follow].reduce((x,l)=>x+l.filter(Boolean).length,0);},0);
  async function evidence(ds,prog,keepDup){
    const memo=new Map(),jobs=[],ev=ds.map(d=>{const F=files(d),r={g:[],fail:[],cut:[],lost:[]},seen=new Set();
      ["before","after","follow"].forEach(k=>{const L=F[k].filter(Boolean).map(f=>typeof f==="string"?{url:f}:f).filter(f=>{const u=k+"|"+(f.url||f.dataUrl||Math.random());if(seen.has(u))return false;seen.add(u);return !(k==="follow"&&f.url&&(seen.has("before|"+f.url)||seen.has("after|"+f.url)));});
        if(!L.length)return;const g={k,items:[],slot:[]};r.g.push(g);L.forEach((f,j)=>jobs.push({f,g,j,r}));});return r;});
    let i=0,done=0;const one=async()=>{while(i<jobs.length){const {f,g,j,r}=jobs[i++],key=f.url||f.dataUrl||f,nm=f.name||(isPdf(f)?"附件.pdf":"照片");
      try{if(!memo.has(key))memo.set(key,isPdf(f)?pdf(f):photo(f));const a=await memo.get(key);g.slot[j]=a.map(x=>Object.assign({name:nm,f},x));if(a.total>MAXP)r.cut.push({name:nm,total:a.total});if(!a.length){r.fail.push(nm+"（空白頁）");r.lost.push({k:g.k,f});}}
      catch(e){console.warn("CAR 證據讀取失敗",nm,e);r.fail.push(nm);r.lost.push({k:g.k,f});}
      done++;if(prog)prog(done,jobs.length);}};
    await Promise.all([one(),one(),one()]);
    ev.forEach(r=>r.g.forEach(g=>{const a=[].concat(...g.slot.filter(Boolean));g.items=keepDup?a:a.filter((x,i)=>!a.slice(0,i).some(y=>same(x.u8,y.u8)));delete g.slot;}));
    ev.total=jobs.length;ev.failN=ev.reduce((a,r)=>a+r.fail.length,0);ev.cutN=ev.reduce((a,r)=>a+r.cut.length,0);return ev;
  }
  /* 照片的來源記號：只記已經在雲端的檔案（有網址） */
  const REF="FPMCREF:",ref=f=>f&&f.url?REF+encodeURIComponent(JSON.stringify({name:f.name||"",url:f.url,path:f.path,type:f.type,size:f.size})):"";
  const unref=s=>{const m=/FPMCREF:([\w.!~*'()%-]+)/.exec(s||"");if(!m)return null;try{const o=JSON.parse(decodeURIComponent(m[1]));return o&&/^https:\/\//.test(o.url||"")?o:null;}catch(e){return null;}};
  /* 從 .docx 讀照片：把每張圖換成 <img data-i="n">，回傳 {xml,imgs,bad}。系統放的照片→原本那個檔案；使用者自己貼的→轉成 JPG */
  async function readPhotos(zip,xml){
    const imgs=[],jobs=[];let bad=0;const rf=zip.file("word/_rels/document.xml.rels"),rel={};
    if(rf)((await rf.async("string")).match(/<Relationship\b[^>]*>/g)||[]).forEach(r=>{const i=/\bId="([^"]+)"/.exec(r),t=/\bTarget="([^"]+)"/.exec(r);if(i&&t)rel[i[1]]=t[1];});
    xml=xml.replace(/<w:drawing>[\s\S]*?<\/w:drawing>/g,d=>{const o=unref((/<wp:docPr\b[^>]*\bdescr="([^"]*)"/.exec(d)||[])[1]),e=(/r:embed="([^"]+)"/.exec(d)||[])[1];if(!o&&!e)return "";
      const n=imgs.push(o)-1;if(!o)jobs.push([n,e]);return `<img data-i="${n}">`;});
    for(const [n,e] of jobs){try{const p=rel[e]||"",z=zip.file(p[0]==="/"?p.slice(1):"word/"+p);if(!z)throw new Error("找不到圖檔");
        const [a]=await photo({url:URL.createObjectURL(await z.async("blob"))});let s="";for(let i=0;i<a.u8.length;i+=8192)s+=String.fromCharCode.apply(null,a.u8.subarray(i,i+8192));imgs[n]={name:"Word照片"+(n+1)+".jpg",dataUrl:"data:image/jpeg;base64,"+btoa(s)};
      }catch(x){console.warn("Word 裡的圖片讀不到",x);bad++;}}
    return {xml,imgs,bad};
  }
  const LAB={en:{before:"Before rectification",after:"After rectification",follow:"Follow-up evidence"},bi:{before:"矯正前 Before rectification",after:"矯正後 After rectification",follow:"追蹤更新 Follow-up evidence"}};
  const has=r=>!!r&&(r.g.some(g=>g.items.length)||r.fail.length>0);
  /* ── HTML → Word（只處理這幾種匯出用到的標籤：p div table b span a br hr）── */
  async function docx(html,o){
    o=o||{};const Z=await zipLib(),land=o.landscape!==false,PW=land?16838:11906,PH=land?11906:16838,MG=1020,CW=PW-MG*2,ev=o.ev||[],lang=o.lang||"bi";
    const media=[];const root=new DOMParser().parseFromString("<body>"+html+"</body>","text/html").body;
    const hex=c=>{const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c||"");return m?[1,2,3].map(i=>(+m[i]).toString(16).padStart(2,"0")).join("").toUpperCase():/^#[0-9a-f]{6}$/i.test(c||"")?c.slice(1).toUpperCase():"";};
    const pt=v=>{const m=/^([\d.]+)(pt|px)?$/.exec(String(v||"").trim());return m?(m[2]==="px"?m[1]*.75:+m[1]):null;};
    const sty=(e,s)=>{const r=Object.assign({},s),q=e.style||{};if(/^(B|STRONG|TH)$/.test(e.tagName)||/^(bold|[6-9]00)$/.test(q.fontWeight))r.b=1;const z=pt(q.fontSize);if(z)r.sz=Math.round(z*2);const c=hex(q.color);if(c)r.c=c;return r;};
    const run=(t,s)=>`<w:r><w:rPr>${s.b?"<w:b/>":""}${s.c?`<w:color w:val="${s.c}"/>`:""}<w:sz w:val="${s.sz||24}"/><w:szCs w:val="${s.sz||24}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
    function flow(node,st,width){
      const W={out:"",run:"",pp:{},brk:false};
      const emit=(force,s)=>{if(!W.run&&!force)return;const p=W.pp;
        W.out+=`<w:p><w:pPr>${p.keep?"<w:keepNext/>":""}${W.brk?"<w:pageBreakBefore/>":""}${p.top||p.bot?`<w:pBdr>${p.top?'<w:top w:val="dashed" w:sz="4" w:space="3" w:color="9AA9B8"/>':""}${p.bot?'<w:bottom w:val="single" w:sz="4" w:space="1" w:color="B9C6D2"/>':""}</w:pBdr>`:""}${p.bg?`<w:shd w:val="clear" w:color="auto" w:fill="${p.bg}"/>`:""}<w:spacing w:before="${p.first?0:p.mt||0}" w:after="${p.mb||0}"/>${W.run?"":`<w:rPr><w:sz w:val="${(s&&s.sz)||24}"/></w:rPr>`}</w:pPr>${W.run}</w:p>`;
        W.run="";W.brk=false;p.top=0;p.mt=0;};
      const walk=(n,s)=>{n.childNodes.forEach(c=>{
        if(c.nodeType===3){let t=c.nodeValue.replace(/[ \t\r\n]+/g," ");if(!W.run)t=t.replace(/^ /,"");if(t)W.run+=run(t,s);return;}
        if(c.nodeType!==1)return;const q=c.style||{};
        if(c.tagName==="BR"){if(/always|page/.test(q.pageBreakBefore||q.breakBefore||"")){emit();W.brk=true;}else emit(true,s);return;}
        if(c.dataset&&c.dataset.ev!=null){emit();W.out+=c.dataset.g?group(ev[+c.dataset.ev],c.dataset.g,width):photos(ev[+c.dataset.ev],width);return;}
        if(c.tagName==="HR"){emit();W.pp={bot:1};emit(true,{sz:8});W.pp={};return;}
        if(c.tagName==="TABLE"){emit();W.out+=table(c,s,width);return;}
        const s2=sty(c,s);
        if(/^(P|DIV|H1|H2|H3)$/.test(c.tagName)){emit();const old=W.pp,m=k=>{const v=pt(q[k]);return v==null?null:Math.round(v*20);};
          W.pp={mt:m("marginTop")!=null?m("marginTop"):(c.tagName==="P"?120:0),mb:m("marginBottom")!=null?m("marginBottom"):(c.tagName==="P"?60:0),bg:hex(q.backgroundColor),top:/dashed|solid/.test(q.borderTopStyle||"")};
          walk(c,s2);emit();W.pp=old;return;}
        walk(c,s2);});};
      walk(node,st);emit();return W;
    }
    function table(t,s,width){
      const R=[...t.rows].filter(r=>r.cells.length);if(!R.length)return "";const n=Math.max(...R.map(r=>r.cells.length)),w1=Math.min(Math.round((+((R.find(r=>r.cells[0].getAttribute("width"))||R[0]).cells[0].getAttribute("width"))||150)*15),Math.round(width*.3));
      const cols=n<2?[width]:[w1,...Array(n-1).fill(Math.floor((width-w1)/(n-1)))],B=k=>`<w:${k} w:val="single" w:sz="4" w:space="0" w:color="7F8C97"/>`;
      return `<w:tbl><w:tblPr><w:tblW w:w="${width}" w:type="dxa"/><w:tblBorders>${["top","left","bottom","right","insideH","insideV"].map(B).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cols.map(c=>`<w:gridCol w:w="${c}"/>`).join("")}</w:tblGrid>`+
        R.map(r=>`<w:tr>${[...r.cells].map((c,i)=>{const bg=hex(c.style.backgroundColor),W=flow(c,sty(c,s),cols[i]-220);return `<w:tc><w:tcPr><w:tcW w:w="${cols[i]}" w:type="dxa"/>${bg?`<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>`:""}</w:tcPr>${W.out||"<w:p/>"}</w:tc>`;}).join("")}</w:tr>`).join("")+`</w:tbl>`;
    }
    function pic(i,mw,mh){const k=Math.min(mw/i.cm,mh/(i.cm*i.h/i.w),1),W=Math.round(i.cm*k*360000),h=Math.round(W*i.h/i.w),n=media.push(i.u8),nm=X(lang==="en"?"Evidence "+n:i.name+(i.pages>1?` ${i.page}/${i.pages}`:""));
            return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${W}" cy="${h}"/><wp:docPr id="${n}" name="${nm}" descr="${i.ref?ref(i.f)||nm:nm}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="image${n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIm${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:ln w="6350"><a:solidFill><a:srgbClr val="B9C6D2"/></a:solidFill></a:ln></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;}
    /* 可匯入的 Word：只放一組（矯正前或矯正後），讀不到的檔案也用隱藏文字記住，匯入時不會少 */
    function group(r,k,width){
      if(!r)return "";const cw=width/567,g=r.g.find(x=>x.k===k),L=g?g.items.map(i=>Object.assign({},i,{ref:1})):[],per=2,mw=(cw-.25*per)/per;let x="";
      if(L.length)x+=`<w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr>`+L.map(i=>pic(i,mw,i.pdf?11:7)).join(`<w:r><w:t xml:space="preserve"> </w:t></w:r>`)+`</w:p>`;
      r.lost.filter(l=>l.k===k).forEach(l=>{x+=`<w:p>${run("（這個附件現在讀不到，沒有顯示："+(l.f.name||"照片")+"）",{sz:18,c:"C0392B"})}<w:r><w:rPr><w:vanish/><w:sz w:val="4"/></w:rPr><w:t>${X(ref(l.f))}</w:t></w:r></w:p>`;});
      return x;
    }
    function photos(r,width){
      if(!has(r))return "";const cw=width/567,P=(t,s,keep)=>`<w:p><w:pPr>${keep?"<w:keepNext/>":""}<w:spacing w:before="80" w:after="40"/></w:pPr>${run(t,s)}</w:p>`;let x="";
      const hd=g=>P(LAB[lang][g.k],{b:1,sz:22,c:"1A4C75"},true);
      /* 改善前、改善後各一張：並排，方便對照也省頁數 */
      const bf=r.g.find(g=>g.k==="before"),af=r.g.find(g=>g.k==="after"),pair=bf&&af&&bf.items.length===1&&af.items.length===1;
      if(pair){const w=Math.floor(width/2);x+=`<w:tbl><w:tblPr><w:tblW w:w="${w*2}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${w}"/><w:gridCol w:w="${w}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${[bf,af].map(g=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${hd(g)}<w:p><w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr>${pic(g.items[0],w/567-.25,g.items[0].pdf?13:9)}</w:p></w:tc>`).join("")}</w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="60" w:lineRule="exact"/></w:pPr></w:p>`;}
      r.g.forEach(g=>{if(!g.items.length||(pair&&(g===bf||g===af)))return;x+=hd(g);
        const ph=g.items.filter(i=>!i.pdf),pd=g.items.filter(i=>i.pdf);
        [[ph,ph.length>2?3:2,ph.length>2?7.5:9],[pd,2,14]].forEach(([L,per,mh])=>{if(!L.length)return;const mw=(cw-.25*per)/per;
          x+=`<w:p><w:pPr><w:spacing w:before="0" w:after="80"/></w:pPr>`+L.map(i=>pic(i,mw,mh)).join(`<w:r><w:t xml:space="preserve"> </w:t></w:r>`)+`</w:p>`;});});

      r.cut.forEach(c=>x+=P(lang==="en"?`(Attachment: first ${MAXP} of ${c.total} pages shown)`:`（${c.name} 共 ${c.total} 頁，只放前 ${MAXP} 頁）`,{sz:18,c:"666666"}));
      r.fail.forEach(f=>x+=P(lang==="en"?`(One attachment could not be loaded: ${f})`:`（這個附件讀取失敗，沒有放進來：${f}）`,{sz:18,c:"C0392B"}));
      return x;
    }
    const body=flow(root,{sz:24},CW).out,NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"',HD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',RT="http://schemas.openxmlformats.org/officeDocument/2006/relationships/",z=new Z();
    z.file("[Content_Types].xml",HD+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/></Types>');
    z.file("_rels/.rels",HD+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}officeDocument" Target="word/document.xml"/></Relationships>`);
    z.file("word/_rels/document.xml.rels",HD+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${RT}settings" Target="settings.xml"/>${media.map((_,i)=>`<Relationship Id="rIm${i+1}" Type="${RT}image" Target="media/image${i+1}.jpg"/>`).join("")}</Relationships>`);
    z.file("word/settings.xml",HD+`<w:settings ${NS}><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`);
    z.file("word/styles.xml",HD+`<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Microsoft JhengHei"/><w:sz w:val="24"/><w:lang w:val="en-US" w:eastAsia="zh-TW"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`);
    z.file("word/document.xml",HD+`<w:document ${NS}><w:body>${body}<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p><w:sectPr><w:pgSz w:w="${PW}" w:h="${PH}"${land?' w:orient="landscape"':""}/><w:pgMar w:top="${MG}" w:right="${MG}" w:bottom="${MG}" w:left="${MG}" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    media.forEach((u,i)=>z.file(`word/media/image${i+1}.jpg`,u));
    return z.generateAsync({type:"blob",compression:"DEFLATE",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
  }
  /* ── 官方 CAR 版面 ──  items：[{df,rp,i＝原始序號,no＝調整後的編號}]（順序由呼叫的人排好）
     o：{vessel,itype,place,date,bilingual 中英文,marks 帶匯入標記,notes 沒填的顯示紅字提醒} */
  function carBody(items,o,ev){
    const F="font-size:12pt",note='<span style="color:#c0392b">（尚未填寫英文版，請至「海技對外回覆」補上後再重新匯出）</span>',none='<span style="color:#999999">—</span>';
    const lab=t=>`<td width="150" style="background:#f2f2f2;${F}"><b>${t}</b></td>`,mk=t=>o.marks?`<span style="font-size:8pt;color:#bbbbbb">[${t}]</span><br/>`:"";
    const one=(v,t)=>`<td style="${F}">${t?mk(t):""}${v?H(v):t&&o.marks?"":none}${t&&o.marks?"<br/>"+mk("/FIELD"):""}</td>`;
    /* 還沒填的提醒要放在標記外面，不然匯入回填時會被當成內容 */
    const part=(v,t,l,css,miss)=>`${mk(t+" - "+l)}${v?`<div style="${css}">${H(v)}</div>`:""}${mk("/FIELD")}${v||!o.notes?"":`<div style="color:${l==="EN"?"#c0392b":"#999999"}">${miss}</div>`}`;
    const rep=(cn,en,t)=>o.bilingual?`<td style="${F}">${part(cn,t,"中文","color:#555555","（中文尚未填寫）")}${part(en,t,"EN","margin-top:4pt","（English not filled in yet）")}${!cn&&!en&&!o.notes?none:""}</td>`:`<td style="${F}">${en?H(en):o.notes?note:none}</td>`;
    return items.map(({df,rp,i,no},k)=>{rp=rp||{};const e=has(ev&&ev[k]);
      return `${k?'<br style="page-break-before:always"/>':""}${o.marks?`<p style="font-size:8pt;color:#bbbbbb;margin:0pt">===DEFICIENCY ${i+1}===</p>`:""}
        <p style="font-size:18pt;font-weight:bold;margin-top:0pt;margin-bottom:2pt">M.V."${X(o.vessel)}" -${X(o.itype)}- Corrective Action Report (CAR)</p>
        <p style="${F};margin-top:0pt;margin-bottom:10pt">Port: ${X(o.place)}&nbsp;&nbsp;&nbsp;&nbsp;Inspection date: ${X(o.date)}</p>
        <table><tr>${lab("Deficiency No.")}${one(String(no))}</tr><tr>${lab("Description")}${one(df.detail,"DESCRIPTION")}</tr><tr>${lab("Code")}${one(df.code,"CODE")}</tr><tr>${lab("Action Taken")}${one(df.psc,"ACTION TAKEN")}</tr>
          <tr>${lab("Initial operator's<br/>comments")}${rep(rp.opCommentCn,rp.opCommentEn,"INITIAL OPERATOR COMMENT")}</tr>
          <tr>${lab("Immediate cause")}${rep(rp.immediateCauseCn,rp.immediateCauseEn,"IMMEDIATE CAUSE")}</tr>
          <tr>${lab("Root cause<br/>analysis")}${rep(rp.rootCauseCn||df.rootCause,rp.rootCauseEn,"ROOT CAUSE")}</tr>
          <tr>${lab("Corrective<br/>actions")}${rep(rp.correctiveCn||df.corrective,rp.correctiveEn,"CORRECTIVE ACTION")}</tr>
          <tr>${lab("Preventive<br/>actions")}${rep(rp.preventiveCn||df.preventive,rp.preventiveEn,"PREVENTIVE MEASURES")}</tr>
          <tr>${lab("Supporting<br/>Material")}<td style="${F}">${rp.supportingMaterial?H(rp.supportingMaterial):e?"":o.bilingual&&o.notes?"（尚未填寫）":none}${e?`<div data-ev="${k}"></div>`:""}</td></tr></table>`;}).join("");
  }
  /* ── Excel：最後加一張「照片證據」工作表（原本的工作表不動，還是可以匯入系統）── */
  async function photoXlsx(wb,ds,ev){
    const any=ev.some(has);if(!any)return new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    const Z=await zipLib(),PER=4,BW=345,rows=[["缺失","CODE","缺失詳情","類別","照片 1","照片 2","照片 3","照片 4"]],ht=[24],pics=[];
    ds.forEach((d,k)=>{const r=ev[k];if(!has(r))return;let first=true;const head=()=>{const a=["#"+(k+1),d.code||"",first?String(d.detail||"").slice(0,900):"（同上）"];first=false;return a;};
      r.g.forEach(g=>{for(let i=0;i<g.items.length;i+=PER){const L=g.items.slice(i,i+PER),y=rows.length;let mh=60;rows.push([...head(),LAB.bi[g.k].replace(" ","\n")+(i?"（續）":""),"","","",""]);
        L.forEach((p,j)=>{const q=Math.min(BW/p.w,(p.pdf?480:260)/p.h,1),w=Math.round(p.w*q),h=Math.round(p.h*q);mh=Math.max(mh,h);pics.push({p,x:4+j,y,w,h});});ht.push(Math.min(405,(mh+12)*.75));}});
      [...r.cut.map(c=>`${c.name} 共 ${c.total} 頁，只放前 ${MAXP} 頁`),...r.fail.map(f=>"讀取失敗，沒有放進來："+f)].forEach(t=>{rows.push([...head(),"注意",t,"","",""]);ht.push(32);});});
    const ws=XLSX.utils.aoa_to_sheet(rows),l={style:"thin",color:{rgb:"B9C6D2"}},border={top:l,bottom:l,left:l,right:l};
    rows.forEach((r,y)=>r.forEach((v,c)=>{const a=XLSX.utils.encode_cell({r:y,c});if(!ws[a])ws[a]={t:"s",v:""};ws[a].s={font:{name:"Microsoft JhengHei",sz:10,bold:!y||c===3,color:{rgb:y?"15262F":"FFFFFF"}},alignment:{vertical:y?"top":"center",horizontal:!y||c<2||c===3?"center":"left",wrapText:true},border,fill:y?undefined:{fgColor:{rgb:"1E3A5F"}}};}));
    ws["!cols"]=[{wch:7},{wch:11},{wch:40},{wch:18},...Array(PER).fill({wpx:BW+10})];ws["!rows"]=ht.map(h=>({hpt:h}));XLSX.utils.book_append_sheet(wb,ws,"照片證據");
    const z=await Z.loadAsync(XLSX.write(wb,{bookType:"xlsx",type:"array"})),n=wb.SheetNames.length,sp=`xl/worksheets/sheet${n}.xml`,HD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',RT="http://schemas.openxmlformats.org/officeDocument/2006/relationships",PR="http://schemas.openxmlformats.org/package/2006/relationships",E=9525;
    let s=await z.file(sp).async("string");if(!/<worksheet[^>]*xmlns:r=/.test(s))s=s.replace("<worksheet ",`<worksheet xmlns:r="${RT}" `);
    z.file(sp,s.replace("</worksheet>",'<drawing r:id="rIdPh1"/></worksheet>'));
    z.file(`xl/worksheets/_rels/sheet${n}.xml.rels`,HD+`<Relationships xmlns="${PR}"><Relationship Id="rIdPh1" Type="${RT}/drawing" Target="../drawings/drawingPh.xml"/></Relationships>`);
    z.file("xl/drawings/_rels/drawingPh.xml.rels",HD+`<Relationships xmlns="${PR}">${pics.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${RT}/image" Target="../media/ph${i+1}.jpg"/>`).join("")}</Relationships>`);
    z.file("xl/drawings/drawingPh.xml",HD+`<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${RT}">${pics.map((c,i)=>`<xdr:oneCellAnchor><xdr:from><xdr:col>${c.x}</xdr:col><xdr:colOff>${5*E}</xdr:colOff><xdr:row>${c.y}</xdr:row><xdr:rowOff>${5*E}</xdr:rowOff></xdr:from><xdr:ext cx="${c.w*E}" cy="${c.h*E}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i+2}" name="${X(c.p.name)}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${i+1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${c.w*E}" cy="${c.h*E}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`).join("")}</xdr:wsDr>`);
    pics.forEach((c,i)=>z.file(`xl/media/ph${i+1}.jpg`,c.p.u8));
    let ct=await z.file("[Content_Types].xml").async("string");if(!/Extension="jpg"/i.test(ct))ct=ct.replace(/(<Types[^>]*>)/,'$1<Default Extension="jpg" ContentType="image/jpeg"/>');
    z.file("[Content_Types].xml",ct.replace("</Types>",'<Override PartName="/xl/drawings/drawingPh.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>'));
    return z.generateAsync({type:"blob",compression:"DEFLATE",mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  }
  return {evidence,docx,carBody,photoXlsx,count,has,readPhotos,unref};
})();
