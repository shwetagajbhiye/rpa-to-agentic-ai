function quickSample(){return {schema:"agentic-transition-quick-v1",currency:"USD",source:"Fictional sample",name:"Order exception investigation",current:"Manual",proposed:"Hybrid RPA + AI",problem:"Planners collect order and shipment evidence manually.",solution:"Deterministic retrieval and validation, bounded AI interpretation and planner review.",volume:1000,baselineMinutes:12,assistedMinutes:6.95,coverage:80,labour:30,setup:6000,futureFixed:600,currentFixed:0,variable:0.068,currentVariable:0,ramp:3,horizon:12,cashPercent:0,cashRate:40,extraRate:0,baselineCorrect:89.5,assistedCorrect:94.825,loss:20,evidence:"Fictional planning assumptions; replace with a time study, reviewed cases and supplier quotes.",gate:"Open",risks:"Integration reliability, review effort, adoption and evidence quality.",decision:"Approve a bounded pilot to validate effort, quality and costs before considering rollout."};}

function quickBlank(){const q=quickSample();for(const k of ["volume","baselineMinutes","assistedMinutes","coverage","labour","setup","futureFixed","currentFixed","variable","currentVariable","cashRate","extraRate","baselineCorrect","assistedCorrect","loss"])q[k]=null;return {...q,source:"User estimate",name:"",problem:"",solution:"",evidence:"",risks:"",decision:"",cashPercent:0};}

function qAssert(ok,msg){if(!ok)throw Error(msg);}

function qNumber(v,k,min=0,max=1e12,integer=false){qAssert(typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max&&(!integer||Number.isInteger(v)),"Enter valid "+k);return v;}

function qText(v,k,max=500,required=true){qAssert(typeof v==="string"&&v.length<=max&&(!required||v.trim()),"Enter "+k);return v;}

function qOptional(v,k,min=0,max=1e12,integer=false){return v===null?null:qNumber(v,k,min,max,integer);}

function quickCalc(q){
 qAssert(q&&q.schema==="agentic-transition-quick-v1"&&q.currency==="USD","Unsupported USD case");
 qText(q.name,"process name",100);for(const k of ["current","proposed","source"])qText(q[k],k,100);
 qAssert(["Fictional sample","User estimate"].includes(q.source),"Invalid case source");
 qAssert(["Manual","Traditional RPA","AI copilot","Hybrid RPA + AI","Agentic AI","Other"].includes(q.current)&&["Manual","Traditional RPA","AI copilot","Hybrid RPA + AI","Agentic AI","Other"].includes(q.proposed),"Invalid approach");
 for(const k of ["problem","solution","evidence","risks","decision"])qText(q[k],k,500,false);
 qAssert(["Open","Pass","Fail"].includes(q.gate),"Invalid control status");
 qNumber(q.volume,"monthly cases",0,1e9,true);qNumber(q.coverage,"coverage",0,100);qNumber(q.cashPercent,"cash conversion",0,100);
 qNumber(q.ramp,"ramp months",0,60,true);qNumber(q.horizon,"horizon",1,60,true);
 for(const k of ["baselineMinutes","assistedMinutes"])qNumber(q[k],k,0,10080);
 for(const k of ["labour","setup","futureFixed","currentFixed","variable","currentVariable","cashRate","extraRate"])qNumber(q[k],k);
 const b=qOptional(q.baselineCorrect,"baseline correctness",0,100),a=qOptional(q.assistedCorrect,"assisted correctness",0,100),loss=qOptional(q.loss,"residual loss");
 qAssert((b===null)===(a===null),"Enter both correctness rates or leave both unknown");
 qAssert(loss===null||b!==null,"Residual loss requires both correctness rates");
 const quality=b!==null,lossIncluded=loss!==null&&quality;
 const s={project:q.name,volume:q.volume,growth:0,horizon:q.horizon,discount:0,labour:q.labour,baseline:{minutes:q.baselineMinutes,correct:b??100,loss:loss??0,variable:q.currentVariable,fixed:q.currentFixed}};
 const o={name:q.proposed,gate:q.gate,evidence:q.source==="Fictional sample"?"Illustrative":"Estimated",setup:q.setup,fixed:q.futureFixed,adoption:q.coverage,ramp:q.ramp,cashPercent:q.cashPercent,cashRate:q.cashRate,extraLabourRate:q.extraRate,margin:0,calls:0,input:0,cached:0,output:0,inputPrice:0,cachedPrice:0,outputPrice:0,tools:0,otherVariable:q.variable,paths:[{share:100,minutes:q.assistedMinutes,correct:a??100,loss:loss??0}]};
 const r=project(s,o);
 const labourValue=r.released*q.labour,cashLabour=r.displaced*q.cashRate,techChange=r.parts.model+r.parts.tools+r.parts.other+r.parts.fixed-(q.currentFixed*q.horizon+q.currentVariable*r.eligible);
 const nonLabourCash=r.cash-cashLabour;
 const potential=r.rows.reduce((sum,m)=>sum+Math.max(0,m.hours)*q.cashRate,0);
 const conversionNeeded=nonLabourCash>=0?0:potential>0?-nonLabourCash/potential*100:null;
 return {...r,quality:quality?r.correctRate:null,lossIncluded,qualityKnown:quality,labourValue,cashLabour,techChange,conversionNeeded,economicPercent:r.baselineTco?r.economicAdvantage/r.baselineTco*100:null};
}

