function wbCopy(v){return JSON.parse(JSON.stringify(v));}

function wbNeed(ok,message){if(!ok)throw Error(message);}

function wbText(v,name,max=300){wbNeed(typeof v==="string"&&v.trim().length>0&&v.length<=max,name+" required (max "+max+")");return v.trim();}

function wbNumber(v,name,min=-1e15,max=1e15,integer=false){wbNeed(typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max&&(!integer||Number.isInteger(v)),name+" invalid");return v;}

function wbOptional(v,name,min=-1e15,max=1e15,integer=false){return v===null?null:wbNumber(v,name,min,max,integer);}

function wbEqual(a,b){return typeof a==="number"&&Number.isFinite(a)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b));}

function wbDraft(s,index=2,scenario="base"){
 const r=detailedCalculate(s)[index];
 return {schema:"agentic-transition-draft-forecast-v3",status:"DRAFT_NOT_APPROVED",project:s.project,currency:"USD",architecture:r.name,assumptions:wbCopy(s),selectedIndex:index,scenario,periods:r.rows.map(m=>({period:m.month,eligible:m.volume,adoption_percent:m.adoption,capacity_hours:m.hours,forecast_gross_labour_cash:m.displaced*s.options[index].cashRate,incremental_cash_benefits:m.benefits,incremental_cash_expenses:m.expenses,net_cash:m.cash,expected_correct:m.correct})),upfront_cash_expense:r.setup};
}

function wbValidateDraft(d){
 wbNeed(d&&d.schema==="agentic-transition-draft-forecast-v3"&&d.status==="DRAFT_NOT_APPROVED"&&d.currency==="USD","Only Studio v3 USD draft forecasts accepted");
 wbNumber(d.selectedIndex,"Selected architecture",0,3,true);wbNeed(["base","pessimistic","optimistic"].includes(d.scenario),"Invalid scenario");
 const canonical=wbDraft(d.assumptions,d.selectedIndex,d.scenario);
 wbNeed(d.project===canonical.project&&d.architecture===canonical.architecture,"Project or architecture differs from assumptions");
 wbNeed(Array.isArray(d.periods)&&d.periods.length===canonical.periods.length,"Forecast horizon mismatch");
 wbNeed(wbEqual(d.upfront_cash_expense,canonical.upfront_cash_expense),"Setup forecast does not reconcile");
 canonical.periods.forEach((row,i)=>{for(const k of Object.keys(row))wbNeed(k==="period"?d.periods[i]?.[k]===row[k]:wbEqual(d.periods[i]?.[k],row[k]),"Forecast mismatch at period "+row.period+" / "+k);});
 return canonical;
}

function wbOriginal(p,n){
 if(n===0)return {capacity:null,quality:null,cash:-p.draft.upfront_cash_expense,labourCash:0,benefits:0,expenses:p.draft.upfront_cash_expense,eligible:null};
 const f=p.draft.periods[n-1];return {capacity:f.capacity_hours,quality:f.eligible?f.expected_correct/f.eligible*100-p.draft.assumptions.baseline.correct:null,cash:f.net_cash,labourCash:f.forecast_gross_labour_cash,benefits:f.incremental_cash_benefits,expenses:f.incremental_cash_expenses,eligible:f.eligible};
}

function wbObs(p,n,v){
 wbNeed(v&&typeof v==="object","Observation required");
 const keys=["eligible","assisted","minutes","correct","comparatorMinutes","comparatorCorrect","observedBenefits","observedExpenses","attributedBenefits","attributedExpenses","labourCash"];
 const o={};for(const k of keys){let max=k==="comparatorCorrect"?100:k==="comparatorMinutes"?10080:1e15;o[k]=wbOptional(v[k],k,0,max,["eligible","assisted","correct"].includes(k));}
 for(const k of ["observationRef","comparatorRef","attributionRef","financeRef"]){wbNeed(typeof v[k]==="string"&&v[k].length<=300,k+" invalid");o[k]=v[k].trim();}
 wbNeed(["Open","Pass","Fail"].includes(v.gate),"Invalid control status");o.gate=v.gate;
 if(n===0){for(const k of keys.slice(0,6))wbNeed(o[k]===null,"Month zero is cash only");wbNeed([o.observedBenefits,o.attributedBenefits,o.labourCash].every(x=>x===null||x===0),"Month zero has setup expense only");}
 if(o.assisted!==null||o.correct!==null||o.minutes!==null)wbNeed(o.eligible!==null,"Eligible count required for observed workload");
 if(o.assisted!==null)wbNeed(o.assisted<=o.eligible,"Assisted cases exceed eligible");
 if(o.correct!==null)wbNeed(o.correct<=o.eligible,"Correct cases exceed eligible");
 if(o.eligible===0)wbNeed(o.minutes===null||o.minutes===0,"Zero volume cannot have case handling minutes");
 if(o.attributedBenefits!==null)wbNeed(o.observedBenefits!==null&&o.attributedBenefits<=o.observedBenefits,"Attributed benefits must be within observed gross benefits");
 if(o.attributedExpenses!==null)wbNeed(o.observedExpenses!==null&&o.attributedExpenses<=o.observedExpenses,"Attributed expense must be within observed incremental expense");
 if(o.labourCash!==null)wbNeed(o.attributedBenefits!==null&&o.labourCash<=o.attributedBenefits,"Labour cash is a subset of gross attributed benefits, not additive");
 return o;
}

