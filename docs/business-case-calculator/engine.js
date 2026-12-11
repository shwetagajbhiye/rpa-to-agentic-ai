function sample(){
  const path=(share,minutes,correct,loss)=>({share,minutes,correct,loss});
  // Fictional USD planning inputs, not currency conversions or market benchmarks.
  const common={adoption:80,ramp:3,calls:2,input:2500,cached:0,output:500,inputPrice:2,cachedPrice:0.5,outputPrice:8,tools:0.05,otherVariable:0,fixed:600,setup:6000,cashPercent:0,cashRate:40,extraLabourRate:0,margin:0,gate:"Open",evidence:"Illustrative"};
  return {version:2,project:"Order investigation (synthetic USD example)",currency:"USD",volume:1000,growth:0,horizon:12,discount:10,labour:30,fteHours:160,baseline:{minutes:12,correct:89.5,loss:20,variable:0,fixed:0},options:[
    {...common,name:"Traditional RPA",adoption:60,calls:0,tools:0.04,fixed:300,setup:3000,paths:[path(55,0,96,20),path(25,5,95,20),path(20,14,89.5,20)]},
    {...common,name:"AI copilot",adoption:80,calls:1,tools:0.03,fixed:350,setup:2500,paths:[path(0,0,100,20),path(85,8,95,20),path(15,14,89.5,20)]},
    {...common,name:"Hybrid RPA + AI",paths:[path(20,0,95,20),path(65,7,96,20),path(15,16,89.5,20)]},
    {...common,name:"Agentic AI",adoption:85,calls:5,input:6000,output:1000,tools:0.15,fixed:900,setup:10000,paths:[path(40,0,93,30),path(45,8,95,30),path(15,18,89.5,20)]}
  ]};
}

