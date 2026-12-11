// Node.js 20+, no dependencies. Run from repository root:
// node docs/business-case-calculator/verify-quick.cjs
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const read=name=>fs.readFileSync(path.join(__dirname,name),"utf8");
const core=read("engine.js"),quick=read("quick-engine.js"),html=read("index.html");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
assert.equal(scripts.length,3);
assert.equal(scripts[0],core);assert.equal(scripts[1],quick);
const api=new Function(core+"\n"+quick+"\nreturn {quickTests,extendedTests};")();
const tests=[...api.extendedTests(),...api.quickTests()];
tests.forEach(t=>console.log((t.pass?"PASS ":"FAIL ")+t.name+(t.error?": "+t.error:"")));
assert.ok(tests.every(t=>t.pass));
async function main(){
 const els={};let captured="",prints=0;
 function el(id){return els[id]??(els[id]={innerHTML:"",textContent:"",value:"",disabled:false,files:[],classList:{add(){},remove(){}},click(){}});}
 const doc={getElementById:el,addEventListener(k,f){this[k]=f;},createElement(){return {click(){}}}};
 class BlobStub{constructor(parts){captured=parts.join("");}}
 const ui=new Function("document","window","confirm","Blob","URL","setTimeout",scripts.join("\n")+"\nreturn {get:()=>({q,p,r,pr,locked})};")(doc,{print(){prints++;}},()=>true,BlobStub,{createObjectURL(){return "blob:stub";},revokeObjectURL(){}},()=>{});
 const input=(prefix,key,value,type="number")=>doc.input({target:{dataset:{prefix,key},value:String(value),type}});
 assert.equal(ui.get().r.cash,-13798.399999999996);
 assert.ok(el("reportBody").innerHTML.includes("Decision requested and risks"));
 el("lock").onclick();assert.equal(ui.get().locked,true);
 el("pilotExample").onclick();assert.ok(Math.abs(ui.get().pr.attributed-93.33333333333333)<1e-8);
 assert.equal(ui.get().pr.acceptedCash,null);
 input("q-","volume",2000);assert.equal(ui.get().q.volume,1000);
 input("p-","financeRef","SIM-FIN","text");input("p-","finance","Accepted","select");assert.equal(ui.get().pr.acceptedCash,-7500);
 input("p-","expenses",2200);assert.equal(ui.get().p.finance,"Pending");assert.equal(ui.get().pr.acceptedCash,null);
 input("p-","correct",4000);assert.equal(ui.get().pr,null);assert.equal(el("print").disabled,true);el("print").onclick();assert.equal(prints,0);
 input("p-","correct",2766);el("print").onclick();assert.equal(prints,1);
 el("save").onclick();const saved=captured;assert.equal(JSON.parse(saved).schema,"agentic-transition-developer-case-v1");
 el("blank").onclick();assert.equal(ui.get().r,null);
 el("save").onclick();const draft=captured;
 el("file").files=[{size:draft.length,text:async()=>draft}];await el("file").onchange();assert.equal(ui.get().r,null);
 el("file").files=[{size:saved.length,text:async()=>saved}];await el("file").onchange();assert.equal(ui.get().locked,true);assert.equal(ui.get().p.expenses,2200);
 el("unlock").onclick();assert.equal(ui.get().locked,false);assert.equal(ui.get().p.eligible,null);
 el("sample").onclick();el("tests").onclick();assert.ok(el("testResults").innerHTML.includes("14/14"));
 console.log(tests.length+" core/quick engine tests passed; simplified interface smoke checks passed.");
 console.log("Simulated DOM and downloads; actual browser, accessibility and printed page layout require acceptance testing.");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