function wbMetrics(p,n,o){
 const b=p.draft.assumptions.baseline;
 if(!o)return {capacity:{observed:null,attributed:null},quality:{observed:null,attributed:null},cash:{observed:null,attributed:null}};
 const effort=n>0&&o.eligible!==null&&o.minutes!==null;
 const quality=n>0&&o.eligible>0&&o.correct!==null;
 return {capacity:{observed:effort?(o.eligible*b.minutes-o.minutes)/60:null,attributed:effort&&o.comparatorMinutes!==null?(o.eligible*o.comparatorMinutes-o.minutes)/60:null},quality:{observed:quality?100*o.correct/o.eligible-b.correct:null,attributed:quality&&o.comparatorCorrect!==null?100*o.correct/o.eligible-o.comparatorCorrect:null},cash:{observed:o.observedBenefits!==null&&o.observedExpenses!==null?o.observedBenefits-o.observedExpenses:null,attributed:o.attributedBenefits!==null&&o.attributedExpenses!==null?o.attributedBenefits-o.attributedExpenses:null}};
}

function wbReplay(events){
 wbNeed(Array.isArray(events)&&events.length<=20000,"Invalid workspace journal");
 const projects=new Map();
 for(const e of events){
  wbNeed(e&&typeof e==="object"&&typeof e.id==="string"&&/^P[1-9][0-9]{0,5}$/.test(e.id),"Invalid project identifier");
  if(e.type==="ADD"){
   wbNeed(!projects.has(e.id)&&projects.size<50,"Duplicate project or portfolio limit");
   wbNeed(["Synthetic","User-supplied"].includes(e.mode),"Specify source mode");
   const d=wbValidateDraft(e.draft);projects.set(e.id,{id:e.id,mode:e.mode,draft:d,approval:null,periods:{},actions:{}});continue;
  }
  const p=projects.get(e.id);wbNeed(p,"Unknown project");
  if(e.type==="APPROVE"){
   wbNeed(!p.approval,"Original approval is frozen; create a new project/version instead");
   p.approval={owner:wbText(e.owner,"Accountable benefit owner"),ref:wbText(e.ref,"Approval reference"),date:wbText(e.date,"Approval date",10)};
   wbNeed(/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&!Number.isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().slice(0,10)===e.date,"Invalid approval date");continue;
  }
  wbNeed(p.approval,"Record approval before reporting");
  const n=wbNumber(e.period,"Period",0,p.draft.periods.length,true);
  const row=p.periods[n]||(p.periods[n]={reforecasts:[],observation:null,verified:{},revision:0});
  if(e.type==="REFORECAST"){
   wbNeed(!row.observation,"Reforecast must be entered before the first observation; original retained");
   const val={capacity:wbOptional(e.values?.capacity,"Reforecast capacity"),quality:wbOptional(e.values?.quality,"Reforecast quality",-100,100),cash:wbOptional(e.values?.cash,"Reforecast cash")};
   if(n===0)wbNeed(val.capacity===null&&val.quality===null,"Month zero is cash only");
   wbNeed(Object.values(val).some(v=>v!==null),"Enter at least one reforecast");
   row.reforecasts.push({values:val,owner:wbText(e.owner,"Reforecast owner"),ref:wbText(e.ref,"Reforecast reference")});continue;
  }
  if(e.type==="OBSERVE"){
   row.observation=wbObs(p,n,e.values);row.verified={};row.revision++;continue;
  }
  if(e.type==="VERIFY"){
   wbNeed(["capacity","quality","cash"].includes(e.metric),"Unknown metric");const o=row.observation;
   const v=wbMetrics(p,n,o)[e.metric].attributed;
   wbNeed(o&&v!==null,"No attributable result to review");
   wbNeed(o.observationRef&&o.attributionRef&&(e.metric==="cash"?o.financeRef:o.comparatorRef),"Missing observation, attribution or required comparator/finance evidence");
   row.verified[e.metric]={value:v,reviewer:wbText(e.reviewer,"Designated reviewer"),ref:wbText(e.ref,"Verification reference"),revision:row.revision};continue;
  }
  if(e.type==="ACTION"){
   wbNeed(["Open","Closed"].includes(e.status),"Invalid action status");
   p.actions[n]={owner:wbText(e.owner,"Action owner"),action:wbText(e.action,"Action",500),due:wbText(e.due,"Due date",10),status:e.status};wbNeed(/^\d{4}-\d{2}-\d{2}$/.test(e.due)&&!Number.isNaN(Date.parse(e.due))&&new Date(e.due).toISOString().slice(0,10)===e.due,"Invalid due date");continue;
  }
  throw Error("Unknown journal event");
 }
 return [...projects.values()];
}