function quickPilotBlank(){return {months:3,eligible:null,assisted:null,minutes:null,comparatorMinutes:null,correct:null,comparatorCorrect:null,setup:null,benefits:null,expenses:null,finance:"Pending",financeRef:"",observationRef:"",comparatorRef:"",gate:"Open",action:""};}

function quickPilotSample(){return {...quickPilotBlank(),months:3,eligible:3000,assisted:1600,minutes:29200,comparatorMinutes:11.6,correct:2766,comparatorCorrect:90.1,setup:6200,benefits:800,expenses:2100,finance:"Pending",observationRef:"SIM-OBS-M1-M3",comparatorRef:"SIM-CMP-M1-M3",gate:"Open",action:"Investigate the capacity shortfall, reconcile finance evidence and close the mandatory controls."};}

function quickPilot(q,p){
 const r=quickCalc(q);
 qNumber(p.months,"pilot months",1,q.horizon,true);
 for(const k of ["eligible","assisted","correct"])qOptional(p[k],k,0,1e12,true);
 for(const k of ["minutes","setup","benefits","expenses"])qOptional(p[k],k);
 qOptional(p.comparatorMinutes,"adjusted baseline minutes",0,10080);qOptional(p.comparatorCorrect,"adjusted baseline correctness",0,100);
 for(const k of ["observationRef","comparatorRef","financeRef","action"])qText(p[k],k,500,false);
 qAssert(["Pending","Accepted"].includes(p.finance),"Invalid finance status");qAssert(["Open","Pass","Fail"].includes(p.gate),"Invalid pilot control status");
 if(p.assisted!==null||p.correct!==null||p.minutes!==null)qAssert(p.eligible!==null,"Enter actual eligible cases");
 if(p.assisted!==null)qAssert(p.assisted<=p.eligible,"Assisted cases exceed eligible");
 if(p.correct!==null)qAssert(p.correct<=p.eligible,"Correct cases exceed eligible");
 if(p.eligible===0)qAssert(p.minutes===null||p.minutes===0,"Zero cases cannot have case minutes");
 const rows=r.rows.slice(0,p.months),sum=k=>rows.reduce((v,m)=>v+m[k],0),v=sum("volume"),planCapacity=sum("hours"),planCash=sum("cash")-q.setup;
 const observed=p.eligible!==null&&p.minutes!==null?(p.eligible*q.baselineMinutes-p.minutes)/60:null;
 const attributed=observed!==null&&p.comparatorMinutes!==null&&p.observationRef.trim()&&p.comparatorRef.trim()?(p.eligible*p.comparatorMinutes-p.minutes)/60:null;
 const observedQuality=q.baselineCorrect!==null&&p.eligible>0&&p.correct!==null?100*p.correct/p.eligible-q.baselineCorrect:null;
 const attributedQuality=observedQuality!==null&&p.comparatorCorrect!==null&&p.observationRef.trim()&&p.comparatorRef.trim()?100*p.correct/p.eligible-p.comparatorCorrect:null;
 const cash=[p.setup,p.benefits,p.expenses].every(x=>x!==null)?p.benefits-p.expenses-p.setup:null;
 const accepted=p.finance==="Accepted";qAssert(!accepted||(cash!==null&&p.financeRef.trim()&&p.observationRef.trim()),"Finance acceptance requires complete cash amounts and evidence references");
 return {planVolume:v,planAdoption:v?rows.reduce((s,m)=>s+m.volume*m.adoption/100,0)/v*100:null,planCapacity,planCash,planQuality:r.qualityKnown&&v?sum("correct")/v*100-q.baselineCorrect:null,actualAdoption:p.eligible>0&&p.assisted!==null?p.assisted/p.eligible*100:null,observed,attributed,observedQuality,attributedQuality,cash,acceptedCash:accepted?cash:null,capacityVariance:attributed===null?null:attributed-planCapacity,cashVariance:accepted?cash-planCash:null};
}

