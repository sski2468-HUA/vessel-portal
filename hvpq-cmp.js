/* ════════ HVPQ 逐章比對＋修改標註（2026-12-03）════════
   主系統 hvpq.html（上傳GitHub）與船上平台 hvpq-ship.html（上傳GitHub_船上）共用 —— 兩個 repo 的 hvpq-cmp.js 要一模一樣。
   ・左邊照 HVPQ 文件的章節目錄，點章節看該章全部題目，同型船一欄一欄並排；白＝一樣、橘＝跟多數不同、紅＝沒填（別艘有填）
   ・點格子可以「標註要改成什麼」，格子會同時顯示舊內容（刪除線）和新內容；右上「✏️ 修改清單」彙總
   ・標註存 app_db hvpq_chg_<船>：{題號:{to 改成, from 原本, why 原因, src "ship"船上|"co"公司建議, by, at}}
     船上只能標註本船；公司可標註任何一艘（船上看到「公司建議」，按儲存＝採用）
   ・之後重新上傳 HVPQ，新答案＝「改成」就自動顯示「✓ 已改好」
   ・2026-12-04 顯示方式「逐章／全部章節」；「📌 本輪獨有」註記存 app_db hvpq_own_<船>：{題號:{val 註記當時的值, why, src, by, at}}
     值沒變＝不算不一樣（淺藍）；更新後的數值變了＝照常比對，格子附上次註記提醒。題目旁「i」＝填寫說明（hvpq-guide.js）
   主程式呼叫 Cmp.mount(el, 選項)：groups, gid, docs, me, chg, own, src, top, skip, canMark(s), cited(k), note(k), by(), whoHtml(), save(s,k,rec|null), saveOwn(s,k,rec|null), onTable(k,s,el), side(t,h), sumExtra() */
