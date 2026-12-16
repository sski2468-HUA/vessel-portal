/* US VGP年報 → EPA「AnnualReportDMRBatch」Excel（含巨集，可在 Excel 裡確認並按 Generate XML）
   2026-12-16
   ・範本 vgp-template.xlsm＝EPA 原檔（v1.0 DMR - 20201218）清空資料後另存，工作表保護、下拉選單、巨集都原封不動
   ・做法：先用 buildXML() 產生 EPA XML，再照 EPA 巨集（XMLExport／DMRExport）讀取儲存格的規則，反過來把值填回各工作表
   ・只寫「可填寫」的儲存格（固定欄位：參數名稱、pH 的 S.U. 等不動）；日期寫成 Excel 日期序號
   ・需要 JSZip（cdnjs jszip 3.10.1）；vgp-lookups.js 的 VGP_LK（[代碼, 顯示文字]）
   主系統（上傳GitHub）與船舶平台（上傳GitHub_船上）兩邊同一份，改了要兩邊同步 */
const VX=(()=>{
  const TPL="vgp-template.xlsm";
  const LK=VGP_LK;
  const lab=(k,code)=>{if(code==null||code==="")return "";const l=LK[k]||[];const x=l.find(a=>a[0]===code);return x?x[1]:code;};
  const funcLab=code=>{const x=(LK.BallastFunc||[]).find(a=>a[2]===code);return x?x[1]:code;}; /* BallastFunc：[技術, 顯示, 代碼]，代碼在右邊 */
  const serial=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return s?{s}:null;return {n:(Date.UTC(+m[1],m[2]-1,+m[3])-Date.UTC(1899,11,30))/864e5};};
  const tfrac=s=>{const m=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s||"");if(!m)return s?{s}:null;return {n:(+m[1]*3600+ +m[2]*60+ +(m[3]||0))/86400};};
  const num=s=>{if(s==null||s==="")return null;const n=Number(s);return isFinite(n)?{n}:{s:String(s)};};
  const txt=s=>s==null||s===""?null:{s:String(s)};
  /* XML 小工具 */
  const ch=(e,n)=>e?[...e.children].filter(c=>c.localName===n):[];
  const c1=(e,n)=>ch(e,n)[0]||null;
  const tv=(e,n)=>{const c=c1(e,n);return c?c.textContent:"";};
  const path=(e,...ns)=>{let cur=[e];for(const n of ns)cur=cur.flatMap(x=>ch(x,n));return cur;};
  /* 固定列（照 EPA 範本每一組的參數順序；用顯示文字對代碼） */
  const B7D=["Total Heterotrophic Bacteria","E. Coli","Enterococci"];
  const B7E=["Alkylamines","Chlorine dioxide","Total residual oxidizers (as Cl2)","Chlorite","Chlorate","Total trihalomethanes","Haloacetic acids","Menadione","Bromate","Bromoform","pH","Peracetic acid","Hydrogen peroxide"];
  const B8C=["pH","Nitrate/Nitrite","Arsenic, dissolved","Arsenic, total","Cadmium, dissolved","Cadmium, total","Chromium, dissolved","Chromium, total","Copper, dissolved","Copper, total","Lead, dissolved","Lead, total","Nickel, dissolved","Nickel, total","Selenium, dissolved","Selenium, total","Thallium, dissolved","Thallium, total","Vanadium, dissolved","Vanadium, total","Zinc, dissolved","Zinc, total","Acenaphthylene","Acenaphthene","Anthracene","Benz[a]anthracene","Benzo[ghi]perylene","Benzo[a]pyrene","Benzo[b]fluoranthene + Benzo[k]fluoranthene","Chrysene","Dibenz[a,h]anthracene","Fluoranthene","Fluorene","Indeno[1,2,3-cd]pyrene","Naphthalene","Phenanthrene","Pyrene"];
  const B8D=["pH","PAH","Turbidity","Temperature"];
  const B10B=["pH","Fecal Coliform","E. Coli","BOD","Suspended Solids","Total Residual Chlorine","Total Phosphorus","Ammonia","Nitrate/Nitrite","Total Kjeldahl Nitrogen"];
  const TECH3B=["Alkylamines","Bioremediation","Cavitation","Chlorine Add./Electrochlor.","Chlorine Dioxide","Coagulation","Deoxygenation","Electric Pulse","Filtration","Heat","Hydrocyclone","Menadione/Vitamin K","Ozone","Peracetic Acid","Plasma Pulse","Shear","Ultrasound","Ultraviolet","Other"];
  const eqi=(a,b)=>String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
  const rowOf=(list,k,code)=>list.findIndex(l=>eqi(l,lab(k,code)));
  /* 各工作表：第一列資料列、每組幾列 */
  const SH={"1 Questions":[6,1],"2 Ballast Tanks":[4,1],"3a Ballast Addendum":[4,1],"3b Ballast Technology":[5,1],"3c Ballast Type Appr":[3,1],"4 Graywater Treatment":[4,1],"5 EALs":[5,1],"6 Noncompliance":[4,1],
    "7a Ballast Discharge Months":[4,1],"7b Ballast Functional DMR":[4,1],"7c Ballast Sample Info":[3,1],"7d Ballast Biological DMR":[3,3],"7e Ballast Biocide DMR":[3,13],"8a EGS Discharge Months":[4,1],"8b EGS DMR General":[3,1],
    "8c EGS Analytical DMR":[3,37],"8d EGS Continuous DMR":[4,4],"9 Bilgewater DMR":[3,1],"10a Gray Sample Info":[3,1],"10b Gray Analytical DMR":[3,10]};
  /* XML → {工作表:{列:{欄:值}}} */
  function cells(xml){
    const doc=new DOMParser().parseFromString(xml,"application/xml");
    const out={},nxt={};Object.keys(SH).forEach(k=>{out[k]={};nxt[k]=SH[k][0];});
    const put=(sh,r,c,v)=>{if(v==null)return;(out[sh][r]=out[sh][r]||{})[c]=v;};
    const take=sh=>{const r=nxt[sh];nxt[sh]+=SH[sh][1];return r;};
    const months=s=>{const a=[];for(let i=0;i<12;i++)a.push((s||"")[i]==="Y"?{s:"X"}:null);return a;};
    for(const ar of ch(doc.documentElement,"AnnualReport")){
      const vi=c1(ar,"VesselInformation"),vn=tv(vi,"VesselName"),V={s:vn};
      const Q="1 Questions",r=take(Q),q=(c,v)=>put(Q,r,c,v);
      q(1,V);q(2,txt(lab("YesNo",tv(vi,"NOI2013VGPCoverageYN"))));q(3,txt(tv(vi,"TrackingNumber")));
      const pi=c1(vi,"VesselPariInformation");
      if(pi){const vt=c1(pi,"VesselType");q(4,txt(lab("VesselType",tv(vt,"VesselTypeCode"))));q(5,txt(tv(vt,"OtherVesselType")));
        const ln=c1(pi,"Length"),tn=c1(pi,"Tonnage");q(6,num(tv(ln,"LengthValue")));q(7,txt(lab("Length",tv(ln,"LengthUnitCode"))));q(8,num(tv(tn,"WeightValue")));q(9,txt(lab("Weight",tv(tn,"WeightUnitCode"))));q(10,serial(tv(pi,"BuildDate")));}
      q(11,txt(lab("YesNo",tv(vi,"USWatersYN"))));
      const rg=c1(ar,"VesselRegionInformation");
      if(rg){["GulfCoastPercentage","PacificCoastPercentage","AtlanticCoastPercentage","MississippiOhioRiverPercentage","GreatLakesPercentage","PRAndUSVIPercentage","OtherUSRegionPercentage"].forEach((n,i)=>{const v=tv(rg,n);if(v!==""&&v!=="0")q(12+i,num(v));});q(19,txt(tv(rg,"OtherUSRegion")));}
      const ins=c1(ar,"VesselInspectionInformation");
      if(ins){const yn=(c,n)=>q(c,txt(lab("YesNo",tv(ins,n))));yn(20,"InlandVesselOrUnmannedBargeYN");yn(21,"DrydockInspectionYN");q(22,serial(tv(ins,"LastDrydockDate")));q(23,serial(tv(ins,"NextDrydockDate")));
        yn(24,"AnnualInspectionYN");q(25,serial(tv(ins,"LastInspectionDate")));yn(26,"AllRequiredRoutineYN");q(27,txt(lab("Count",tv(ins,"MissedRoutineCountCode"))));q(28,serial(tv(ins,"LastBelowWaterInspectionDate")));
        q(29,txt(lab("InspectionFrequency",tv(ins,"AverageRoutineFrequencyCode"))));q(30,txt(tv(ins,"OtherRoutineFrequency")));}
      const bi=c1(ar,"BallastInformation");
      if(bi){const yn=(c,n,k)=>q(c,txt(lab(k||"YesNo",tv(bi,n))));yn(31,"USBallastDischargeYN");q(32,num(tv(bi,"BallastTankNo")));yn(33,"BallastTreatmentSystemYN");yn(34,"BallastMonitoringYN");
        yn(35,"OutsideEEZGreatLakesYN");yn(36,"GreatLakesBallastDischargeYN");yn(37,"GreatLakesBallastExchangeYNX","WaterExchange");
        for(const t of path(bi,"BallastTanksInformation","BallastTank")){const s="2 Ballast Tanks",rr=take(s),tt=c1(t,"TankType"),tc=c1(t,"TankCapacity");
          put(s,rr,1,V);put(s,rr,2,txt(tv(t,"TankIdentifier")));put(s,rr,3,txt(lab("TankType",tv(tt,"TankTypeCode"))));put(s,rr,4,txt(tv(tt,"OtherTankType")));put(s,rr,5,num(tv(tc,"VolumeValue")));put(s,rr,6,txt(lab("Volume",tv(tc,"VolumeUnitCode"))));}
        for(const ts of path(bi,"BallastAddendumInformation","TreatmentSystem")){const s="3a Ballast Addendum",rr=take(s),de=tv(ts,"SystemDescription");const p=(c,v)=>put(s,rr,c,v);
          p(1,V);p(2,txt(de));p(3,txt(tv(ts,"SystemSupplier")));p(4,txt(tv(ts,"SystemModel")));p(5,serial(tv(ts,"InstallationDate")));p(6,serial(tv(ts,"FirstOperationDate")));
          p(7,txt(lab("YesNo",tv(ts,"SystemTypeApprovedYN"))));p(8,txt(lab("YesNoUnknown",tv(ts,"ApprovalDataAvailableYNX"))));p(9,txt(lab("YesNoUnknown",tv(ts,"USCoastGuardAMSYNX"))));
          ["YearCompletedYN","MonthlyMonitoringYN","AnnualCalibrationYN","BiologicalMonitoringYN"].forEach((n,i)=>p(10+i,txt(lab("YesNo",tv(ts,n)))));p(14,num(tv(ts,"BiologicalSamplingEvents")));
          p(15,txt(lab("YesNo",tv(ts,"ResidualBiocideMonitoringYN"))));p(16,num(tv(ts,"BiocideMonitoringInitialNumber")));p(17,num(tv(ts,"BiocideMonitoringMaintenanceNumber")));
          const techs=path(ts,"BallastTechnologyInformation","BallastTechnology");
          if(techs.length){const s3="3b Ballast Technology",r3=take(s3);put(s3,r3,1,V);put(s3,r3,2,txt(de));
            techs.forEach(t=>{const code=tv(t,"TechnologyTypeCode");const i=TECH3B.findIndex(l=>eqi(l,lab("TechnologyType",code)));if(i>=0)put(s3,r3,3+i,{s:"X"});if(code==="OTHER")put(s3,r3,22,txt(tv(t,"OtherTechnologyType")));});}
          for(const f of path(ts,"BallastFlagAdminApprovalInformation","FlagState")){const s4="3c Ballast Type Appr",r4=take(s4);put(s4,r4,1,V);put(s4,r4,2,txt(de));put(s4,r4,3,txt(lab("FlagState",tv(f,"FlagStateCode"))));put(s4,r4,4,txt(tv(f,"OtherFlagState")));}}}
      const eg=c1(ar,"ExhaustGasInformation");if(eg){q(38,txt(lab("YesNo",tv(eg,"ExhaustGasScrubberYN"))));q(39,txt(lab("YesNo",tv(eg,"ExhaustGasDischargeYN"))));q(40,txt(lab("YesNo",tv(eg,"ExhaustGasMonitoringYN"))));}
      const bw=c1(ar,"BilgewaterInformation");
      if(bw){const yn=(c,n)=>q(c,txt(lab("YesNo",tv(bw,n))));yn(41,"OilyWaterSeparatorYN");yn(42,"GreaterThan400GTYN");yn(43,"BilgewaterDischargeYN");yn(44,"AppendixGDischargeYN");q(45,txt(lab("SafetyReason",tv(bw,"AppendixGReasonCode"))));
        yn(46,"OutsideTerritorialSeaYN");yn(47,"Within1NMDischargeYN");q(48,txt(lab("InfeasibleReason",tv(bw,"BilgewaterReasonCode"))));q(49,txt(tv(bw,"InfeasibleReason")));q(50,txt(tv(bw,"OtherReason")));
        yn(51,"LowSpeedDischargeYN");q(52,txt(lab("SafetyReason",tv(bw,"LowSpeedReasonCode"))));q(53,txt(lab("BilgewaterMonitoring",tv(bw,"BilgewaterMonitoringYNX"))));}
      const gw=c1(ar,"GraywaterInformation");
      if(gw){q(54,txt(lab("Graywater",tv(gw,"GraywaterDischargeCode"))));q(55,txt(lab("YesNo",tv(gw,"GraywaterTreatmentSystemYN"))));q(56,txt(lab("YesNo",tv(gw,"GraywaterMonitoringYN"))));q(57,txt(lab("YesNo",tv(gw,"GraywaterDataYN"))));
        for(const t of path(gw,"GraywaterTreatmentSystems","TreatmentSystem")){const s="4 Graywater Treatment",rr=take(s);put(s,rr,1,V);put(s,rr,2,txt(tv(t,"SystemManufacturer")));put(s,rr,3,txt(tv(t,"SystemType")));}}
      const af=c1(ar,"AntiFoulingInformation");if(af){q(58,txt(lab("YesNo",tv(af,"AntiFoulingCoatingYN"))));q(59,txt(lab("AntiFouling",tv(af,"AntiFoulingCoatingCode"))));q(60,txt(tv(af,"AntiFoulingProduct")));q(61,serial(tv(af,"LastAppliedDate")));}
      const di=c1(ar,"DischargeInformation");if(di){q(62,txt(lab("YesNo",tv(di,"OnshoreDisposalYN"))));q(63,txt(tv(di,"DischargesStored")));q(64,txt(tv(di,"DisposalMethod")));}
      const os=c1(ar,"OilToSeaInformation");
      if(os){q(65,txt(lab("YesNo",tv(os,"OilToSeaInterfaceYN"))));
        for(const l of path(os,"LubricantInformation","Lubricant")){const s="5 EALs",rr=take(s);put(s,rr,1,V);put(s,rr,2,txt(lab("OilToSea",tv(l,"OilToSeaInterfaceCode"))));put(s,rr,3,txt(tv(l,"OtherInterface")));
          put(s,rr,4,txt(lab("EAL",tv(l,"EALUseYNX"))));put(s,rr,5,txt(tv(l,"EALBrandUsed")));put(s,rr,6,txt(tv(l,"EALReasonNotUsed")));}}
      const co=c1(ar,"ComplianceInformation");
      if(co){q(66,txt(lab("YesNo",tv(co,"SafetyExemptionYN"))));q(67,txt(tv(co,"SafetyExemptionDischarges")));q(68,txt(tv(co,"SafetyExemptionReason")));q(69,txt(lab("YesNo",tv(co,"CitationYN"))));q(70,txt(tv(co,"CitationExplaination")));q(71,txt(lab("YesNo",tv(co,"NoncomplianceYN"))));
        for(const n of path(co,"NoncomplianceInformation","Noncompliance")){const s="6 Noncompliance",rr=take(s);put(s,rr,1,V);put(s,rr,2,serial(tv(n,"NoncomplianceDate")));put(s,rr,3,txt(tv(n,"VGPRequirementAffected")));put(s,rr,4,txt(tv(n,"NoncomplianceDescription")));put(s,rr,5,txt(tv(n,"NoncomplianceCause")));put(s,rr,6,txt(tv(n,"CorrectiveAction")));}}
      const ce=c1(ar,"CertifierInformation");if(ce){q(72,txt(tv(ce,"FirstName")));q(73,txt(tv(ce,"LastName")));q(74,txt(tv(ce,"Title")));q(75,txt(tv(ce,"EMail")));}
      /* ---- 壓艙水 DMR 7a～7e ---- */
      for(const u of path(ar,"BallastDMR","BallastUnit")){const ud=tv(u,"BallastUnitDescriptor"),U={s:ud};
        {const s="7a Ballast Discharge Months",rr=take(s);put(s,rr,1,V);put(s,rr,2,U);months(tv(u,"MonthsUSWatersDischargeYN")).forEach((v,i)=>put(s,rr,3+i,v));}
        for(const f of path(u,"BallastFunctionalMonitoring","FunctionalSample")){const s="7b Ballast Functional DMR",rr=take(s),p=(c,v)=>put(s,rr,c,v);
          p(1,V);p(2,U);p(3,txt(lab("DMRTechnologyType",tv(f,"TechnologyTypeCode"))));p(4,txt(funcLab(tv(f,"ParameterCode"))));p(5,txt(tv(f,"MeasurementDetails")));p(6,txt(tv(f,"UnitCode")));
          p(7,txt(lab("MeasurementMethod",tv(f,"MeasurementMethodCode"))));p(8,txt(tv(f,"OtherMeasurementMethod")));p(9,txt(tv(f,"SystemOperatingRange")));
          for(const x of path(f,"ResultInformation","Result")){const m=+tv(x,"Month");if(!(m>=1&&m<=12))continue;const c=10+(m-1)*4;p(c,txt(tv(x,"MeasurementNumber")));p(c+1,num(tv(x,"MinValue")));p(c+2,num(tv(x,"AvgValue")));p(c+3,num(tv(x,"MaxValue")));}}
        for(const a of path(u,"BallastAnalyticalSamples","AnalyticalSample")){const sn=tv(a,"SampleNumber"),SN={s:sn},dl=c1(a,"DischargeLocation");
          {const s="7c Ballast Sample Info",rr=take(s),p=(c,v)=>put(s,rr,c,v);p(1,V);p(2,SN);p(3,U);p(4,serial(tv(a,"SampleDate")));p(5,txt(lab("YesNo",tv(a,"USWatersYN"))));p(6,txt(tv(a,"OverboardDischargePortLocation")));p(7,num(tv(dl,"Latitude")));p(8,num(tv(dl,"Longitude")));}
          const bio=path(a,"BiologicalResultInformation","Result");
          if(bio.length){const s="7d Ballast Biological DMR",r0=take(s);put(s,r0,1,V);put(s,r0,2,SN);
            bio.forEach(x=>{const i=rowOf(B7D,"BallastParameter",tv(x,"ParameterCode"));if(i<0)return;const rr=r0+i,p=(c,v)=>put(s,rr,c,v);
              p(4,txt(lab("BelowLimit",tv(x,"ResultBelowLimitCode"))));p(5,num(tv(x,"ResultValue")));p(6,txt(lab("BallastUnit1",tv(x,"ResultUnitCode"))));p(7,txt(lab("BallastMethod",tv(x,"AnalyticalMethodCode"))));p(8,serial(tv(x,"AnalysisDate")));});}
          const bc=path(a,"BiocideResultInformation","Result");
          if(bc.length){const s="7e Ballast Biocide DMR",r0=take(s);put(s,r0,1,V);put(s,r0,2,SN);
            bc.forEach(x=>{const code=tv(x,"ParameterCode");const i=rowOf(B7E,"BallastBiocide",code);if(i<0)return;const rr=r0+i,p=(c,v)=>put(s,rr,c,v);
              p(5,txt(lab("BelowLimit",tv(x,"ResultBelowLimitCode"))));p(6,num(tv(x,"ResultValue")));if(B7E[i]!=="pH")p(7,txt(lab("BallastBiocideUnit",tv(x,"ResultUnitCode"))));p(8,txt(tv(x,"BiocideAnalyticalMethod")));p(9,serial(tv(x,"AnalysisDate")));});}}}
      /* ---- 洗滌水 DMR 8a～8d ---- */
      for(const u of path(ar,"ExhaustGasScrubberDMR","ExhaustGasScrubberUnit")){const U={s:tv(u,"EGSUnitDescriptor")};
        {const s="8a EGS Discharge Months",rr=take(s);put(s,rr,1,V);put(s,rr,2,U);months(tv(u,"MonthsUSWatersDischargeYN")).forEach((v,i)=>put(s,rr,3+i,v));}
        for(const a of path(u,"EGSAnalyticalSamples","AnalyticalSample")){const ev={s:tv(a,"SampleEventNumber")},dl=c1(a,"DischargeLocation");
          {const s="8b EGS DMR General",rr=take(s),p=(c,v)=>put(s,rr,c,v);p(1,V);p(2,U);p(3,ev);p(4,txt(lab("YesNo",tv(a,"SampleDownstreamTreatmentYN"))));p(5,num(tv(a,"FlowRateValue")));p(6,txt(lab("EGSFlow",tv(a,"FlowRateUnitCode"))));
            p(7,txt(lab("YesNo",tv(a,"USWatersYN"))));p(8,num(tv(dl,"Latitude")));p(9,num(tv(dl,"Longitude")));p(10,num(tv(a,"MaxContRatingValue")));p(11,num(tv(a,"PhProbeValue")));p(12,txt(lab("YesNo",tv(a,"ContinousPahMonitoringYN"))));
            p(13,num(tv(a,"PahProbeValue")));p(14,num(tv(a,"TurbidityProbeValue")));p(15,txt(lab("Turbidity",tv(a,"TurbidityProbeUnitCode"))));}
          for(const ri of ch(a,"ResultInformation")){const s="8c EGS Analytical DMR",r0=take(s);put(s,r0,1,V);put(s,r0,2,U);put(s,r0,3,ev);put(s,r0,4,txt(lab("SampleType",tv(ri,"SampleTypeCode"))));put(s,r0,5,serial(tv(ri,"SampleDate")));
            ch(ri,"Result").forEach(x=>{const i=rowOf(B8C,"EGSParameter",tv(x,"ParameterCode"));if(i<0)return;const rr=r0+i,p=(c,v)=>put(s,rr,c,v);
              p(7,txt(lab("BelowLimit",tv(x,"ResultBelowLimitCode"))));p(8,num(tv(x,"ResultValue")));if(B8C[i]!=="pH")p(9,txt(lab("EGSUnit",tv(x,"ResultUnitCode"))));p(10,txt(lab("EGSMethod",tv(x,"AnalyticalMethodCode"))));p(11,txt(tv(x,"OtherAnalyticalMethod")));p(12,serial(tv(x,"AnalysisDate")));});}}
        const cm=c1(u,"EGSContinousMonitoring");
        if(cm){const s="8d EGS Continuous DMR",r0=take(s);put(s,r0,1,V);put(s,r0,2,U);put(s,r0,3,txt(tv(cm,"EGSAdditives")));
          ch(cm,"ContinousSample").forEach(x=>{const i=rowOf(B8D,"EGSContParameter",tv(x,"ParameterCode"));if(i<0)return;const rr=r0+i,p=(c,v)=>put(s,rr,c,v);
            if(i>=2)p(5,txt(lab("EGSContUnit",tv(x,"UnitCode"))));p(6,serial(tv(x,"ProbeCalibrationDate")));
            for(const y of path(x,"ResultInformation","Result")){const m=+tv(y,"Month");if(!(m>=1&&m<=12))continue;const c=7+(m-1)*3;p(c,num(tv(y,"MinValue")));p(c+1,num(tv(y,"AvgValue")));p(c+2,num(tv(y,"MaxValue")));}});}}
      /* ---- 艙底水 DMR 9 ---- */
      for(const b of path(ar,"BilgewaterDMR","BilgewaterSample")){const s="9 Bilgewater DMR",rr=take(s),p=(c,v)=>put(s,rr,c,v),dl=c1(b,"DischargeLocation"),ri=c1(b,"ResultInformation"),oc=c1(b,"OCMInformation");
        p(1,V);p(2,txt(tv(b,"SampleNumber")));p(3,txt(tv(b,"BilgewaterUnitDescriptor")));p(4,serial(tv(b,"SampleDate")));p(5,tfrac(tv(b,"SampleTime")));p(6,txt(lab("YesNo",tv(b,"USWatersYN"))));p(7,txt(tv(b,"OverboardDischargePortLocation")));
        p(8,num(tv(dl,"Latitude")));p(9,num(tv(dl,"Longitude")));p(10,txt(lab("BelowLimit",tv(ri,"ResultBelowLimitCode"))));p(11,num(tv(ri,"ResultValue")));p(12,txt(lab("BilgewaterUnit",tv(ri,"ResultUnitCode"))));
        p(13,txt(lab("BilgewaterMethod",tv(ri,"AnalyticalMethodCode"))));p(14,serial(tv(ri,"AnalysisDate")));p(15,num(tv(oc,"OCMValue")));p(16,txt(lab("BilgewaterUnit",tv(oc,"OCMUnitCode"))));p(17,txt(tv(oc,"OCMMake")));p(18,txt(tv(oc,"OCMModel")));
        p(19,serial(tv(oc,"OCMCalibrationDate")));p(20,txt(tv(oc,"OCMCalibratorName")));p(21,txt(tv(b,"OWSAdditives")));}
      /* ---- 灰水 DMR 10a、10b ---- */
      for(const g of path(ar,"GraywaterDMR","GraywaterSample")){const sn={s:tv(g,"SampleNumber")},dl=c1(g,"DischargeLocation");
        {const s="10a Gray Sample Info",rr=take(s),p=(c,v)=>put(s,rr,c,v);p(1,V);p(2,sn);p(3,txt(tv(g,"GraywaterUnitDescriptor")));p(4,serial(tv(g,"SampleDate")));p(5,txt(lab("YesNo",tv(g,"SampleTakenInUSWatersYN"))));p(6,txt(tv(g,"OverboardDischargePortLocation")));p(7,num(tv(dl,"Latitude")));p(8,num(tv(dl,"Longitude")));}
        const rs=path(g,"ResultInformation","Result");
        if(rs.length){const s="10b Gray Analytical DMR",r0=take(s);put(s,r0,1,V);put(s,r0,2,sn);
          rs.forEach(x=>{const i=rowOf(B10B,"GraywaterParameter",tv(x,"ParameterCode"));if(i<0)return;const rr=r0+i,p=(c,v)=>put(s,rr,c,v);
            p(4,txt(lab("BelowLimit",tv(x,"ResultBelowLimitCode"))));p(5,num(tv(x,"ResultValue")));p(6,txt(lab("BelowLimit",tv(x,"InfluentResultBelowLimitCode"))));p(7,num(tv(x,"InfluentResultValue")));
            if(B10B[i]!=="pH")p(8,txt(lab("GraywaterUnit",tv(x,"ResultUnitCode"))));p(9,txt(tv(x,"AnalyticalMethod")));p(10,serial(tv(x,"AnalysisDate")));});}}
    }
    return out;}
  /* ---- 寫進 xlsm（直接改工作表 XML，保留樣式 s 屬性） ---- */
  const colL=c=>{let s="";while(c>0){const m=(c-1)%26;s=String.fromCharCode(65+m)+s;c=Math.floor((c-1)/26);}return s;};
  const colN=s=>{let n=0;for(const ch of s)n=n*26+(ch.charCodeAt(0)-64);return n;};
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
  const cellXml=(ref,sAttr,v)=>v.n!=null?`<c r="${ref}"${sAttr}><v>${v.n}</v></c>`:`<c r="${ref}"${sAttr} t="inlineStr"><is><t xml:space="preserve">${esc(v.s)}</t></is></c>`;
  function patchRow(rowXml,r,vals){ /* rowXml＝<row ...>...</row> 或 <row .../> */
    const open=/^<row\b[^>]*?(\/?)>/.exec(rowXml);let head=open[0],body="";
    if(open[1]==="/"){head=head.replace(/\/>$/,">");}else body=rowXml.slice(head.length,rowXml.length-6);
    const cs=[];const re=/<c\b[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g;let m;while((m=re.exec(body)))cs.push(m[0]);
    const map=new Map();cs.forEach(c=>{const ref=/\br="([A-Z]+)\d+"/.exec(c)[1];map.set(colN(ref),c);});
    for(const [c,v] of Object.entries(vals)){const cn=+c,old=map.get(cn);const sm=old&&/\bs="(\d+)"/.exec(old);map.set(cn,cellXml(colL(cn)+r,sm?` s="${sm[1]}"`:"",v));}
    const keys=[...map.keys()].sort((a,b)=>a-b);
    head=head.replace(/\sspans="[^"]*"/,"");
    return head+keys.map(k=>map.get(k)).join("")+"</row>";}
  function patchSheet(xml,rows){
    const want=Object.keys(rows).map(Number).sort((a,b)=>a-b);if(!want.length)return xml;
    const sd0=xml.indexOf("<sheetData"),sdOpen=xml.indexOf(">",sd0)+1;let sdEnd=xml.indexOf("</sheetData>");
    if(xml.slice(sd0,sdOpen).endsWith("/>")){xml=xml.slice(0,sdOpen-2)+"></sheetData>"+xml.slice(sdOpen);sdEnd=xml.indexOf("</sheetData>");}
    const data=xml.slice(sdOpen,sdEnd);const parts=[];let pos=0,wi=0;
    const re=/<row\b[^>]*?(?:\/>|>[\s\S]*?<\/row>)/g;let m;
    while((m=re.exec(data))&&wi<want.length){const r=+/\br="(\d+)"/.exec(m[0])[1];
      while(wi<want.length&&want[wi]<r){parts.push(data.slice(pos,m.index));pos=m.index;parts.push(patchRow(`<row r="${want[wi]}"/>`,want[wi],rows[want[wi]]));wi++;}
      if(wi<want.length&&want[wi]===r){parts.push(data.slice(pos,m.index));parts.push(patchRow(m[0],r,rows[r]));pos=m.index+m[0].length;wi++;}}
    parts.push(data.slice(pos));while(wi<want.length){parts.push(patchRow(`<row r="${want[wi]}"/>`,want[wi],rows[want[wi]]));wi++;}
    /* dimension 不改（範本已涵蓋到 2 萬列） */
    return xml.slice(0,sdOpen)+parts.join("")+xml.slice(sdEnd);}
  let tplP=null;
  async function tpl(){if(!tplP)tplP=fetch(TPL,{cache:"force-cache"}).then(r=>{if(!r.ok)throw new Error("讀不到 Excel 範本（"+r.status+"）");return r.arrayBuffer();});try{return await tplP;}catch(e){tplP=null;throw e;}}
  async function build(xml,onStep){
    if(typeof JSZip==="undefined")throw new Error("Excel 元件還沒載入（需要網路）");
    const data=cells(xml);onStep&&onStep("讀取範本…");
    const zip=await JSZip.loadAsync(await tpl());
    const wb=await zip.file("xl/workbook.xml").async("string"),rels=await zip.file("xl/_rels/workbook.xml.rels").async("string");
    const sheetFile={};const sre=/<sheet\b[^>]*\bname="([^"]+)"[^>]*\br:id="([^"]+)"/g;let m;
    while((m=sre.exec(wb))){const nm=m[1].replace(/&amp;/g,"&"),rid=m[2];const rm=new RegExp(`<Relationship\\b[^>]*\\bId="${rid}"[^>]*\\bTarget="([^"]+)"`).exec(rels)||new RegExp(`<Relationship\\b[^>]*\\bTarget="([^"]+)"[^>]*\\bId="${rid}"`).exec(rels);if(rm)sheetFile[nm]="xl/"+rm[1].replace(/^\/?xl\//,"");}
    for(const [nm,rows] of Object.entries(data)){if(!Object.keys(rows).length)continue;const f=sheetFile[nm];if(!f)throw new Error("範本找不到工作表："+nm);
      onStep&&onStep("寫入 "+nm+"…");const x=await zip.file(f).async("string");zip.file(f,patchSheet(x,rows));}
    /* 打開時重算公式（下拉選單相依清單）；計算鏈移除讓 Excel 自己重建 */
    zip.file("xl/workbook.xml",/<calcPr\b/.test(wb)?wb.replace(/<calcPr\b([^>]*?)\/?>/,(a,b)=>`<calcPr${b.replace(/\sfullCalcOnLoad="[^"]*"/,"")} fullCalcOnLoad="1"/>`):wb.replace("</workbook>","<calcPr fullCalcOnLoad=\"1\"/></workbook>"));
    if(zip.file("xl/calcChain.xml")){zip.remove("xl/calcChain.xml");zip.file("xl/_rels/workbook.xml.rels",rels.replace(/<Relationship\b[^>]*calcChain[^>]*\/>/,""));
      const ct=await zip.file("[Content_Types].xml").async("string");zip.file("[Content_Types].xml",ct.replace(/<Override\b[^>]*calcChain[^>]*\/>/,""));}
    onStep&&onStep("壓縮檔案…");
    return zip.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:6},mimeType:"application/vnd.ms-excel.sheet.macroEnabled.12"});}
  return {cells,build,SH};
})();
