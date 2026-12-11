// Run with Node.js 20+: node docs/benefits-tracker/verify.cjs
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const read=p=>fs.readFileSync(path.join(__dirname,p),"utf8");
const studio=read("../business-case-calculator/engine.js"),studioHtml=read("../business-case-calculator/advanced.html"),workbench=read("engine.js"),html=read("index.html");
const scripts=h=>[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
assert.equal(scripts(html).length,3);
assert.ok(scripts(html)[0].includes(studio));
assert.ok(scripts(html)[1].includes(workbench));
assert.ok(scripts(studioHtml)[0].includes(studio));
const engine=new Function(studio+"\n"+workbench+"\nreturn {wbTests,wbReplay,wbSummary};")();
const tests=engine.wbTests();for(const t of tests)console.log((t.pass?"PASS ":"FAIL ")+t.name+(t.error?": "+t.error:""));assert.ok(tests.every(t=>t.pass));
function environment(){
 const elements={};let captured=null;
 function el(id){return elements[id]??(elements[id]={innerHTML:"",textContent:"",value:"",disabled:false,files:[],classList:{add(){},remove(){}},querySelector(){return el(id+"-child");},addEventListener(k,f){this[k]=f;},click(){}});}
 const doc={getElementById:el,addEventListener(k,f){this[k]=f;},createElement(){return {click(){}}}};
 class BlobStub{constructor(parts){captured=parts.join("");}}
 return {el,doc,BlobStub,URLStub:{createObjectURL(){return "blob:stub";},revokeObjectURL(){}},getCaptured:()=>captured};
}
async function main(){
 const s=environment(),w=environment(),params=["document","window","confirm","Blob","URL","setTimeout"];
 const studioUI=new Function(...params,scripts(studioHtml).join("\n")+"\nreturn {state:()=>state};")(s.doc,{print(){}},()=>true,s.BlobStub,s.URLStub,()=>{});
 s.el("forecast").onclick();
 const draft=JSON.parse(s.getCaptured());assert.equal(draft.schema,"agentic-transition-draft-forecast-v3");
 const ui=new Function(...params,scripts(html).join("\n")+"\nreturn {get:()=>({events,projects,selected,cutoff,period}),append};")(w.doc,{print(){}},()=>true,w.BlobStub,w.URLStub,()=>{});
 assert.ok(w.el("metrics").innerHTML.includes("Incomplete"));
 assert.ok(w.el("chart").innerHTML.includes("<svg"));assert.ok(w.el("volumeTable").innerHTML.includes("Actual adoption"));
 w.el("empty").onclick();assert.equal(ui.get().projects.length,0);
 w.el("draftImport").onclick();w.el("file").files=[{size:s.getCaptured().length,text:async()=>s.getCaptured()}];await w.el("file").onchange();
 assert.equal(ui.get().projects.length,1);assert.equal(ui.get().projects[0].approval,null);
 assert.equal(ui.get().projects[0].draft.upfront_cash_expense,6000);
 w.el("approveOwner").value="Synthetic owner";w.el("approveRef").value="SIM-APPROVAL";w.el("approveDate").value="2026-07-01";w.el("approve").onclick();assert.equal(ui.get().projects[0].approval.ref,"SIM-APPROVAL");
 w.el("loadSample").onclick();assert.equal(ui.get().projects[0].periods[1].verified.capacity.value,0);
 w.el("journalExport").onclick();const saved=w.getCaptured();assert.equal(JSON.parse(saved).schema,"agentic-transition-benefits-journal-v1");
 w.el("empty").onclick();w.el("journalImport").onclick();w.el("file").files=[{size:saved.length,text:async()=>saved}];await w.el("file").onchange();
 assert.equal(ui.get().projects[0].periods[3].verified.cash,undefined);assert.equal(ui.get().projects[0].periods[3].verified.capacity.value,60);
 w.el("csvExport").onclick();assert.ok(w.getCaptured().includes("locally_verified"));assert.ok(w.getCaptured().includes("USD"));
 w.el("selftest").onclick();assert.ok(w.el("testresults").innerHTML.includes(tests.length+"/"+tests.length));
 console.log(tests.length+" engine checks passed; Studio export, forecast import, approval, journal export/import and CSV report smoke checks passed.");
 console.log("Simulated DOM and downloads only; real browser rendering, CSP, accessibility and file behavior remain unverified.");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