function validate(s){
  function n(v,min,max,key,integer=false){if(typeof v!=="number"||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error("Invalid "+key);}
  function label(v,key){if(typeof v!=="string"||!v.trim()||v.length>100)throw Error("Invalid "+key);}
  function money(v,key){n(v,0,1e12,key);}
  function rate(v,key){n(v,0,100,key);}
  if(!s||s.version!==2)throw Error("Unsupported case schema");
  label(s.project,"project");if(s.currency!=="USD")throw Error("Only USD cases (schema version 2) are supported; do not relabel old currency values.");
  n(s.volume,0,1e9,"monthly volume",true);n(s.growth,-90,200,"annual growth");n(s.horizon,1,60,"horizon",true);n(s.discount,0,100,"discount rate");money(s.labour,"labour rate");n(s.fteHours,1,744,"productive FTE hours");
  const b=s.baseline;n(b.minutes,0,10080,"baseline minutes");rate(b.correct,"baseline correctness");["loss","variable","fixed"].forEach(k=>money(b[k],"baseline "+k));
  if(!Array.isArray(s.options)||s.options.length!==4)throw Error("Four candidate architectures required");
  const names=new Set();for(const o of s.options){label(o.name,"architecture");if(names.has(o.name))throw Error("Duplicate architecture name");names.add(o.name);rate(o.adoption,"adoption");n(o.ramp,0,60,"ramp months",true);["calls","input","cached","output"].forEach(k=>n(o[k],0,1e9,k));["inputPrice","cachedPrice","outputPrice","tools","otherVariable","fixed","setup","cashRate","extraLabourRate","margin"].forEach(k=>money(o[k],k));rate(o.cashPercent,"cash conversion");if(!["Open","Pass","Fail"].includes(o.gate)||!["Illustrative","Estimated","Measured"].includes(o.evidence))throw Error("Invalid evidence or gate status");if(!Array.isArray(o.paths)||o.paths.length!==3)throw Error("Three processing paths required");let sum=0;for(const p of o.paths){rate(p.share,"path share");sum+=p.share;n(p.minutes,0,10080,"path minutes");rate(p.correct,"path correctness");money(p.loss,"residual loss per incorrect outcome");}if(Math.abs(sum-100)>1e-7)throw Error(o.name+": path shares must sum to 100%");}
  return s;
}

function unit(s,o,adoption){
  const b=s.baseline,a=adoption/100;
  const minutes=o.paths.reduce((v,p)=>v+p.share/100*p.minutes,0);
  const correct=o.paths.reduce((v,p)=>v+p.share/100*p.correct/100,0);
  const loss=o.paths.reduce((v,p)=>v+p.share/100*(1-p.correct/100)*p.loss,0);
  const tokens=o.calls*(o.input*o.inputPrice+o.cached*o.cachedPrice+o.output*o.outputPrice)/1e6;
  return {minutes:(1-a)*b.minutes+a*minutes,correct:(1-a)*b.correct/100+a*correct,loss:(1-a)*(1-b.correct/100)*b.loss+a*loss,tokens:a*tokens,tools:a*o.tools,other:(1-a)*b.variable+a*o.otherVariable};
}

function project(s,o){
  const b=s.baseline,baselineUnit=b.minutes*s.labour/60+b.variable+(1-b.correct/100)*b.loss;
  const result={name:o.name,gate:o.gate,evidence:o.evidence,setup:o.setup,rows:[],baselineTco:0,tco:o.setup,cashBenefits:0,cashExpenses:o.setup,npv:-o.setup,cash:-o.setup,eligible:0,correct:0,released:0,displaced:0,parts:{labour:0,model:0,tools:0,other:0,fixed:0,loss:0,setup:o.setup}};
  let lastNegative=o.setup>0?0:-1;
  for(let m=1;m<=s.horizon;m++){
    const volume=Math.round(s.volume*Math.pow(1+s.growth/100,(m-1)/12));
    const adoption=o.adoption*(o.ramp?Math.min(1,m/o.ramp):1);
    const u=unit(s,o,adoption);
    const baseline=volume*baselineUnit+b.fixed,labour=volume*u.minutes*s.labour/60,model=volume*u.tokens,tools=volume*u.tools,other=volume*u.other,loss=volume*u.loss,tech=model+tools+other+o.fixed,baselineTech=volume*b.variable+b.fixed;
    const total=labour+tech+loss,hrs=volume*(b.minutes-u.minutes)/60,displaced=Math.max(0,hrs)*o.cashPercent/100;
    const deltaTech=tech-baselineTech,margin=volume*adoption/100*o.margin,extraLabour=Math.max(0,-hrs)*o.extraLabourRate;
    const benefits=displaced*o.cashRate+Math.max(0,-deltaTech)+margin,expenses=Math.max(0,deltaTech)+extraLabour;
    const cash=benefits-expenses;result.cash+=cash;result.npv+=cash/Math.pow(1+s.discount/100,m/12);
    if(result.cash < -1e-7)lastNegative=m;
    result.baselineTco+=baseline;result.tco+=total;result.cashBenefits+=benefits;result.cashExpenses+=expenses;result.eligible+=volume;result.correct+=volume*u.correct;result.released+=hrs;result.displaced+=displaced;
    for(const [k,v] of Object.entries({labour,model,tools,other,fixed:o.fixed,loss}))result.parts[k]+=v;
    result.rows.push({month:m,volume,adoption,baseline,total,labour,model,tools,other,fixed:o.fixed,loss,correct:volume*u.correct,hours:hrs,displaced,benefits,expenses,cash,cumulative:result.cash});
  }
  const u=unit(s,o,o.adoption),candidateUnit=u.minutes*s.labour/60+u.tokens+u.tools+u.other+u.loss,delta=baselineUnit-candidateUnit,fixed=o.fixed-b.fixed+o.setup/s.horizon;
  result.economicAdvantage=result.baselineTco-result.tco;
  result.roi=result.cashExpenses>0?result.cash/result.cashExpenses*100:null;
  result.payback=lastNegative===s.horizon?null:lastNegative+1;
  result.costPerCorrect=result.correct>0?result.tco/result.correct:null;
  result.correctRate=result.eligible>0?result.correct/result.eligible*100:null;
  result.parity=delta>1e-9?Math.max(0,Math.ceil(fixed/delta-1e-9)):Math.abs(delta)<=1e-9&&fixed<=0?0:null;
  return result;
}

function calculate(s){validate(s);return s.options.map(o=>project(s,o));}

function sensitivity(s,index){
  const base=calculate(s)[index];
  const drivers=[
    ["Starting volume",x=>x.volume=Math.round(x.volume*0.8),x=>x.volume=Math.round(x.volume*1.2)],
    ["Mature adoption",x=>x.options[index].adoption*=0.8,x=>x.options[index].adoption=Math.min(100,x.options[index].adoption*1.2)],
    ["Review effort",x=>x.options[index].paths[1].minutes*=0.8,x=>x.options[index].paths[1].minutes*=1.2],
    ["Token rates",x=>["inputPrice","cachedPrice","outputPrice"].forEach(k=>x.options[index][k]*=0.8),x=>["inputPrice","cachedPrice","outputPrice"].forEach(k=>x.options[index][k]*=1.2)],
    ["Fixed operating cost",x=>x.options[index].fixed*=0.8,x=>x.options[index].fixed*=1.2],
    ["Cash conversion",x=>x.options[index].cashPercent=Math.max(0,x.options[index].cashPercent-20),x=>x.options[index].cashPercent=Math.min(100,x.options[index].cashPercent+20)]
  ];
  return drivers.map(([name,lo,hi])=>{let a=JSON.parse(JSON.stringify(s)),b=JSON.parse(JSON.stringify(s));lo(a);hi(b);try{return {name,low:calculate(a)[index].npv,high:calculate(b)[index].npv,base:base.npv};}catch{return {name,low:null,high:null,base:base.npv};}}).sort((a,b)=>Math.abs((b.high??b.base)-(b.low??b.base))-Math.abs((a.high??a.base)-(a.low??a.base)));
}

function runTests(){
  const results=[];const near=(a,b)=>{if(Math.abs(a-b)>1e-6*Math.max(1,Math.abs(b)))throw Error(a+" != "+b);};const eq=(a,b)=>{if(a!==b)throw Error(a+" != "+b);};
  function test(name,fn){try{fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});}}
  function one(change){const s=sample();s.horizon=1;s.options[0].ramp=0;change(s,s.options[0]);return [s,calculate(s)[0]];}
  test("Zero adoption preserves baseline effort and quality",()=>{const [s,r]=one((s,o)=>o.adoption=0);near(r.released,0);near(r.correctRate,s.baseline.correct);near(r.rows[0].loss,s.volume*(1-s.baseline.correct/100)*s.baseline.loss);near(r.rows[0].model,0);});
  test("Full adoption weights path quality and effort",()=>{const [s,r]=one((s,o)=>{o.adoption=100;o.paths=[{share:50,minutes:0,correct:90,loss:100},{share:30,minutes:10,correct:80,loss:200},{share:20,minutes:20,correct:100,loss:0}];});near(r.correctRate,89);near(r.rows[0].labour,3500);near(r.rows[0].loss,17000);});
  test("Nonadoption retains baseline variable costs",()=>{const [s,r]=one((s,o)=>{s.baseline.variable=2;o.adoption=50;o.otherVariable=6;});near(r.rows[0].other,4000);});
  test("Cached, uncached and output token pricing",()=>{const [s,r]=one((s,o)=>{o.adoption=100;o.calls=2;o.input=1000;o.cached=2000;o.output=500;o.inputPrice=200;o.cachedPrice=50;o.outputPrice=800;});near(r.rows[0].model,1400);});
  test("Shares must add to 100",()=>{let s=sample();s.options[0].paths[0].share=0;let bad=false;try{calculate(s);}catch{bad=true;}eq(bad,true);});
  test("Invalid negative, nonfinite and missing values rejected",()=>{for(const v of [-1,Infinity,NaN,undefined]){let s=sample();s.volume=v;let bad=false;try{calculate(s);}catch{bad=true;}eq(bad,true);}});
  test("Zero volume still incurs fixed and setup",()=>{const [s,r]=one((s,o)=>s.volume=0);near(r.tco,s.options[0].fixed+s.options[0].setup);eq(r.costPerCorrect,null);eq(r.correctRate,null);});
  test("Released capacity does not create cash automatically",()=>{const [s,r]=one((s,o)=>{o.cashPercent=0;o.margin=0;});eq(r.cashBenefits,0);if(r.released<=0)throw Error("Expected released capacity");});
  test("Cash displacement limited to configured fraction",()=>{const [s,r]=one((s,o)=>o.cashPercent=25);near(r.displaced,r.released*.25);near(r.cashBenefits,r.displaced*s.options[0].cashRate);});
  test("Slower process adds cash cost only at entered rate",()=>{const [s,r]=one((s,o)=>{o.adoption=100;o.paths.forEach(p=>p.minutes=24);o.extraLabourRate=500;});near(r.released,-200);near(r.cashExpenses,s.options[0].setup+s.options[0].fixed+1000*s.options[0].tools+100000);});
  test("Cash reconciliation and NPV at zero discount",()=>{let s=sample();s.discount=0;let r=calculate(s)[2];near(r.cash,r.cashBenefits-r.cashExpenses);near(r.npv,r.cash);});
  test("NPV discounts month-end flow",()=>{const [s,r]=one((s,o)=>{s.discount=12;});near(r.npv,-r.setup+r.rows[0].cash/Math.pow(1.12,1/12));});
  test("Ramp affects coverage and model spend",()=>{let s=sample();s.horizon=3;let r=calculate(s)[2];near(r.rows[0].adoption,80/3);near(r.rows[2].adoption,80);near(r.rows[0].model*3,r.rows[2].model);});
  test("Growth changes later volume",()=>{let s=sample();s.growth=100;s.horizon=13;let r=calculate(s)[0];eq(r.rows[12].volume,2000);});
  test("Setup excluded from recurring cash, included once in TCO",()=>{let s=sample();let r=calculate(s)[2];near(r.tco,r.setup+r.rows.reduce((v,m)=>v+m.total,0));near(r.cash,-r.setup+r.rows.reduce((v,m)=>v+m.cash,0));});
  test("Payback after last negative month",()=>{const [s,r]=one((s,o)=>{o.setup=100;o.fixed=0;o.tools=0;o.adoption=100;o.margin=1;});eq(r.payback,1);});
  test("No payback with negative end balance",()=>{let r=calculate(sample())[2];eq(r.payback,null);});
  test("Zero incremental expense produces undefined ROI",()=>{const [s,r]=one((s,o)=>{o.setup=0;o.fixed=0;o.tools=0;o.adoption=0;});eq(r.roi,null);eq(r.payback,0);});
  test("Break-even exact simple boundary",()=>{const [s,r]=one((s,o)=>{s.baseline={minutes:12,correct:100,loss:0,variable:0,fixed:0};o.adoption=100;o.paths=[{share:100,minutes:6,correct:100,loss:0},{share:0,minutes:0,correct:100,loss:0},{share:0,minutes:0,correct:100,loss:0}];o.setup=0;o.fixed=300;o.tools=0;});eq(r.parity,100);});
  test("Zero correct outcomes leaves unit cost undefined",()=>{const [s,r]=one((s,o)=>{o.adoption=100;o.paths.forEach(p=>p.correct=0);});eq(r.costPerCorrect,null);});
  test("Cost composition reconciles with total",()=>{for(const r of calculate(sample()))near(Object.values(r.parts).reduce((a,b)=>a+b,0),r.tco);});
  test("Scenario sensitivity does not mutate inputs",()=>{const s=sample(),before=JSON.stringify(s);eq(sensitivity(s,2).length,6);eq(JSON.stringify(s),before);});
  test("Invalid evidence gate rejected",()=>{let s=sample();s.options[0].gate="Automatic";let bad=false;try{calculate(s);}catch{bad=true;}eq(bad,true);});
  test("USD-only schema rejects legacy and non-USD inputs",()=>{for(const change of [s=>s.version=1,s=>s.currency="INR",s=>s.currency="EUR"]){const s=sample();change(s);let bad=false;try{calculate(s);}catch{bad=true;}eq(bad,true);}});
  test("USD sample baseline hand calculation",()=>{near(calculate(sample())[2].baselineTco,97200);});
  test("USD hybrid mature month independently calculated",()=>{const m=calculate(sample())[2].rows[2];near(m.adoption,80);near(m.labour,3980);near(m.model,14.4);near(m.tools,40);near(m.loss,1248);near(m.total,5882.4);near(m.cash,-654.4);near(m.hours,67.33333333333333);near(m.correct,937.6);});
  test("USD sample annual horizon cost and cash reconcile to separate hand totals",()=>{const r=calculate(sample());const expected=[[71295,-6864],[82375.2,-7043.2],[79406.4,-13798.4],[91165.5,-23137.5]];r.forEach((v,i)=>{near(v.tco,expected[i][0]);near(v.cash,expected[i][1]);});});
  return results;
}

if (typeof module !== 'undefined' && module.exports) module.exports={sample,validate,calculate,sensitivity,runTests};