function quickTests(){
 const t=[];const near=(a,b)=>qAssert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+" != "+b),eq=(a,b)=>qAssert(a===b,a+" != "+b),reject=f=>{let ok=false;try{f()}catch{ok=true}qAssert(ok,"Expected rejection")};function test(name,f){try{f();t.push({name,pass:true})}catch(e){t.push({name,pass:false,error:e.message})}}
 test("Quick sample reconciles to reviewed advanced hybrid",()=>{const a=quickCalc(quickSample()),b=detailedCalculate(detailedSample())[2];for(const k of ["tco","baselineTco","economicAdvantage","cash","released","correctRate","parity"])near(a[k],b[k]);});
 test("Zero coverage restores baseline quality and effort",()=>{let q=quickSample();q.coverage=0;let r=quickCalc(q);near(r.released,0);near(r.quality,89.5);});
 test("Default cash conversion does not monetize labour",()=>{let r=quickCalc(quickSample());near(r.cash,-13798.4);eq(r.cashLabour,0);});
 test("Cash conversion at 50 percent reconciles",()=>{let q=quickSample();q.cashPercent=50;let r=quickCalc(q);near(r.cash,1014.93333333333);near(r.conversionNeeded,46.5742574257426);});
 test("Blank required fields block calculation",()=>reject(()=>quickCalc(quickBlank())));
 test("Quality can be unknown without invented accuracy",()=>{let q=quickSample();q.baselineCorrect=q.assistedCorrect=q.loss=null;let r=quickCalc(q);eq(r.quality,null);eq(r.lossIncluded,false);near(r.economicAdvantage,8421.6);});
 test("Partial quality inputs and unsupported loss rejected",()=>{let q=quickSample();q.assistedCorrect=null;reject(()=>quickCalc(q));q.baselineCorrect=null;reject(()=>quickCalc(q));});
 test("Cash disadvantage when assisted effort rises",()=>{let q=quickSample();q.assistedMinutes=24;q.extraRate=40;let r=quickCalc(q);qAssert(r.released<0&&r.cash< -13798.4,"Expected added paid effort")});
 test("Zero volume still includes fixed and setup",()=>{let q=quickSample();q.volume=0;let r=quickCalc(q);near(r.cash,-13200);eq(r.costPerCorrect,null);});
 test("Pilot sample separates observed and attributed capacity",()=>{let x=quickPilot(quickSample(),quickPilotSample());near(x.planCapacity,134.6666666667);near(x.observed,113.3333333333);near(x.attributed,93.3333333333);near(x.cash,-7500);near(x.observedQuality,2.7);near(x.attributedQuality,2.1);eq(x.acceptedCash,null);});
 test("Missing observation and comparator reference withholds attribution",()=>{let p=quickPilotSample();p.comparatorRef="";eq(quickPilot(quickSample(),p).attributed,null);});
 test("Finance acceptance requires evidence and all cash inputs",()=>{let p=quickPilotSample();p.finance="Accepted";reject(()=>quickPilot(quickSample(),p));p.financeRef="SIM-FIN";near(quickPilot(quickSample(),p).acceptedCash,-7500);p.setup=null;reject(()=>quickPilot(quickSample(),p));});
 test("Pilot invalid counts and zero-volume quality",()=>{let p=quickPilotSample();p.correct=3001;reject(()=>quickPilot(quickSample(),p));p.eligible=p.assisted=p.correct=p.minutes=0;eq(quickPilot(quickSample(),p).observedQuality,null);});
 test("Unknown cash remains missing, not zero",()=>{let p=quickPilotBlank();eq(quickPilot(quickSample(),p).cash,null);});
 return t;
}