(function(){
const SECN={"chn":{"1":"General Information","2":"Certificates","3":"Crew","4":"Navigation and communications","5":"Safety","6":"Pollution Prevention","7":"Structural Condition","8":"Ballast and Bunker Handling","9":"Cargo Specific","10":"Mooring","11":"Propulsion","12":"Ship to Ship Transfer","13":"Combination Carriers"},"sen":{"1.1":"General Information","1.2":"Environmental Information","1.3":"Ownership and Operation","1.4":"Builder","1.5":"Classification","1.6":"Dimensions","1.7":"Tonnages","1.8":"Loadline Information","1.9":"Recent Operational History","2.1":"Certificates","2.2":"Publications","3.1":"Crew Management","3.2":"Crew Continuity","3.3":"Training","4.1":"Navigation","4.2":"Communications","5.1":"Safety Management","5.2":"Helicopters","5.3":"Firefighting and Lifesaving equipment","6.1":"Pollution Prevention","6.2":"OPA 90 Requirements","7.1":"Structural Condition","8.1":"Ballast Tanks","8.2":"Ballast Handling","8.3":"Segregated Ballast Tanks (SBT)","8.4":"Bunker Handling","9.1":"Cargo Handling (Oil)","9.2":"Double Hull Vessels","9.3":"Cargo Tank Capacities","9.4":"Slop Tank Capacities","9.5":"Cargo Handling","9.6":"Cargo Handling Systems","9.7":"Cargo Room Control","9.8":"Gauging and Sampling","9.9":"Vapour Emission Control","9.10":"Venting","9.11":"Cargo Manifolds","9.12":"Connection to Shore for ESD and Communications Systems","9.13":"Manifold Arrangement","9.14":"Gas Monitoring","9.15":"Cargo Heating","9.16":"Inert Gas and Crude Oil Washing","9.17":"Cargo Pumps","9.30":"Chemical Tankers","9.31":"Inert Gas Systems","9.32":"Tank Conditioning","9.33":"Safety","9.34":"Cargo and Other Manifolds","9.35":"Tank Cleaning Systems","9.50":"LPG Tanker Information","9.51":"Transport and Carriage Conditions","9.52":"Cargo Tanks","9.53":"Cargo Tank Capacities","9.54":"Loading Rates","9.55":"Discharging General","9.56":"Discharging Performance","9.57":"Unpumpables","9.58":"Vapourising Unpumpables","9.59":"Reliquefaction Plant","9.60":"Cooling Capacity","9.61":"Cargo Temperature Lowering Capability","9.62":"Deck Tank Capacities","9.63":"Pre-loading Cool Down","9.64":"Vapouriser","9.65":"Blower","9.66":"Cargo Re-Heater","9.67":"Hydrate Control","9.68":"Cargo Measurement","9.69":"Cargo Sampling","9.70":"Connection to Shore for ESD and Communications Systems","9.71":"Inert Gas","9.72":"Cargo Tank Inerting","9.73":"Gas freeing to fresh air","9.74":"Changing Cargo Grades","9.75":"Cargo Manifold","9.76":"Manifold Arrangements on top of compressor","9.77":"Cargo Manifold Reducers","9.90":"General","9.91":"Transport and Carriage Conditions","9.92":"Cargo tanks","9.93":"Cargo tank capacities","9.94":"Cargo sampling","9.95":"Cargo tank protection","9.96":"Inner hull protection","9.97":"Insulation spaces humidity detection","9.98":"Interbarrier spaces","9.99":"Loading operations","9.100":"Discharging operations","9.101":"Unpumpables","9.102":"Vapourizing unpumpables","9.103":"Pre refit cargo operations","9.104":"Post refit cargo operations","9.105":"Cargo machinery","9.106":"Inert gas","9.107":"Nitrogen generating plant","9.108":"Liquid nitrogen storage","9.109":"Reliquifaction plant - General","9.110":"Reliquifaction plant - Machinery","9.111":"Reliquifaction plant - Gas Combustion Unit","9.112":"Manifold - General","9.113":"Manifold - Connections","9.114":"Cargo strainers","9.115":"Bonding cable and connector","9.116":"Reducers","9.117":"Cargo measurement","9.118":"ESD System and Communication","9.119":"Ship to ship transfer","9.120":"Safety protection","10.1":"Mooring","10.2":"Mooring bollards/bitts and fairleads","10.3":"Anchors and Windlass","10.4":"Emergency Towing Arrangements","10.5":"Escort Tug","10.6":"Single Point Mooring (SPM) Equipment","10.7":"Bow mooring arrangement diagram","10.8":"Manifold arrangement","10.9":"Lifting equipment","10.10":"Other equipment","11.1":"Main Propulsion","11.2":"Thrusters","11.3":"Generators","11.4":"Main engine air start compressors","11.5":"Bunkers","11.6":"LNG Bunkers","11.7":"Steering gear","11.8":"Anti-pollution","11.9":"Exhaust Gas Cleaning System","11.10":"Ship Energy Saving Equipment","11.11":"NOx Emission Compliance","12.1":"Ship to Ship Transfer","12.2":"Derricks / Hose handling cranes","12.3":"Transfer hoses","12.4":"Fenders","13.1":"Combination Carriers"}};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const NZ=v=>String(v==null?"":v).toLowerCase().replace(/[^a-z0-9.]/g,"");
const bq=k=>String(k).split("~")[0];
const isTbl=v=>/ 列$/.test(String(v||""));
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
/* PDF 日期「15 July 2010」／2010-07-15／2010/7/15 → 2010-07-15 */
function toISO(s){s=String(s||"").trim();let m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
  m=s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);if(m){const i=MON.findIndex(x=>x.toLowerCase().startsWith(m[2].toLowerCase().slice(0,3)));if(i>=0)return `${m[3]}-${String(i+1).padStart(2,"0")}-${m[1].padStart(2,"0")}`;}return "";}
function fromISO(s){const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?`${m[3]} ${MON[+m[2]-1]} ${m[1]}`:String(s||"");}
function numOf(s){const m=String(s==null?"":s).replace(/,/g,"").match(/^\s*(-?\d+(?:\.\d+)?)/);return m?Number(m[1]):null;}
/* 新答案是不是跟標註的一樣（日期、數字照值比，不管寫法） */
function same(a,b){a=String(a==null?"":a);b=String(b==null?"":b);if(NZ(a)===NZ(b))return true;const da=toISO(a),db=toISO(b);if(da&&db)return da===db;const na=numOf(a),nb=numOf(b);if(na!=null&&nb!=null&&/^[\s\d.,-]+[A-Za-z%°\s]*$/.test(a)&&/^[\s\d.,-]+[A-Za-z%°\s]*$/.test(b))return na===nb;return false;}
const STY=`
.cmp-bar{display:flex;gap:8px 10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
.cmp-bar h2{margin:0;font-size:15.5px;color:var(--navy)}
.cmp-bar .sp{flex:1}
.cmp-seg{display:inline-flex;border:1px solid #c9d5e0;border-radius:8px;overflow:hidden;flex-wrap:wrap}
.cmp-seg button{border:0;border-right:1px solid #c9d5e0;background:#fff;padding:5px 11px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:var(--ink)}
.cmp-seg button:last-child{border-right:0}.cmp-seg button.on{background:var(--navy);color:#fff}
.cmp-shp{display:flex;gap:5px 6px;align-items:center;flex-wrap:wrap;margin:-2px 0 8px;font-size:12.5px}.cmp-shp>b{color:var(--navy);margin-right:2px}
.cmp-shp button{border:1px solid #c9d5e0;background:#fff;border-radius:16px;padding:3px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;color:var(--ink3,#8494a5)}
.cmp-shp button.on{background:#e8f0f8;border-color:#7aa3c8;color:var(--navy)}.cmp-shp button:disabled{cursor:default;background:#ffe9d2;border-color:var(--or,#d97a2b);color:#8a4b12}
.cmp-shp .hint{font-size:12px;color:var(--ink2)}
/* 2026-12-09 主系統：比較的船拉到外面（o.shipsOut）；船上平台：比較方式也拉出來（o.modeOut） */.cmp-outw{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin:2px 0 8px}
.cmp-outw>*{padding:6px 10px;background:#f6f9fc;border:1px solid var(--line,#dfe6eb);border-radius:10px}
.cmp-shp.cmp-shp-out{margin:0!important;flex:1 1 360px}
.cmp-rd{margin-top:5px;font-size:12px;line-height:1.45;background:#fff;border:1px dashed #d8c48a;border-radius:6px;padding:4px 6px}.cmp-rd-h{color:var(--ink2,#5b6a75);margin-bottom:2px}.cmp-rd-t{font-weight:700;color:var(--navy);margin-top:3px}.cmp-rd .rm{color:#c0392b;text-decoration:line-through}.cmp-rd .ad{color:#2e7d4f;font-weight:600}.cmp-rd-na{font-size:11.5px;color:var(--ink2,#8494a5);margin-top:3px}.cmp-vl-rd td{border-bottom:1px solid var(--line,#dfe6eb);padding-top:0!important}
.cmp-verls{display:inline-flex;align-items:center;gap:4px;margin:2px 6px 2px 4px;padding:5px 14px;border-radius:999px;background:#d97a2b;color:#fff!important;border:1px solid #d97a2b;cursor:pointer;text-decoration:none!important;font-weight:800;font-size:14px;box-shadow:0 2px 6px rgba(217,122,43,.35);white-space:nowrap;vertical-align:middle}
.cmp-verls:hover{background:#c0661c;border-color:#c0661c}.cmp-verls:focus-visible{outline:3px solid #1a4c75;outline-offset:2px}
.cmp-vlh{margin:12px 0 6px;font-size:14px;color:var(--navy)}.cmp-vlh:first-child{margin-top:0}
.cmp-vlt{width:100%;border-collapse:collapse;font-size:13px}.cmp-vlt th{background:#eef3f8;color:var(--navy);text-align:left;padding:6px 8px;white-space:nowrap}.cmp-vlt td{border-bottom:1px solid var(--line,#dfe6eb);padding:6px 8px;vertical-align:top}.cmp-vlt td.qn{font-family:monospace;white-space:nowrap;color:var(--navy);font-weight:700}
.cmp-mode-out{display:flex;align-items:center;gap:8px;font-size:12.5px;flex:0 0 auto}.cmp-mode-out>b{color:var(--navy)}
.cmp-outw>.cmp-mode-out{background:#fff6ee;border:2px solid #d97a2b;box-shadow:0 1px 4px rgba(217,122,43,.18)}.cmp-mode-out>b{font-size:14px;color:#a85a14}.cmp-mode-out .cmp-seg button{font-size:14px;font-weight:800;padding:6px 14px}.cmp-mode-out .cmp-seg button.on{background:#1a4c75;color:#fff}
.cmp-vself{font-weight:800;color:#1a4c75;font-size:13.5px;margin:0 8px}
@media(max-width:700px){.cmp-mode-out{flex:1 1 100%}.cmp-mode-out .cmp-seg{flex-wrap:wrap}}.cmp-shp a{color:#2f6690;cursor:pointer;text-decoration:underline}
@media(max-width:700px){.cmp-shp button{padding:5px 11px}}
.cmp-mkw{background:#fff8ef;border:1px solid #f0d2b0;border-radius:8px;padding:5px 9px;font-size:12.5px;color:#6b3d0f;line-height:1.6;margin-bottom:6px}
.cmp-popw{position:relative}.cmp-pop{display:none;position:absolute;right:0;top:calc(100% + 6px);z-index:30;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px rgba(26,76,117,.22);padding:10px 14px 12px;width:min(400px,92vw)}.cmp-pop.on{display:block}
.cmp-pop h4{margin:10px 0 5px;font-size:13px;color:var(--navy)}.cmp-pop h4:first-child{margin-top:0}.cmp-pop .cmp-shp{margin:0}.cmp-pop .cmp-lg{display:grid;gap:5px;margin:0}
.cmp-mknote{margin:0 0 8px;background:#ecf7ef;border:1px solid #9fd1b0;border-left:5px solid #2e7d4f;border-radius:10px;padding:7px 12px;font-size:13px;line-height:1.7;color:#1f4d33}.cmp-mknote b{color:#1f6b3d}
.cmp-t thead th small b.cmp-pdfd{display:block;font-size:13px;color:var(--ink);font-weight:700}.cmp-t thead th small.old b.cmp-pdfd,.cmp-olde{color:#b5610f!important}.cmp-olde{display:block;font-style:normal;font-size:10.5px;font-weight:800}
@media(max-width:700px){.cmp-pop{position:fixed;left:8px;right:8px;top:auto;bottom:8px;width:auto;max-height:75vh;overflow:auto}}
.cmp-q{font:inherit;font-size:13px;border:1px solid #c9d5e0;border-radius:7px;padding:5px 9px;width:180px}
.cmp-lg{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--ink2);margin-bottom:8px}
.cmp-lg i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:3px;border:1px solid}
.cmp-mk-btn{background:#e8f5ec!important;border-color:#9fd1b0!important;color:#1f6b3d!important}
.cmp-mk-btn b{background:#2e7d4f;color:#fff;border-radius:9px;padding:0 6px;margin-left:4px;font-size:11.5px}
.cmp-lay{display:grid;grid-template-columns:250px minmax(0,1fr);gap:10px;align-items:start}
/* 2026-12-15 與上一版比對改成清單（o.verView 自己畫）：藏章節目錄、篩選、搜尋、修改清單 */
.cmp-vv .cmp-toc,.cmp-vv .cmp-sel,.cmp-vv [data-x="m"],.cmp-vv .cmp-q,.cmp-vv .cmp-mknote,.cmp-vv [data-x="sum"]{display:none!important}.cmp-vv .cmp-lay{display:block}
.cmp-toc{background:#13314f;color:#cfe0f2;font-size:12.5px;border-radius:10px;position:sticky;overflow:auto;padding:4px 0 14px}
.cmp-toc .c,.cmp-toc .s{display:flex;justify-content:space-between;gap:6px;cursor:pointer;align-items:baseline}
.cmp-toc .c{color:#fff;font-weight:800;padding:7px 10px 3px;border-top:1px solid rgba(255,255,255,.08)}
.cmp-toc .s{padding:2px 10px 2px 20px}
.cmp-toc .c:hover,.cmp-toc .s:hover{background:rgba(255,255,255,.08)}.cmp-toc .on{background:rgba(255,255,255,.2);color:#fff}
.cmp-toc em{font-style:normal;display:flex;gap:3px;flex-shrink:0}
.cmp-toc em b{border-radius:8px;padding:0 6px;font-size:10.5px;background:#e08a3c;color:#fff}.cmp-toc em b.r{background:#e06666}.cmp-toc em b.g{background:#3c9a62}
.cmp-sel{display:none;width:100%;font:inherit;font-weight:700;border:1px solid #c9d5e0;border-radius:8px;padding:7px 9px;margin-bottom:8px;background:#fff}
.cmp-main{min-width:0}
.cmp-main h3{margin:0 0 2px;font-size:17px;color:var(--navy)}
.cmp-tw{overflow:auto;background:#fff;border:1px solid var(--line);border-radius:10px;margin-top:6px}
table.cmp-t{border-collapse:separate;border-spacing:0;width:100%;font-size:12.5px}
.cmp-t th,.cmp-t td{border-bottom:1px solid #edf1f4;padding:5px 8px;vertical-align:top;text-align:left}
.cmp-t thead th{background:#f5f8fb;color:var(--ink2);position:sticky;top:0;z-index:3;white-space:nowrap}
.cmp-t thead th small{display:block;font-weight:400;font-size:11px}
.cmp-t td.k{font-family:Consolas,monospace;color:var(--ink2);white-space:nowrap;width:62px}.cmp-t td.k.sub{padding-left:18px;color:var(--ink3)}
.cmp-t td.q,.cmp-t th.q{min-width:220px;max-width:320px;position:sticky;left:0;background:#fff;z-index:1;box-shadow:1px 0 0 var(--line)}
.cmp-t th.q{z-index:4;background:#f5f8fb}
.cmp-t td.v{min-width:120px;max-width:210px;word-break:break-word}
.cmp-t td.v.can{cursor:pointer}.cmp-t td.v.can:hover{outline:2px dashed #7aa3c8;outline-offset:-3px}
.cmp-t td.v.e{background:var(--r-bg);color:var(--bad);font-weight:700}
.cmp-t td.v.d{background:var(--o-bg);color:#9a5414;font-weight:700}
.cmp-t td.v.mk{background:#ecf7ef!important;color:var(--ink)!important;font-weight:400!important}
.cmp-t th.me,.cmp-t td.me{box-shadow:inset 2px 0 0 var(--or),inset -2px 0 0 var(--or)}.cmp-t thead th.me{background:#ffe9d2;color:#8a4b12}
.cmp-t tr.same td.v{color:var(--ink2)}
.cmp-t tr.hd td{background:#fafbfc;font-weight:700;color:var(--ink)}
.cmp-t tr.sec td{background:#eef3f8;color:var(--navy);font-weight:800;font-size:13px;padding:7px 8px}
.cmp-t tr.sec td span{position:sticky;left:8px}
.cmp-t tr.chh td{background:var(--navy,#1a4c75);color:#fff;font-weight:800;font-size:14px;padding:8px 10px}.cmp-t tr.chh td span{position:sticky;left:10px}.cmp-t tr.chh td small{font-weight:400;opacity:.85;margin-left:8px}
.cmp-t td.v.own{background:#eef4fb;color:var(--ink)}
.cmp-pend{display:block;margin-top:3px;font-size:11.5px;color:#8a4b12;background:#fff3e2;border-radius:5px;padding:1px 6px;width:fit-content;max-width:100%;font-weight:600}
.cmp-sendp{display:inline-block;margin-top:3px;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;background:#fdf1e6;color:#8a4b12;border:1px dashed #d97a2b;white-space:nowrap}
.cmp-pdfp{display:inline-block;border-radius:999px;padding:0 7px;font-size:10.5px;font-weight:800;background:#e5f3ea;color:#2e7d4f;margin-left:3px}
.cmp-vprev{display:block;margin-top:3px;font-size:11.5px;color:#7a8794}.cmp-vprev del{color:#b23b3b}
td.v.vc{background:#fff7d6}.cmp-vh{display:block;font-weight:600;color:#8a4b12;font-size:11px}
.cmp-own{margin-top:3px;font-size:11.5px;color:#2f6690;font-weight:700}.cmp-own span{font-weight:400;color:var(--ink2)}
.cmp-own.st{color:#b5610f;background:#fff6e8;border:1px dashed #e0a54f;border-radius:6px;padding:2px 5px;font-weight:700}
.cmp-t td.v.tb{min-width:300px;max-width:560px}
/* 2026-12-04 欄寬「符合畫面」：所有船平分畫面寬，不用左右拖拉（900px 以上才有；手機／平板直式維持左右滑） */@media(min-width:900px){.cmp-fit table.cmp-t{table-layout:fixed;width:100%}.cmp-fit .cmp-t thead th:first-child{width:58px}.cmp-fit .cmp-t th.q{width:22%;min-width:0;max-width:none}.cmp-fit .cmp-t td.q{min-width:0;max-width:none}.cmp-fit .cmp-t thead th{white-space:normal;word-break:break-word}.cmp-fit .cmp-t td.v,.cmp-fit .cmp-t td.v.tb{min-width:0;max-width:none;overflow-wrap:anywhere}.cmp-fit .cmp-mt{max-width:100%}}@media(max-width:899px){.cmp-wseg{display:none!important}}
.cmp-mt{max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:6px;background:#fff;margin-top:3px;cursor:auto;font-weight:400;color:var(--ink)}
.cmp-mt table{border-collapse:collapse;font-size:11px;width:max-content;min-width:100%}
.cmp-mt th{position:sticky;top:0;background:#f1f5f9;font-weight:700;color:var(--ink2);padding:3px 5px;border-bottom:1px solid var(--line);white-space:normal;min-width:44px;max-width:110px;text-align:left;vertical-align:bottom;line-height:1.25}
.cmp-mt td{padding:2px 5px;border-bottom:1px solid #eef2f6;white-space:nowrap;max-width:190px;overflow:hidden;text-overflow:ellipsis}
.cmp-mt tr:nth-child(even) td{background:#fafcfd}
.cmp-mt-h{display:flex;gap:6px;justify-content:space-between;font-size:11px;color:var(--ink3)}.cmp-mt-h a{color:#2f6690;cursor:pointer;text-decoration:underline dotted}
#cmpEd .ownbox{border:1px solid #c9dcef;background:#f4f8fc;border-radius:8px;padding:8px 10px}
#cmpEd .ownbox .t{font-weight:800;color:#2f6690;font-size:13px}
.cmp-t tr.flash td{animation:cmpfl 1.6s ease}
@keyframes cmpfl{0%,40%{background:#fff3b0}}
.cmp-t a.tl{color:inherit;text-decoration:underline dotted;cursor:pointer}
.cmp-cit{display:inline-block;font-size:10.5px;font-weight:700;border-radius:8px;padding:0 6px;margin-left:4px;background:#3d1f1f;color:#fff;white-space:nowrap}
.cmp-retn{font-size:11.5px;color:#44535f;margin-top:2px;white-space:pre-wrap;text-decoration:none}
.cmp-ret{display:inline-block;font-size:10.5px;font-weight:700;border-radius:8px;padding:0 6px;margin-left:4px;background:#eceff2;color:#44535f;border:1px solid #cfd6dc;white-space:nowrap}
tr.ret td{background:#f4f6f8!important;color:#9aa7b1!important}tr.ret td.q{text-decoration:line-through;text-decoration-color:#b5bfc8}tr.ret td.q .cmp-ret{text-decoration:none}
.cmp-old del{color:#a0474b;text-decoration-thickness:1.5px}
.cmp-new{color:#1f6b3d;font-weight:800;margin-top:2px}
.cmp-why{font-size:11.5px;color:var(--ink2);margin-top:2px}
.cmp-by{font-size:10.5px;color:var(--ink3);margin-top:2px}.cmp-by b.co{color:#2f6690}.cmp-by b.ok{color:var(--ok)}
.cmp-empty{padding:24px;text-align:center;color:var(--ink3)}
#cmpEd{position:fixed;z-index:60;right:16px;bottom:16px;width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;background:#fff;border:1px solid #c9d5e0;border-radius:12px;box-shadow:0 10px 30px rgba(20,40,60,.25);display:none}
#cmpEd.on{display:block}
#cmpEd .h{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;background:#f5f8fb;border-bottom:1px solid var(--line);border-radius:12px 12px 0 0}
#cmpEd .h b{color:var(--navy)}#cmpEd .h div{flex:1;font-size:13px}
#cmpEd .b{padding:10px 12px;display:flex;flex-direction:column;gap:6px;font-size:13px}
#cmpEd .lab{font-size:12px;color:var(--ink2);font-weight:700;margin-top:2px}
#cmpEd .cur{background:#f5f8fb;border-radius:6px;padding:5px 8px;word-break:break-word}
#cmpEd .chips{display:flex;flex-wrap:wrap;gap:5px}
#cmpEd .chips button{border:1px solid #c9d5e0;background:#fff;border-radius:7px;padding:3px 8px;font:inherit;font-size:12.5px;cursor:pointer;text-align:left;max-width:100%;word-break:break-word}
#cmpEd .chips button small{color:var(--ink3);margin-left:4px}
#cmpEd .chips button:hover{border-color:var(--navy)}
#cmpEd textarea,#cmpEd input,#cmpEd select{font:inherit;font-size:13px;border:1px solid #c9d5e0;border-radius:7px;padding:6px 8px;width:100%}
#cmpEd textarea{min-height:64px;resize:vertical}
#cmpEd .row{display:flex;gap:6px}#cmpEd .row select{width:110px}
#cmpEd .btns{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
#cmpEd .tipx{background:#eaf2fa;border-left:4px solid #2f6690;border-radius:6px;padding:5px 9px;font-size:12.5px}
#cmpEd .cmp-yn{display:inline-flex;border:1px solid #c9d5e0;border-radius:8px;overflow:hidden;align-self:flex-start}#cmpEd .cmp-yn button{border:0;background:#fff;padding:6px 22px;font:inherit;font-weight:800;cursor:pointer}#cmpEd .cmp-yn button+button{border-left:1px solid #c9d5e0}#cmpEd .cmp-yn button.on{background:var(--navy);color:#fff}
#cmpEd .cmp-ms{display:flex;flex-wrap:wrap;gap:4px 12px}#cmpEd .cmp-ms label{display:flex;gap:4px;align-items:center}#cmpEd .cmp-ms input{width:auto}
#cmpEd .unit{align-self:center;color:var(--ink2);white-space:nowrap}
#cmpEd details.cmp-lnk{border:1px solid var(--line);border-radius:8px;padding:5px 9px;font-size:12.5px;background:#fbfcfd}#cmpEd details.cmp-lnk summary{cursor:pointer;font-weight:700;color:var(--navy)}#cmpEd details.cmp-lnk>div{margin-top:4px;line-height:1.6}
#cmpEd .hit{border-top:1px dashed var(--line);padding:4px 0;line-height:1.55}
.cmp-citn{display:inline-block;min-width:18px;padding:0 5px;margin-left:3px;border-radius:9px;background:#7a2e2e;color:#fff;font-size:11px;line-height:16px;text-align:center}.cmp-hits .hit{border-top:1px dashed var(--line);padding:7px 0;line-height:1.6;font-size:13px}.cmp-hits .hit:first-child{border-top:0}.cmp-hits mark{background:#fff0b3}a.cmp-cit{cursor:pointer;text-decoration:none}a.cmp-cit:hover{background:#7a2e2e}#cmpEd .hit:first-of-type{border-top:0}#cmpEd .hit mark{background:#fff3b0}
.cmp-sum{width:100%;border-collapse:collapse;font-size:12.5px}.cmp-sum th,.cmp-sum td{border-bottom:1px solid var(--line);padding:5px 6px;text-align:left;vertical-align:top}
.cmp-sum th{background:#f5f8fb;white-space:nowrap}.cmp-sum tr.go{cursor:pointer}.cmp-sum tr.go:hover td{background:#f7fafc}
.cmp-sum td.o{color:#a0474b}.cmp-sum td.n{color:#1f6b3d;font-weight:700}
@media(max-width:860px){.cmp-lay{grid-template-columns:1fr}.cmp-toc{display:none}.cmp-sel{display:block}
  .cmp-t td.q,.cmp-t th.q{min-width:150px;max-width:190px}.cmp-t td.v{min-width:110px}.cmp-q{width:130px}
  #cmpEd{left:0;right:0;bottom:0;width:100%;max-height:85vh;border-radius:14px 14px 0 0}}
`;
function css(){if(document.getElementById("cmp-css"))return;const s=document.createElement("style");s.id="cmp-css";s.textContent=STY;document.head.appendChild(s);}
function kcmp(a,b){const x=bq(a).split(".").map(Number),y=bq(b).split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}return String(a).localeCompare(String(b));}
function copyText(t){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t);const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");}catch(e){}a.remove();return Promise.resolve();}
const toast=(m,e)=>{if(typeof window.toast==="function")window.toast(m,e);else alert(m);};