function wbSummary(p,through){
 wbNumber(through,"Reporting cutoff",0,p.draft.periods.length,true);
 const rows=[];for(let n=0;n<=through;n++){
  const original=wbOriginal(p,n),r=p.periods[n]||{},metrics=wbMetrics(p,n,r.observation);
  rows.push({n,original,reforecast:r.reforecasts?.at(-1)?.values||{},metrics,verified:r.verified||{},gate:r.observation?.gate||"Open",revision:r.revision||0,action:p.actions[n]||null});
 }
 const sum=(list,fn)=>list.reduce((a,b)=>a+fn(b),0);
 const capacity=rows.filter(r=>r.n>0),cv=capacity.filter(r=>r.verified.capacity),cash=rows.filter(r=>r.verified.cash);
 return {rows,capacityPlan:sum(capacity,r=>r.original.capacity),capacityVerified:cv.length?sum(cv,r=>r.verified.capacity.value):null,capacityCoverage:cv.length+"/"+capacity.length,cashPlan:sum(rows,r=>r.original.cash),cashVerified:cash.length===rows.length?sum(cash,r=>r.verified.cash.value):null,cashPartial:cash.length?sum(cash,r=>r.verified.cash.value):null,cashCoverage:cash.length+"/"+rows.length,qualityCoverage:capacity.filter(r=>r.verified.quality).length+"/"+capacity.length,gates:rows.filter(r=>r.n>0&&r.gate!=="Pass").length,actions:Object.values(p.actions).filter(a=>a.status==="Open").length};
}

function wbEmptyObservation(){return {eligible:null,assisted:null,minutes:null,correct:null,comparatorMinutes:null,comparatorCorrect:null,observedBenefits:null,observedExpenses:null,attributedBenefits:null,attributedExpenses:null,labourCash:null,observationRef:"",comparatorRef:"",attributionRef:"",financeRef:"",gate:"Open"};}

function wbExample(){
 const id="P1",draft=wbDraft(detailedSample()),events=[{type:"ADD",id,mode:"Synthetic",draft},{type:"APPROVE",id,owner:"SIM operations owner",ref:"SIM-APPROVAL-01",date:"2026-07-01"}];
 const obs=(period,values)=>events.push({type:"OBSERVE",id,period,values:{...wbEmptyObservation(),observationRef:"SIM-OBS-"+period,comparatorRef:"SIM-CMP-"+period,attributionRef:"SIM-ATTR-"+period,financeRef:"SIM-FIN-"+period,...values}});
 const review=(period,metric)=>events.push({type:"VERIFY",id,period,metric,reviewer:metric==="cash"?"SIM finance reviewer":"SIM quality/operations reviewer",ref:"SIM-REVIEW-"+period+"-"+metric});
 obs(0,{observedBenefits:0,attributedBenefits:0,labourCash:0,observedExpenses:6200,attributedExpenses:6200});review(0,"cash");
 events.push({type:"REFORECAST",id,period:1,values:{capacity:18,quality:1,cash:-650},owner:"SIM operations owner",ref:"SIM-REFORECAST-01"});
 obs(1,{eligible:800,assisted:200,minutes:9600,correct:718,comparatorMinutes:12,comparatorCorrect:89.5,observedBenefits:0,observedExpenses:650,attributedBenefits:0,attributedExpenses:650,labourCash:0,gate:"Pass"});review(1,"capacity");review(1,"cash");
 obs(2,{eligible:1000,assisted:500,minutes:10000,correct:920,comparatorMinutes:12,comparatorCorrect:89.5,observedBenefits:400,observedExpenses:700,attributedBenefits:320,attributedExpenses:700,labourCash:320,gate:"Pass"});review(2,"capacity");review(2,"quality");review(2,"cash");
 events.push({type:"REFORECAST",id,period:3,values:{capacity:60,quality:3,cash:-100},owner:"SIM operations owner",ref:"SIM-REFORECAST-03"});
 obs(3,{eligible:1200,assisted:900,minutes:9600,correct:1128,comparatorMinutes:11,comparatorCorrect:91,observedBenefits:600,observedExpenses:750,attributedBenefits:480,attributedExpenses:750,labourCash:480,financeRef:"",gate:"Open"});review(3,"capacity");review(3,"quality");
 events.push({type:"ACTION",id,period:3,owner:"SIM finance owner",action:"Reconcile payroll displacement and obtain local control sign-off",due:"2026-10-15",status:"Open"});
 return events;
}

function wbTests(){
 const results=[];function test(name,fn){try{fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});}}const eq=(a,b)=>wbNeed(a===b,a+" != "+b),near=(a,b)=>wbNeed(wbEqual(a,b),a+" != "+b),reject=fn=>{let bad=false;try{fn();}catch{bad=true;}wbNeed(bad,"Expected rejection");};
 test("Exact Studio draft accepted and setup reconciled",()=>near(wbValidateDraft(wbDraft(detailedSample())).upfront_cash_expense,6000));
 test("Tampered forecast rejected",()=>{let d=wbDraft(detailedSample());d.periods[0].net_cash+=1;reject(()=>wbValidateDraft(d));});
 test("Non-USD and legacy drafts rejected",()=>{let d=wbDraft(detailedSample());d.currency="INR";reject(()=>wbValidateDraft(d));d.currency="USD";d.schema="agentic-transition-draft-forecast-v2";reject(()=>wbValidateDraft(d));});
 test("Sample verified zero differs from missing",()=>{let p=wbReplay(wbExample())[0];eq(p.periods[1].verified.capacity.value,0);eq(p.periods[1].verified.quality,undefined);});
 test("Adjusted comparator removes unrelated capacity gain",()=>{let p=wbReplay(wbExample())[0],r=wbMetrics(p,3,p.periods[3].observation);near(r.capacity.observed,80);near(r.capacity.attributed,60);near(r.quality.observed,4.5);near(r.quality.attributed,3);});
 test("Incomplete cash never shown as fully verified",()=>{let s=wbSummary(wbReplay(wbExample())[0],3);eq(s.cashVerified,null);near(s.cashPartial,-7230);eq(s.cashCoverage,"3/4");});
 test("Verified negative net cash retained",()=>near(wbReplay(wbExample())[0].periods[2].verified.cash.value,-380));
 test("Approval required and frozen",()=>{let a=wbExample();reject(()=>wbReplay([a[0],a[2]]));reject(()=>wbReplay([...a,a[1]]));});
 test("Retrospective reforecast rejected",()=>{let a=wbExample();reject(()=>wbReplay([...a,{type:"REFORECAST",id:"P1",period:3,values:{capacity:99,quality:null,cash:null},owner:"X",ref:"Y"}]));});
 test("Correction invalidates old verification",()=>{let a=wbExample(),p=wbReplay(a)[0];a.push({type:"OBSERVE",id:"P1",period:2,values:{...p.periods[2].observation,minutes:11000}});let r=wbReplay(a)[0].periods[2];eq(Object.keys(r.verified).length,0);eq(r.revision,2);});
 test("Missing finance reference blocks cash verification",()=>{let a=wbExample();reject(()=>wbReplay([...a,{type:"VERIFY",id:"P1",period:3,metric:"cash",reviewer:"X",ref:"Y"}]));});
 test("Invalid denominators and negative cash components rejected",()=>{let p=wbReplay(wbExample())[0],v=p.periods[1].observation;for(const patch of [{correct:801},{assisted:801},{observedExpenses:-1},{labourCash:1}])reject(()=>wbObs(p,1,{...v,...patch}));});
 test("Zero eligible cases gives undefined quality",()=>{let p=wbReplay(wbExample())[0],o=wbObs(p,1,{...wbEmptyObservation(),eligible:0,assisted:0,correct:0,minutes:0,comparatorMinutes:12,comparatorCorrect:89.5});eq(wbMetrics(p,1,o).quality.attributed,null);});
 test("Setup is included once at month zero",()=>{let p=wbReplay(wbExample())[0];near(wbOriginal(p,0).cash,-6000);near(wbSummary(p,0).cashVerified,-6200);});
 test("Original forecasts survive revisions",()=>{let p=wbReplay(wbExample())[0];near(wbOriginal(p,3).capacity,67.33333333333333);near(p.periods[3].reforecasts[0].values.capacity,60);});
 test("Complete cash coverage is required through cutoff",()=>{let s=wbSummary(wbReplay(wbExample())[0],2);near(s.cashVerified,-7230);eq(s.cashCoverage,"3/3");});
 test("Portfolio projects remain independent",()=>{let a=wbExample(),p=wbReplay([...a,{...a[0],id:"P2",mode:"User-supplied"}]);eq(p.length,2);eq(p[1].approval,null);eq(p[0].periods[3].verified.capacity.value,60);});
 test("Journal replay survives JSON round trip",()=>eq(JSON.stringify(wbReplay(wbExample())),JSON.stringify(wbReplay(wbCopy(wbExample())))));
 return results;
}