const Cmp={o:null,gid:"",cur:"",mode:"all",rows:[],chs:[],lay:(()=>{try{return localStorage.getItem("hvpq_cmp_lay")||"all";}catch(e){return "all";}})() /* 2026-12-09 使用者：預設全部章節；選過逐章就記在這台電腦 */,fit:(()=>{try{return localStorage.getItem("hvpq_cmp_fit")!=="0";}catch(e){return true;}})(),
  /* 2026-12-04 本輪獨有註記：o.own={船:{題號:{val 註記當時的值, why, src, by, at}}}；值沒變＝不算不一樣，值變了＝照常比對並顯示上次註記 */
  own(s,k){return (((this.o.own||{})[s]||{})[k])||null;},
  ownOk(s,k,v){const n=this.own(s,k);return !!(n&&same(n.val||"",v||""));},
  mount(el,o){css();this.el=el;this.o=o;
    if(!o.groups.some(g=>g.id===this.gid))this.gid=o.gid&&o.groups.some(g=>g.id===o.gid)?o.gid:((o.groups[0]||{}).id||"");
    el.innerHTML=`<div class="cmp-bar"><span class="cmp-seg" data-x="g"></span><span class="cmp-seg" data-x="m"></span>
        <input class="cmp-q" id="cmpQ" placeholder="🔍 搜尋題號／題目" value="${esc(this.q||"")}"><span class="sp"></span>
        <span class="cmp-popw"><button class="btn" type="button" data-pop="set">⚙ 顯示設定</button><div class="cmp-pop" data-p="set">
          ${o.modeOut?"":`<h4>比較方式</h4><span class="cmp-seg" data-x="v"></span>`}
          <h4>章節</h4><span class="cmp-seg" data-x="l"></span>
          <h4>欄寬</h4><span class="cmp-seg cmp-wseg" data-x="w"></span>
          ${o.shipsOut?"":`<h4>比較的船</h4><div class="cmp-shp" data-x="s"></div>`}</div></span>
        <span class="cmp-popw"><button class="btn" type="button" data-pop="lg">❓ 顏色說明</button><div class="cmp-pop" data-p="lg"><h4>格子顏色</h4>
          <div class="cmp-lg"><span><i style="background:#fff;border-color:var(--line)"></i>大家一樣</span><span><i style="background:var(--o-bg);border-color:var(--o-bd)"></i>跟多數船不同（請確認）</span><span><i style="background:var(--r-bg);border-color:var(--r-bd)"></i>沒填（別艘有填）</span><span><i style="background:#ecf7ef;border-color:#9fd1b0"></i>已標註要修改（<del>舊</del>→新）</span><span><i style="background:#eef4fb;border-color:#9db8d0"></i>📌 本輪獨有（已註記，不算不一樣）</span>${o.me?`<span><i style="background:#ffe9d2;border-color:var(--or)"></i>${esc((o.meLabel||"（本船）").replace(/[（）]/g,""))}</span>`:""}<span><i style="background:#fff3e2;border-color:#e0a54f"></i>橘色小字「送出中 → 新值」＝船上已送出、還沒在 OCIMF PDF 生效</span><span><b class="cmp-cit" style="margin:0 2px 0 0">被開過 N ▸</b>以前被 SIRE／CDI／內稽開過，點了看內容</span></div>${o.hint?`<h4>小技巧</h4><div class="hint">${o.hint}</div>`:""}</div></span>
        <button class="btn cmp-mk-btn" data-x="sum">✏️ 修改清單<b>0</b></button></div>
      ${o.modeOut||o.shipsOut?`<div class="cmp-outw">${o.modeOut?`<div class="cmp-mode-out"><b>比較方式</b><span class="cmp-seg" data-x="v"></span></div>`:""}${o.shipsOut?`<div class="cmp-shp cmp-shp-out" data-x="s"></div>`:""}</div>`:""}
      ${o.markNote?`<div class="cmp-mknote">${o.markNote}</div>`:""}
      <select class="cmp-sel" id="cmpSel"></select>
      <div class="cmp-lay"><div class="cmp-toc" id="cmpToc"></div><div class="cmp-main" id="cmpMain"></div></div>`;
    el.querySelector("#cmpQ").oninput=e=>{this.q=e.target.value.trim();this.paintMain();};
    el.querySelector("#cmpSel").onchange=e=>this.show(e.target.value);
    el.querySelector('[data-x="sum"]').onclick=()=>this.summary();
    el.querySelectorAll("[data-pop]").forEach(b=>b.onclick=e=>{e.stopPropagation();const p=el.querySelector(`.cmp-pop[data-p="${b.dataset.pop}"]`),on=!p.classList.contains("on");el.querySelectorAll(".cmp-pop").forEach(x=>x.classList.remove("on"));p.classList.toggle("on",on);});
    el.querySelectorAll(".cmp-pop").forEach(p=>p.onclick=e=>e.stopPropagation());
    if(!Cmp._docClose){Cmp._docClose=1;document.addEventListener("click",()=>{if(Cmp.el)Cmp.el.querySelectorAll(".cmp-pop.on").forEach(x=>x.classList.remove("on"));});}
    el.querySelector("#cmpToc").onclick=e=>{const t=e.target.closest("[data-id]");if(t)this.show(t.dataset.id);};
    el.querySelector("#cmpMain").onclick=e=>{if(e.target.closest("a.tl,.cmp-mt"))return;const td=e.target.closest("td.v.can");if(td)this.edit(+td.dataset.r,+td.dataset.j);};
    const top=o.top||50;const toc=el.querySelector("#cmpToc");toc.style.top=top+"px";toc.style.maxHeight=`calc(100vh - ${top+16}px)`;
    this.build();this.paint();},
  G(){return this.o.groups.find(g=>g.id===this.gid);},
  /* 2026-12-04 自訂比較的船：off={船組id:[不比的船]}（存在本機瀏覽器）；船上平台（o.lockMe）本船一定要比；主系統的受檢準備船可以取消；至少留 2 艘 */
  off:(()=>{try{return JSON.parse(localStorage.getItem("hvpq_cmp_off"))||{};}catch(e){return {};}})(),
  allShips(){const g=this.G();if(!g)return [];let L=g.ships.filter(s=>this.o.docs[s]);if(this.o.me&&L.includes(this.o.me))L=[this.o.me].concat(L.filter(s=>s!==this.o.me));return L;},
  /* 2026-12-09 船上平台（o.verSelf）：與上一版本比對只看本船，上一版 vs 這一版 */
  verSelf(){return !!(this.o.verSelf&&this.o.me&&this.allShips().includes(this.o.me));},
  ships(){if(this.mode==="ver"&&this.verSelf())return [this.o.me];const A=this.allShips(),off=this.off[this.gid]||[];const L=A.filter(s=>(this.o.lockMe&&s===this.o.me)||!off.includes(s));return L.length>=2||A.length<2?L:A;},
  pickShip(s){const A=this.allShips(),off=(this.off[this.gid]||[]).filter(x=>A.includes(x));const i=off.indexOf(s);
    if(i>=0)off.splice(i,1);else{if(A.length-off.length<=2){toast("⚠ 至少要比 2 艘船",true);return;}off.push(s);}
    if(off.length)this.off[this.gid]=off;else delete this.off[this.gid];try{localStorage.setItem("hvpq_cmp_off",JSON.stringify(this.off));}catch(e){}this.build();this.paint();},
  paintShips(){const A=this.allShips(),V=this.ships(),box=this.el.querySelector('[data-x="s"]');if(!box)return;
    if(this.mode==="ver"&&this.verSelf()){box.style.display="";box.innerHTML=`<b>比對</b><span class="cmp-vself">${esc(this.o.me)}（本船）上一版 PDF → 這一版 PDF</span><span class="hint">${this.o.verView?"只列出這一版有改的欄位":"只列出有改的題目：黃底＝這一版，下面紅字刪除線＝上一版"}</span>`;return;}
    if(this.mode==="ver"&&this.o.verView){box.style.display="none";return;} /* 清單版用船名分頁，不用勾比較的船 */
    if(A.length<3){box.style.display="none";return;}box.style.display="";
    box.innerHTML=`<b>比較的船</b>${A.map(s=>{const on=V.includes(s),me=s===this.o.me,lk=me&&this.o.lockMe;return `<button type="button" class="${on?"on":""}" data-s="${esc(s)}" ${lk?"disabled title=\"本船一定要比\"":""}>${on?"☑":"☐"} ${esc(s)}${me?"（本船）":""}</button>`;}).join("")}<span class="hint">${V.length}/${A.length} 艘${V.length<A.length?`　<a data-all>全部都比</a>`:""}　（只影響畫面，存在這台電腦）</span>`;
    box.querySelectorAll("button[data-s]").forEach(b=>b.onclick=()=>this.pickShip(b.dataset.s));
    const a=box.querySelector("[data-all]");if(a)a.onclick=()=>{delete this.off[this.gid];try{localStorage.setItem("hvpq_cmp_off",JSON.stringify(this.off));}catch(e){}this.build();this.paint();};},
  val(s,k){const d=this.o.docs[s];const b=d&&d.map[k];if(!b)return "";return b.n>0?b.n+" 列":(b.a||"");},
  mk(s,k){return ((this.o.chg[s]||{})[k])||null;},
  build(){const ships=this.ships(),o=this.o;const seen=new Set(),keys=[];ships.forEach(s=>o.docs[s].order.forEach(k=>{if(!seen.has(k)){seen.add(k);keys.push(k);}}));
    keys.sort(kcmp);
    this.rows=keys.map(k=>{const q=(ships.map(s=>o.docs[s].map[k]).find(Boolean)||{}).q||"";const vals=ships.map(s=>this.val(s,k));const filled=vals.filter(Boolean);
      const cnt={};filled.forEach(v=>cnt[NZ(v)]=(cnt[NZ(v)]||0)+1);const E=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);const top=E[0]?E[0][0]:"",tc=E[0]?E[0][1]:0;
      const rt=o.ret?o.ret(k):null; /* 2026-12-10 OCIMF 已停用：不比較 */
      const skip=!!rt||(o.skip&&o.skip.test(q))||/^if\b/i.test(q);
      const cats=skip?vals.map(()=>""):vals.map((v,j)=>{const c=!v?(filled.length&&ships.length>1?"e":""):(tc>=2&&NZ(v)!==top?"d":"");return c&&this.ownOk(ships[j],k,v)?"own":c;});const b=bq(k).split(".");
      return {k,q,vals,cats,ch:b[0],se:b[0]+"."+(b[1]||"0"),sub:b.length>3,diff:cats.some(c=>c&&c!=="own"),hd:!filled.length,ret:!!rt,retNote:(rt&&rt.note)||""};});
    this.chs=[...new Set(this.rows.map(r=>r.ch))].sort((a,b)=>a-b);
    if(!this.cur||!this.chs.includes(this.cur.split(".")[0]))this.cur=this.chs[0]||"1";},
  hasMk(r){return this.ships().some(s=>this.mk(s,r.k));},
  hasOwn(r){return this.ships().some(s=>this.own(s,r.k));},
  /* 2026-12-04 表格題直接把該輪的表格內容攤在格子裡（o.rows(s,k)：陣列＝第一列是表頭；null＝雲端沒存內容；undefined＝還在讀） */
  _rl:{},
  mt(r,s,v){const o=this.o,big=o.onTable?`<a class="tl" data-k="${esc(r.k)}" data-s="${s}" title="右邊並排比對各船少列／多列">⤢ 放大比對</a>`:"";
    const L=o.rows?o.rows(s,r.k):null;
    if(L===undefined)return `<div class="cmp-mt-h"><span>${esc(v)}（表格讀取中…）</span>${big}</div>`;
    if(!L||!L.length)return o.onTable?`<a class="tl" data-k="${esc(r.k)}" data-s="${s}">${esc(v)} ▸</a>`:esc(v);
    /* PDF 斷字修補（只影響顯示）：「Locatio n」「Novem ber」→ 接回去；常見短字不接 */
    const STOP=/^(and|or|of|the|in|on|to|at|by|per|for|is|an|a|as|if|no|not|are|was|set|end|use|new|old|top|aft|fwd|all|one|two|ten|day|dry|wet|max|min|via|see|etc|kw|kn|mm|m|t)$/;
    const fx=t=>String(t||"").replace(/\b([A-Za-z]{3,}) ([a-z]{1,3})\b/g,(a,x,y)=>STOP.test(y)?a:x+y);
    const H=String(L[0]).split(" | ").map(fx),B=L.slice(1).map(x=>String(x).split(" | ").map(fx).join(" | "));
    return `<div class="cmp-mt-h"><span>${B.length} 列</span>${big}</div><div class="cmp-mt"><table><thead><tr>${H.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${B.map(x=>{const c=String(x).split(" | ");return `<tr>${H.map((_,i)=>`<td title="${esc(c[i]||"")}">${esc(c[i]||"")}</td>`).join("")}</tr>`;}).join("")||`<tr><td colspan="${H.length}">（沒有資料列）</td></tr>`}</tbody></table></div>`;},
  loadRows(){const o=this.o;if(!o.loadRows)return;const need=this.ships().filter(s=>!this._rl[s]);if(!need.length)return;need.forEach(s=>this._rl[s]=1);
    Promise.resolve(o.loadRows(need)).then(()=>this.keep(()=>this.paintMain())).catch(e=>console.warn("rows",e));},
  /* 存檔後重畫，表格捲動位置不跳回最上面 */
  keep(fn){const tw=this.el.querySelector(".cmp-tw"),st=tw?tw.scrollTop:0,sl=tw?tw.scrollLeft:0;fn();const t2=this.el.querySelector(".cmp-tw");if(t2){t2.scrollTop=st;t2.scrollLeft=sl;}},
  nMarks(){return this.allShips().reduce((n,s)=>n+Object.keys(this.o.chg[s]||{}).length,0);},
  paint(){const el=this.el,o=this.o;this._pd={};if(o.onMode)try{o.onMode(this.mode);}catch(e){}
    el.querySelector('[data-x="g"]').innerHTML=o.groups.length>1?o.groups.map(g=>`<button class="${g.id===this.gid?"on":""}" data-g="${g.id}">${esc(g.label)}</button>`).join(""):"";
    el.querySelector('[data-x="g"]').style.display=o.groups.length>1?"":"none";
    el.querySelectorAll('[data-x="g"] button').forEach(b=>b.onclick=()=>{this.gid=b.dataset.g;this.build();this.paint();});
    /* 2026-12-08 多一個「只看被開過」：船隊以前被檢查官開過缺失的 HVPQ 題目 */
    const nCit=o.cited?this.rows.filter(r=>!r.sub&&o.cited(r.k)>0).length:0;
    /* 2026-12-08 多一個「與上一版比較」：同一艘船這次 PDF 跟上一份 PDF 改了哪些 */
    const nVer=this.rows.filter(r=>this.verChg(r)).length;
    const nPend=o.pend?this.rows.filter(r=>this.pendRow(r)).length:0;
    el.querySelector('[data-x="m"]').innerHTML=[["all","全部題目"],["diff","只看不一樣"]].concat(o.cited?[["cit",`只看被開過${nCit?` <b class="cmp-citn">${nCit}</b>`:""}`]]:[]).concat([["mk","只看已標註"]]).concat(o.pend?[["pend",`送出中${nPend?` <b class="cmp-citn" style="background:#d97a2b">${nPend}</b>`:""}`]]:[]).map(([m,l])=>`<button class="${m===this.mode?"on":""}" data-m="${m}" ${m==="cit"?'title="只列出船隊以前被檢查官開過缺失的題目"':m==="pend"?'title="船上已送出、還沒在 OCIMF PDF 生效的題目"':""}>${l}</button>`).join("");
    /* 2026-12-09 比較方式（收進 ⚙ 顯示設定）：同型船比對／與本船上一版比對 */
    el.querySelector('[data-x="v"]').innerHTML=[["sis",o.modeOut?"1 同型船比對":"同型船比對"],["ver",`${o.modeOut?"2 與上一版本比對":"與本船上一版比對"}${nVer?` <b class="cmp-citn">${nVer}</b>`:""}`]].map(([m,l])=>`<button class="${(m==="ver")===(this.mode==="ver")?"on":""}" data-v="${m}" title="${m==="ver"?"每艘船這次的 OCIMF PDF 跟上一份 PDF 比，只列出有改的題目（黃底＝改過，下面小字＝上一版）":"各船並排比較"}">${l}</button>`).join("");
    el.querySelectorAll('[data-x="v"] button').forEach(b=>b.onclick=()=>{this.mode=b.dataset.v==="ver"?"ver":"all";this.paint();});
    el.querySelectorAll('[data-x="m"] button').forEach(b=>b.onclick=()=>{this.mode=b.dataset.m;this.paint();});
    /* 2026-12-04 顯示方式：逐章（點左邊章節）／全部章節一次列出 */
    el.querySelector('[data-x="l"]').innerHTML=[["ch","逐章"],["all","全部章節"]].map(([m,l])=>`<button class="${m===this.lay?"on":""}" data-l="${m}" title="${m==="all"?"所有章節一次列出（配合「只看不一樣」可一次看完所有不同處）":"一次看一章，點左邊章節切換"}">${l}</button>`).join("");
    el.querySelectorAll('[data-x="l"] button').forEach(b=>b.onclick=()=>{this.lay=b.dataset.l;try{localStorage.setItem("hvpq_cmp_lay",this.lay);}catch(e){}this.paint();const tw=this.el.querySelector(".cmp-tw");if(tw)tw.scrollTop=0;});
    /* 2026-12-04 欄寬：符合畫面（所有船一起排進畫面寬，不用左右拉；長字自動換行）／依內容（原本，欄位依內容撐開可左右拉） */
    el.querySelector('[data-x="w"]').innerHTML=[[1,"↔ 符合畫面"],[0,"依內容寬"]].map(([v,l])=>`<button class="${(this.fit?1:0)===v?"on":""}" data-w="${v}" title="${v?"所有船的欄位平分畫面寬度，不用左右拖拉（長的內容自動換行）":"欄位依內容撐開，內容多時要左右拖拉"}">${l}</button>`).join("");
    el.querySelectorAll('[data-x="w"] button').forEach(b=>b.onclick=()=>{this.fit=b.dataset.w==="1";try{localStorage.setItem("hvpq_cmp_fit",this.fit?"1":"0");}catch(e){}this.paint();});
    el.classList.toggle("cmp-fit",!!this.fit);
    el.querySelector('[data-x="sum"] b').textContent=this.nMarks();
    this.paintShips();this.paintToc();this.paintMain();this.loadRows();},
  paintToc(){const C=this.cur.split(".")[0];let h="",opt="";
    this.chs.forEach(c=>{const R=this.rows.filter(r=>r.ch===c);const nd=R.filter(r=>r.diff).length,ne=R.filter(r=>r.cats.includes("e")).length,nm=R.filter(r=>this.hasMk(r)).length;
      const bd=(a,b,m)=>`<em>${m?`<b class="g" title="已標註要修改">✏${m}</b>`:""}${a?`<b class="${b?"r":""}" title="填得不一樣的題數">${a}</b>`:""}</em>`;
      h+=`<div class="c ${this.cur===c?"on":""}" data-id="${c}"><span>${c}　${esc(SECN.chn[c]||"")}</span>${bd(nd,ne,nm)}</div>`;opt+=`<option value="${c}" ${this.cur===c?"selected":""}>第 ${c} 章　${esc(SECN.chn[c]||"")}${nd?`（${nd} 題不一樣）`:""}</option>`;
      const secs=[...new Set(R.map(r=>r.se))];
      if(c===C)secs.forEach(s=>{const n=R.filter(r=>r.se===s&&r.diff).length,m=R.filter(r=>r.se===s&&this.hasMk(r)).length;h+=`<div class="s ${this.cur===s?"on":""}" data-id="${s}"><span>${s}　${esc(SECN.sen[s]||"")}</span>${bd(n,0,m)}</div>`;});
      secs.forEach(s=>{opt+=`<option value="${s}" ${this.cur===s?"selected":""}>　${s}　${esc(SECN.sen[s]||"")}</option>`;});});
    this.el.querySelector("#cmpToc").innerHTML=h||`<div class="cmp-empty">沒有資料</div>`;this.el.querySelector("#cmpSel").innerHTML=opt;},
  show(id){this.cur=id;this.q="";const qi=this.el.querySelector("#cmpQ");if(qi)qi.value="";this.paintToc();this.paintMain();
    const tw=this.el.querySelector(".cmp-tw");const t=this.el.querySelector(`tr.sec[data-s="${id}"]`)||this.el.querySelector(`tr.chh[data-c="${id}"]`);if(tw){tw.scrollTop=t?t.offsetTop-(tw.querySelector("thead").offsetHeight||0):0;}
    const top=(this.o.top||50)+4;const r=this.el.querySelector("#cmpMain").getBoundingClientRect();if(r.top<0||r.top>window.innerHeight*0.6)window.scrollBy(0,r.top-top);},
  /* 2026-12-08 同一艘船：這次 PDF 跟上一份 PDF（hvpq_doc.prev）比 */
  /* 2026-12-09 正式版 PDF 超過 6 個月沒更新 → 欄頭標橘色 */
  oldDoc(s){const d=toISO((this.o.docs[s]||{}).date);if(!d)return false;return Date.now()-Date.parse(d)>183*86400000;},
  prevOf(s){const d=this.o.docs[s];return d&&d.prev&&d.prev.vals?d.prev:null;},
  verDiff(s,k){const p=this.prevOf(s);if(!p)return false;const d=this.o.docs[s];if(!d.map[k])return false;if(NZ(p.vals[k]||"")!==NZ(this.val(s,k)))return true;
    /* 2026-12-09 表格題列數一樣、內容改了：上傳時有存上一版的列（prevRows）就看得出來 */const PR=this.o.prevRows?this.o.prevRows(s,k):undefined;return Array.isArray(PR);},
  /* 表格題：上一版 vs 這一版 哪幾列不見／新增（undefined＝上一版的列沒存） */
  rowDiff(s,k){const o=this.o;if(!o.prevRows||!o.rows)return undefined;const PR=o.prevRows(s,k);const CU=o.rows(s,k);if(CU===undefined)return {wait:1}; /* 這艘船的表格還在讀 */if(!Array.isArray(PR))return PR===undefined?undefined:null;
    const N=x=>String(x||"").replace(/\s+/g," ").trim(),A=PR.slice(1).map(N),B=(CU||[]).slice(1).map(N);const cnt=L=>{const m=new Map();L.forEach(x=>m.set(x,(m.get(x)||0)+1));return m;};
    const ca=cnt(A),cb=cnt(B),rm=[],ad=[];A.forEach(x=>{if((cb.get(x)||0)>0)cb.set(x,cb.get(x)-1);else rm.push(x);});const ca2=cnt(A);B.forEach(x=>{if((ca2.get(x)||0)>0)ca2.set(x,ca2.get(x)-1);else ad.push(x);});
    return {rm,ad,h:N(PR[0]||(CU||[])[0]||"")};},
  rowDiffHtml(s,k){const D=this.rowDiff(s,k);if(D===undefined)return `<div class="cmp-rd-na">（上一版每一列的內容沒有保存；之後公司上傳更新後的 PDF 就看得到哪幾列改了）</div>`;if(!D||D.wait)return "";
    if(!D.rm.length&&!D.ad.length)return `<div class="cmp-rd-na">（列的內容一樣，只有順序不同）</div>`;const L=(a,c,sg)=>a.slice(0,12).map(x=>`<div class="${c}">${sg} ${esc(x.split(" | ").join("｜"))}</div>`).join("")+(a.length>12?`<div class="cmp-rd-na">…另 ${a.length-12} 列</div>`:"");
    return `<div class="cmp-rd">${D.h?`<div class="cmp-rd-h">欄位：${esc(D.h.split(" | ").join("｜"))}</div>`:""}${D.rm.length?`<div class="cmp-rd-t">上一版有、這版沒有（${D.rm.length} 列）</div>${L(D.rm,"rm","－")}`:""}${D.ad.length?`<div class="cmp-rd-t">這版新增（${D.ad.length} 列）</div>${L(D.ad,"ad","＋")}`:""}</div>`;},
  verChg(r){return (this.verSelf()?[this.o.me]:this.ships()).some(s=>this.verDiff(s,r.k));},
  async verList(){const o=this.o;if(!o.side)return;try{if(o.loadRows)await o.loadRows(this.ships().filter(s=>this.prevOf(s)));}catch(e){}const fd=v=>o.fmtD?o.fmtD(v):(v||"");let L=this.ships().filter(s=>this.prevOf(s));if(o.me&&L.includes(o.me))L=[o.me].concat(L.filter(s=>s!==o.me&&o.groups.length>1));
    const seen=new Set(),rows=this.rows.filter(r=>!seen.has(r.k)&&seen.add(r.k));
    const blk=s=>{const d=o.docs[s],p=this.prevOf(s);const ch=rows.filter(r=>this.verDiff(s,r.k));
      return `<h4 class="cmp-vlh">${esc(s)}${s===o.me?"（本船）":""}　${esc(fd(p.date))} → ${esc(fd(d.date))}　<b>${ch.length}</b> 題</h4>`+(ch.length?`<div style="overflow-x:auto"><table class="cmp-vlt"><thead><tr><th>題號</th><th>題目</th><th>上一版</th><th>這一版</th></tr></thead><tbody>${ch.map(r=>`<tr><td class="qn">${esc(r.k)}</td><td>${esc((d.map[r.k]||{}).q||r.q||"")}</td><td style="color:var(--bad,#c0392b)">${esc(p.vals[r.k]||"（空白）")}</td><td style="color:var(--ok,#2e7d4f);font-weight:700">${esc(this.val(s,r.k)||"（空白）")}</td></tr>${(isTbl(this.val(s,r.k))||/^\d+ 列$/.test(p.vals[r.k]||""))?`<tr class="cmp-vl-rd"><td></td><td colspan="3">${this.rowDiffHtml(s,r.k)}</td></tr>`:""}`).join("")}</tbody></table></div>`:`<div class="hint">沒有改的題目。</div>`);};
    if(!L.length){o.side("這版改了哪些題",`<div class="hint">還沒有上一版的 PDF 可以比。</div>`);return;}
    const one=L.length===1;o.side(one?`${L[0]} 這版改了哪些題（${fd(this.prevOf(L[0]).date)} → ${fd(o.docs[L[0]].date)}）`:"這版改了哪些題",L.map(blk).join(""));},
  pend(s){const o=this.o;if(!o.pend)return null;this._pd=this._pd||{};if(!this._pd[s])this._pd[s]=o.pend(s)||{map:{},n:0};return this._pd[s];},
  pass(r){return (this.mode==="ver"&&this.verChg(r))||this.mode==="all"||(this.mode==="diff"&&(r.diff||this.hasMk(r)))||(this.mode==="mk"&&(this.hasMk(r)||this.hasOwn(r)))||(this.mode==="cit"&&!!(this.o.cited&&this.o.cited(r.k)>0))||(this.mode==="pend"&&this.pendRow(r));},
  pendRow(r){return this.ships().some(s=>{const P=this.pend(s);return !!(P&&(P.map[r.k]||P.map[bq(r.k)]));});},
  cell(r,j,ri,ships){const o=this.o,s=ships[j],v=r.vals[j],m=this.mk(s,r.k),can=o.canMark(s);let inner;
    if(m){const done=m.to&&!isTbl(v)&&same(v,m.to);inner=`<div class="cmp-old"><del>${esc(m.from||"（空白）")}</del></div><div class="cmp-new">→ ${esc(m.to)}</div>${m.why?`<div class="cmp-why">${esc(m.why)}</div>`:""}<div class="cmp-by">${m.src==="co"?`<b class="co">公司建議</b>`:"船上標註"} ${esc(m.by||"")}${done?` <b class="ok">✓ 已改好</b>`:""}</div>`;}
    else{inner=r.hd?"":v?(isTbl(v)?this.mt(r,s,v):esc(v)):(r.cats[j]==="e"||r.cats[j]==="own"||this.verDiff(s,r.k)?"（空白）":"");
      const n=this.own(s,r.k);if(n){const dt=n.at?new Date(n.at).toLocaleDateString("zh-TW"):"";
        inner+=r.cats[j]==="own"||same(n.val||"",v||"")?`<div class="cmp-own">📌 本輪獨有${n.why?`<span>：${esc(n.why)}</span>`:""}</div><div class="cmp-by">${n.src==="co"?"公司註記":"船上註記"} ${esc(n.by||"")} ${esc(dt)}</div>`
          :`<div class="cmp-own st">⚠ 上次註記「本輪獨有」（當時：${esc(n.val||"空白")}）${n.why?`：${esc(n.why)}`:""}，這次數值不同，請再確認<div class="cmp-by">${esc(n.by||"")} ${esc(dt)}</div></div>`;}}
    /* 2026-12-08 已送出、還沒在 OCIMF PDF 生效的修改：格子下面橘色小字 */
    const P=this.pend(s),pv=P&&(P.map[r.k]||P.map[bq(r.k)]);if(pv)inner+=`<span class="cmp-pend" title="${esc((o.pendLabel?o.pendLabel(s,pv.x):"")+" 已送出，還沒上 OCIMF 正式版")}">送出中 → ${esc(pv.v===""||pv.v==null?"（清空）":pv.v)}</span>`;
    const vd=this.mode==="ver"&&this.verDiff(s,r.k);if(vd){inner+=`<span class="cmp-vprev">上一版：<del>${esc(this.prevOf(s).vals[r.k]||"（空白）")}</del></span>`;if(isTbl(v)||/^\d+ 列$/.test(this.prevOf(s).vals[r.k]||""))inner+=this.rowDiffHtml(s,r.k);}
    return `<td class="v ${m?"mk":r.cats[j]} ${vd?"vc":""} ${isTbl(v)&&!m?"tb":""} ${s===o.me?"me":""} ${can&&!r.hd?"can":""}" data-r="${ri}" data-j="${j}" title="${can&&!r.hd?"點一下標註要改成什麼":""}">${inner}</td>`;},
  paintMain(){const o=this.o,ships=this.ships(),main=this.el.querySelector("#cmpMain");this._pd={};
    /* 2026-12-15 使用者：「與上一版比對」改成清單（主系統＝更新後的 PDF 修改清單；船上＝清單＋✏️ 改），由主程式 o.verView 畫 */
    this.el.classList.toggle("cmp-vv",this.mode==="ver"&&!!o.verView);
    if(this.mode==="ver"&&o.verView){try{o.verView(main,this);}catch(e){console.warn("verView",e);main.innerHTML=`<div class="cmp-empty">⚠ 清單顯示失敗：${esc(e.message)}</div>`;}return;}
    if(!ships.length){main.innerHTML=`<div class="cmp-empty">這個船型還沒有 HVPQ 資料</div>`;return;}
    const q=(this.q||"").toLowerCase();const C=this.cur.split(".")[0];
    const AL=this.lay==="all";const inC=r=>AL||r.ch===C;
    const L=this.rows.map((r,i)=>[r,i]).filter(([r])=>q?(r.k.includes(q)||r.q.toLowerCase().includes(q)):inC(r)).filter(([r])=>this.pass(r));
    const all=q?this.rows.filter(r=>r.k.includes(q)||r.q.toLowerCase().includes(q)):this.rows.filter(inC);
    const head=`<tr><th></th><th class="q">題目</th>${ships.map(s=>`<th class="${s===o.me?"me":""}">${s}${s===o.me?(o.meLabel||"（本船）"):""}<small class="${this.oldDoc(s)?"old":""}">OCIMF PDF<b class="cmp-pdfd">${esc(o.fmtD?o.fmtD((o.docs[s]||{}).date):((o.docs[s]||{}).date||""))}</b>${this.oldDoc(s)?`<em class="cmp-olde">⚠ 超過 6 個月沒更新</em>`:""}${this.mode==="ver"?`<span class="cmp-vh">${this.prevOf(s)?`與上一版 ${esc(o.fmtD?o.fmtD(this.prevOf(s).date):this.prevOf(s).date)} 比`:"（沒有上一版）"}</span>`:""}${(()=>{const P=this.pend(s);return P&&P.n?`<br><span class="cmp-sendp" title="已送出、還沒上 OCIMF 正式版的修改（格子下面橘色小字）">📤 ${esc(o.pendLabel&&P.last?o.pendLabel(s,P.last):"")} 送出中・${P.n} 題</span>`:"";})()}</small></th>`).join("")}</tr>`;
    let body="",lastSe="",lastCh="";
    L.forEach(([r,ri])=>{if((AL||q)&&r.ch!==lastCh){lastCh=r.ch;const nd=L.filter(([x])=>x.ch===r.ch&&x.diff).length;body+=`<tr class="chh" data-c="${r.ch}"><td colspan="${ships.length+2}"><span>第 ${r.ch} 章　${esc(SECN.chn[r.ch]||"")}<small>${nd?`${nd} 題不一樣`:"沒有不一樣"}</small></span></td></tr>`;}
      if(r.se!==lastSe){lastSe=r.se;body+=`<tr class="sec" data-s="${r.se}"><td colspan="${ships.length+2}"><span>${r.se}　${esc(SECN.sen[r.se]||"")}</span></td></tr>`;}
      const c=o.cited?o.cited(r.k):0;const kk=bq(r.k);
      body+=`<tr class="${r.diff||this.hasMk(r)?"":"same"} ${r.hd?"hd":""} ${r.ret?"ret":""}" data-k="${esc(r.k)}"><td class="k ${r.sub?"sub":""}">${esc(r.sub?kk.split(".").slice(3).join("."):kk)}</td><td class="q">${esc(r.q)}${!r.sub&&window.HvpqGuide?HvpqGuide.icon(kk,r.q):""}${c&&!r.sub?`<a class="cmp-cit" data-cit="${esc(r.k)}" title="以前被檢查官開過 ${c} 次，點一下看缺失內容">被開過 ${c} ▸</a>`:""}${r.ret?`<span class="cmp-ret" title="OCIMF 網站：This question type is no longer required and cannot be edited">🔒 OCIMF 已停用・不需填寫</span>${r.retNote?`<div class="cmp-retn">📝 ${esc(r.retNote)}</div>`:""}`:""}</td>${ships.map((s,j)=>this.cell(r,j,ri,ships)).join("")}</tr>`;});
    const top=o.top||50;
    const nOwn=all.filter(r=>r.cats.includes("own")).length;
    main.innerHTML=`<h3>${q?`搜尋「${esc(this.q)}」`:AL?`全部章節`:`第 ${C} 章　${esc(SECN.chn[C]||"")}`}</h3><div class="hint">${this.mode==="ver"?`與上一版 PDF 比：<b>${all.filter(r=>this.verChg(r)).length}</b> 題有改（黃底，下面小字＝上一版）。${o.side?`<a class="cmp-verls" data-verls="1" role="button" tabindex="0">📋 看改了哪些題（${all.filter(r=>this.verChg(r)).length} 題）▸</a> `:""}`:""}${all.length} 題，其中 ${all.filter(r=>r.diff).length} 題各船填的不一樣${nOwn?`（另 ${nOwn} 題已註記本輪獨有，不算在內）`:""}${o.groups.length>1||!o.me?"":"；點本船格子可以標註要改成什麼"}</div>
      ${L.length?`<div class="cmp-tw" style="max-height:calc(100vh - ${top+70}px)"><table class="cmp-t"><thead>${head}</thead><tbody>${body}</tbody></table></div>`:`<div class="cmp-empty">${(AL?"全部章節":"這一章")+(this.mode==="mk"?"沒有標註":this.mode==="ver"?"跟上一版 PDF 比沒有改的題目（沒有上一版的船不會列出）":this.mode==="cit"?"沒有被開過的題目（可切換「全部章節」看全部）":"各船填的都一樣")}</div>`}`;
    main.querySelectorAll("a.tl").forEach(a=>a.onclick=e=>{e.stopPropagation();o.onTable(a.dataset.k,a.dataset.s,a);});
    /* 2026-12-04 點「被開過 N」看以前被開的缺失內容（主系統：各船缺失原文；船上：本船原文＋同型船只列船名日期） */
    /* 2026-12-09 使用者：與上一版比對也要有「改了哪些題」清單（跟主系統受檢準備一樣，右邊視窗） */
    main.querySelectorAll("[data-verls]").forEach(a=>{a.onclick=e=>{e.stopPropagation();this.verList();};a.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();this.verList();}};});
    main.querySelectorAll("[data-cit]").forEach(a=>a.onclick=e=>{e.stopPropagation();const k=a.dataset.cit;const r=this.rows.find(x=>x.k===k)||{};const h=o.hits?o.hits(k,o.me):"";
      if(o.side)o.side(`被開過的缺失：${bq(k)} ${r.q||""}`,`<div class="cmp-hits">${h||'<div class="hint">沒有可以顯示的缺失內容。</div>'}</div>`);});},
  /* ── 標註要修改 ── */
  edit(ri,j){const o=this.o,ships=this.ships(),r=this.rows[ri],s=ships[j];if(!r||!o.canMark(s))return;const v=r.vals[j],m=this.mk(s,r.k);this._e={r,s,v,m};
    const opts={};ships.forEach((t,i)=>{const x=r.vals[i];if(t===s||!x)return;const n=NZ(x);(opts[n]=opts[n]||{v:x,s:[]}).s.push(t);});
    const chips=Object.values(opts).sort((a,b)=>b.s.length-a.s.length).map((x,i)=>`<button type="button" data-i="${i}">${esc(x.v.length>120?x.v.slice(0,120)+"…":x.v)}<small>${x.s.join("、")}</small></button>`).join("");this._opts=Object.values(opts).sort((a,b)=>b.s.length-a.s.length);
    const note=o.note?o.note(r.k):"";
    let ed=document.getElementById("cmpEd");if(!ed){ed=document.createElement("div");ed.id="cmpEd";document.body.appendChild(ed);}
    ed.innerHTML=`<div class="h"><div><b>${s}　${esc(bq(r.k))}</b><br>${esc(r.q)}</div><button class="btn sm" data-a="x">✕</button></div><div class="b"><div class="cmp-mkw">只是記下「要改成什麼」，<b>不會改到 HVPQ</b>；HVPQ 要在 OCIMF 編輯器修改後回傳公司。</div>
      ${m&&m.src==="co"&&o.src==="ship"?`<div class="tipx">公司建議改成「${esc(m.to)}」${m.why?`：${esc(m.why)}`:""}。同意就按「儲存標註」（可以先修改內容）。</div>`:""}
      ${note?`<div class="tipx"><b>公司說明：</b>${esc(note)}</div>`:""}
      ${(()=>{const g=window.HvpqGuide?HvpqGuide.get(bq(r.k)):"";return g?`<div class="tipx" style="background:#f3f7fb;border-color:#dbe6f0;color:#33495c;white-space:pre-line"><b style="color:#1a4c75">📝 填寫說明：</b>${esc(g)}</div>`:"";})()}
      <div class="lab">目前 HVPQ 填的</div><div class="cur">${v?esc(v):'<span style="color:var(--bad)">（空白）</span>'}</div>
      ${chips?`<div class="lab">同型船怎麼填（點一下帶入）</div><div class="chips">${chips}</div>`:""}
      ${this.inputHtml(r.k,v,m)}
      ${this.linkHtml(r.k,s)}
      <div class="lab">原因／說明（選填）</div><input id="cmpWhy" value="${esc(m&&m.src===o.src?m.why||"":((this.own(s,r.k)||{}).why||""))}" placeholder="例：依現有設備、證書更新；本輪獨有設備">
      ${o.whoHtml?o.whoHtml():""}
      ${o.saveOwn&&!m?(()=>{const n=this.own(s,r.k);return `<div class="ownbox"><div class="t">📌 這是本輪的數值／獨有項目（不用改）</div><div class="hint">本船設備、尺寸或資料本來就跟同型船不同時用。註記後這格不算「不一樣」；之後上傳更新後的版本若這格數值變了，會再顯示不一樣，並附上這次的註記提醒船上。原因寫在上面「原因／說明」。</div>
        ${n?`<div class="hint" style="color:#2f6690;font-weight:700">已註記：${esc(n.why||"（沒寫原因）")}　${esc(n.by||"")} ${n.at?esc(new Date(n.at).toLocaleDateString("zh-TW")):""}${same(n.val||"",v||"")?"":`（當時：${esc(n.val||"空白")}，數值已變）`}</div>`:""}
        <div class="btns" style="margin-top:6px"><button class="btn" data-a="own">📌 ${n?"更新註記":"註記為本輪獨有"}</button>${n?`<button class="btn" data-a="unown">取消獨有註記</button>`:""}</div></div>`;})():""}
      <div class="btns"><button class="btn p" data-a="save">💾 儲存標註</button>${m?`<button class="btn" data-a="del">🗑 取消標註</button>`:""}<button class="btn" data-a="x">關閉</button></div>
      <div class="hint">標註只是記下「要改成什麼」，HVPQ 本身還是要在 OCIMF 編輯器修改後回傳公司。</div></div>`;
    ed.classList.add("on");
    ed.querySelectorAll(".chips button").forEach(b=>b.onclick=()=>{const x=this._opts[+b.dataset.i];this.fill(isTbl(x.v)?`參考 ${x.s.join("、")} 的寫法（${x.v}）`:x.v);});
    ed.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>this.act(b.dataset.a));
    ed.querySelectorAll(".cmp-yn button").forEach(b=>b.onclick=()=>{ed.querySelectorAll(".cmp-yn button").forEach(x=>x.classList.toggle("on",x===b));});
    setTimeout(()=>{const t=ed.querySelector("#cmpTo");if(t){t.focus();if(t.select)t.select();}},30);},
  /* ── 依 HVPQ 題庫的欄位型態輸入（下拉、Yes/No、多選、日期、數字），標註的內容才能直接套用到 .ocimf ── */
  fi(k){const F=window.HVPQ_FIELDS;if(!F)return null;const f=F.f[bq(k)];if(!f)return null;return {type:f[0],opts:f[1]>=0?F.lk[f[1]]:null,unit:f[2],label:f[3]};},
  inputHtml(k,v,m){const f=this.fi(k)||{type:isTbl(v)?"gridentry":"text"};const init=m?m.to:v;this._f=f;
    const lab=t=>`<div class="lab">改成${t?`<span style="font-weight:400">　${t}</span>`:""}</div>`;
    switch(f.type){
      case "yesno":{const x=String(init||"").toLowerCase();return lab("Yes／No 題")+`<div class="cmp-yn">${["Yes","No"].map(o=>`<button type="button" class="${x===o.toLowerCase()?"on":""}" data-v="${o}">${o}</button>`).join("")}</div>`;}
      case "lookup":{const L=f.opts||[];const cur=L.find(o=>NZ(o)===NZ(init));return lab("下拉選單（OCIMF 編輯器的選項）")+`<select id="cmpTo"><option value=""></option>${L.map(o=>`<option ${cur===o?"selected":""}>${esc(o)}</option>`).join("")}</select>${init&&!cur?`<div class="hint">目前「${esc(init)}」不在選項裡，請選一個</div>`:""}`;}
      case "multiselect":{const sel=String(init||"").split(/\s*,\s*/).map(NZ);return lab("可複選")+`<div class="cmp-ms" id="cmpTo">${(f.opts||[]).map(o=>`<label><input type="checkbox" value="${esc(o)}" ${sel.includes(NZ(o))?"checked":""}> ${esc(o)}</label>`).join("")}</div>`;}
      case "date":return lab("日期")+`<input type="date" id="cmpTo" value="${esc(toISO(init))}">`;
      case "decimal":case "integer":{const n=numOf(init);return lab(f.type==="integer"?"整數":"數字")+`<div class="row"><input type="text" inputmode="decimal" id="cmpTo" value="${n==null?"":esc(String(n))}" style="flex:1">${f.unit?`<span class="unit">${esc(f.unit)}</span>`:""}</div>`;}
      case "gridentry":case "multientry":return lab("表格題：請寫要補／改哪幾列")+`<textarea id="cmpTo">${esc(m?m.to:"")}</textarea>`;
      default:return lab(f.type==="memo"?"文字（可多行）":"文字")+`<textarea id="cmpTo">${esc(init||"")}</textarea>`;}},
  fill(txt){const ed=document.getElementById("cmpEd"),f=this._f||{type:"text"},t=ed.querySelector("#cmpTo");
    if(f.type==="yesno"){ed.querySelectorAll(".cmp-yn button").forEach(b=>b.classList.toggle("on",NZ(b.dataset.v)===NZ(txt)));return;}
    if(f.type==="lookup"){const o=(f.opts||[]).find(x=>NZ(x)===NZ(txt));if(o)t.value=o;else toast("⚠ 這個寫法不在下拉選項裡",true);return;}
    if(f.type==="multiselect"){const sel=String(txt).split(/\s*,\s*/).map(NZ);t.querySelectorAll("input").forEach(c=>c.checked=sel.includes(NZ(c.value)));return;}
    if(f.type==="date"){t.value=toISO(txt);return;}
    if(f.type==="decimal"||f.type==="integer"){const n=numOf(txt);t.value=n==null?"":String(n);return;}
    t.value=txt;t.focus();},
  /* 讀出輸入：to＝顯示用（跟 PDF 同樣寫法）、v＝寫進 .ocimf 的值 */
  readInput(){const ed=document.getElementById("cmpEd"),f=this._f||{type:"text"},t=ed.querySelector("#cmpTo");
    switch(f.type){
      case "yesno":{const b=ed.querySelector(".cmp-yn button.on");if(!b)return {err:"請選 Yes 或 No"};return {to:b.dataset.v,v:b.dataset.v.toLowerCase()};}
      case "lookup":if(!t.value)return {err:"請選一個選項"};return {to:t.value,v:t.value};
      case "multiselect":{const L=[...t.querySelectorAll("input:checked")].map(c=>c.value);if(!L.length)return {err:"請至少勾一個"};return {to:L.join(", "),v:L.join(", ")};}
      case "date":{if(!t.value)return {err:"請選日期"};return {to:fromISO(t.value),v:t.value};}
      case "decimal":case "integer":{const s=t.value.trim().replace(/,/g,"");if(!/^-?\d+(\.\d+)?$/.test(s))return {err:"請填數字"};const n=Number(s);if(f.type==="integer"&&!Number.isInteger(n))return {err:"這題要填整數"};const v=f.type==="decimal"?n.toFixed(2):String(n);return {to:v+(f.unit?" "+f.unit:""),v};}
      case "gridentry":case "multientry":{const s=t.value.trim();if(!s)return {err:"請寫要怎麼改"};return {to:s,v:null};}
      default:{const s=t.value.trim();if(!s)return {err:"請寫要改成什麼"};return {to:s,v:s};}}},
  /* 相關資料：以前被開過的缺失（主程式提供）＋ SIRE 2.0 第 2.8.1 題／程序書 */
  linkHtml(k,s){const o=this.o;const h=o.hits?o.hits(k,s):"";const ch=bq(k).split(".")[0];const chn=SECN.chn[ch]||"";
    const key=/General Information|Certificates|Crew|Navigation|Structural|Propulsion/i.test(chn);
    return `${h?`<details class="cmp-lnk" open><summary>📋 以前被開過的缺失</summary>${h}</details>`:""}
      <details class="cmp-lnk"><summary>📘 SIRE 2.0 第 2.8.1 題／程序書</summary><div>檢查官會核對 HVPQ 是否正確反映船舶結構、設備、管理及證書，填錯會被開 <b>SIRE 2.8.1</b>（HVPQ accurately completed）。相關程序書：<b>SAR-006</b>。${key?`<div style="margin-top:3px">⚠ 本題在第 ${ch} 章（${esc(chn)}），是檢查官登輪前會<b>特別核對</b>的章節。</div>`:""}</div></details>`;},
  close(){const ed=document.getElementById("cmpEd");if(ed)ed.classList.remove("on");},
  async act(a){if(a==="x")return this.close();const o=this.o,E=this._e,ed=document.getElementById("cmpEd");if(!E)return;
    if(a==="own"||a==="unown"){if(!o.saveOwn)return;const why=ed.querySelector("#cmpWhy").value.trim();const by=o.by();if(!by)return;
      const rec=a==="own"?{val:E.v||"",why,src:o.src,by,at:Date.now()}:null;
      try{await o.saveOwn(E.s,E.r.k,rec);o.own=o.own||{};o.own[E.s]=o.own[E.s]||{};if(rec)o.own[E.s][E.r.k]=rec;else delete o.own[E.s][E.r.k];
        this.close();toast(rec?"📌 已註記本輪獨有，這格不再算「不一樣」":"已取消獨有註記");this.keep(()=>{this.build();this.paint();});}catch(e){toast("⚠ 沒有存成功："+e.message,true);}
      return;}
    let rec=null;
    if(a==="save"){const R=this.readInput(),why=ed.querySelector("#cmpWhy").value.trim();
      if(R.err){toast("⚠ "+R.err,true);return;}
      if(!E.m&&same(R.to,E.v)){toast("⚠ 跟目前填的一樣，不用標註",true);return;}
      const by=o.by();if(!by)return;
      rec={to:R.to,from:E.m?E.m.from:E.v,why,src:o.src,by,at:Date.now(),ft:(this._f||{}).type||"text"};if(R.v!=null)rec.v=R.v;}
    else if(a==="del"){if(!o.by())return;}
    try{await o.save(E.s,E.r.k,rec);(o.chg[E.s]=o.chg[E.s]||{});if(rec)o.chg[E.s][E.r.k]=rec;else delete o.chg[E.s][E.r.k];
      this.close();toast(rec?"✓ 已標註":"已取消標註");this.keep(()=>this.paint());}catch(e){toast("⚠ 沒有存成功："+e.message,true);}},
  /* ── 修改清單（彙總）── */
  list(){const L=[];this.allShips().forEach(s=>Object.entries(this.o.chg[s]||{}).forEach(([k,m])=>{const r=this.rows.find(x=>x.k===k);const cur=this.val(s,k);L.push({s,k,q:r?r.q:"",m,cur,done:m.to&&!isTbl(cur)&&same(cur,m.to)});}));
    return L.sort((a,b)=>a.s.localeCompare(b.s)||kcmp(a.k,b.k));},
  summary(){const o=this.o,L=this.list();const g=this.G();
    const rows=L.map((x,i)=>`<tr class="go" data-i="${i}"><td>${x.s}</td><td class="qn" style="white-space:nowrap">${esc(bq(x.k))}</td><td>${esc(x.q)}</td><td class="o">${esc(x.m.from||"（空白）")}</td><td class="n">${esc(x.m.to)}</td><td>${esc(x.m.why||"")}</td><td style="white-space:nowrap">${x.m.src==="co"?"公司建議":"船上"}<div class="hint">${esc(x.m.by||"")}</div></td><td>${x.done?'<b style="color:var(--ok)">✓ 已改好</b>':'<span style="color:#b5610f">待修改</span>'}</td></tr>`).join("");
    const html=`<div class="cmp-mkw">這份清單只是「要改成什麼」的紀錄，<b>不會改到 HVPQ 本身</b>；HVPQ 要在 OCIMF 編輯器修改後回傳公司（線上編輯器送出，或桌機版 .ocimf 用 E-mail 寄回）。</div><div class="hint" style="margin-bottom:8px">${esc(g?g.label:"")}：共 ${L.length} 處標註要修改，其中 ${L.filter(x=>x.done).length} 處更新後的 HVPQ 已改好。點一列可以跳到那一題。</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn o" id="cmpCopy">📋 複製清單</button><button class="btn" id="cmpCsv">⬇ 下載 Excel</button>${o.sumExtra?o.sumExtra(L):""}</div>
      ${L.length?`<div style="overflow-x:auto"><table class="cmp-sum"><thead><tr><th>船</th><th>題號</th><th>題目</th><th>原本</th><th>改成</th><th>原因</th><th>標註</th><th>狀態</th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="cmp-empty">還沒有標註。在比對表點格子就可以標註要改成什麼。</div>`}`
      +(()=>{const OW=[];this.allShips().forEach(s=>Object.entries((o.own||{})[s]||{}).forEach(([k,n])=>{const r=this.rows.find(x=>x.k===k);const cur=this.val(s,k);OW.push({s,k,q:r?r.q:"",n,st:!same(n.val||"",cur||"")});}));
        if(!OW.length)return "";OW.sort((a,b)=>a.s.localeCompare(b.s)||kcmp(a.k,b.k));
        return `<h4 style="margin:14px 0 6px;color:#2f6690">📌 本輪獨有註記（${OW.length}）</h4><div class="hint" style="margin-bottom:6px">這些格子註記為本船的數值／獨有項目，不算「不一樣」。更新後的 HVPQ 數值變了會標 ⚠，請船上再確認。</div>
          <div style="overflow-x:auto"><table class="cmp-sum"><thead><tr><th>船</th><th>題號</th><th>題目</th><th>註記時的值</th><th>原因</th><th>註記</th><th>狀態</th></tr></thead><tbody>${OW.map(x=>`<tr><td>${x.s}</td><td class="qn" style="white-space:nowrap">${esc(bq(x.k))}</td><td>${esc(x.q)}</td><td>${esc(x.n.val||"（空白）")}</td><td>${esc(x.n.why||"")}</td><td style="white-space:nowrap">${x.n.src==="co"?"公司":"船上"}<div class="hint">${esc(x.n.by||"")}</div></td><td>${x.st?'<b style="color:#b5610f">⚠ 數值已變，請確認</b>':'<span style="color:var(--ok)">✓ 數值沒變</span>'}</td></tr>`).join("")}</tbody></table></div>`;})();
    o.side("✏️ 修改清單",html);
    const box=document.getElementById("cmpCopy")&&document.getElementById("cmpCopy").closest("div").parentNode;
    document.getElementById("cmpCopy").onclick=()=>{const t=L.length?`HVPQ 修改清單（${g?g.label:""}，${new Date().toLocaleDateString("zh-TW")}）\n`+L.map((x,i)=>`${i+1}. 【${x.s}】${bq(x.k)} ${x.q}\n   原本：${x.m.from||"（空白）"}\n   改成：${x.m.to}${x.m.why?`\n   原因：${x.m.why}`:""}${x.done?"\n   （更新後的版本已改好）":""}`).join("\n"):"（沒有標註）";copyText(t).then(()=>toast("✓ 已複製，可貼到 E-mail／通訊軟體"));};
    document.getElementById("cmpCsv").onclick=()=>{const A=[["船","題號","題目","原本","改成","原因","標註","標註人","時間","狀態"]].concat(L.map(x=>[x.s,bq(x.k),x.q,x.m.from||"",x.m.to,x.m.why||"",x.m.src==="co"?"公司建議":"船上",x.m.by||"",new Date(x.m.at||0).toLocaleString("zh-TW",{hour12:false}),x.done?"已改好":"待修改"]));
      const csv="﻿"+A.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=`HVPQ_修改清單_${g?g.id:""}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
    if(box)box.querySelectorAll("tr.go").forEach(tr=>tr.onclick=()=>{const x=L[+tr.dataset.i];this.goto(this.gid,x.k);});},
  goto(gid,k){if(gid&&gid!==this.gid&&this.o.groups.some(g=>g.id===gid)){this.gid=gid;this.build();}const r=this.rows.find(x=>x.k===k)||this.rows.find(x=>bq(x.k)===k||bq(x.k).startsWith(k+"."));
    if(!r){this.paint();return;}this.mode="all";this.q="";this.cur=r.ch;this.paint();
    const tr=this.el.querySelector(`tr[data-k="${CSS.escape(r.k)}"]`);const tw=this.el.querySelector(".cmp-tw");
    if(tr&&tw){tw.scrollTop=tr.offsetTop-(tw.querySelector("thead").offsetHeight||0)-30;tr.classList.add("flash");}
    const top=(this.o.top||50)+4;const rr=this.el.getBoundingClientRect();window.scrollBy(0,rr.top-top);}
};
document.addEventListener("keydown",e=>{if(e.key==="Escape")Cmp.close();});
window.Cmp=Cmp;
})();
