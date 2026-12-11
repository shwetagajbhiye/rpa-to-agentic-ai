// Real Chromium acceptance check. Requires playwright and pdfinfo.
const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const { pathToFileURL }=require("node:url");
const path=require("node:path");
const fs=require("node:fs");
const os=require("node:os");
const {execFileSync}=require("node:child_process");
(async()=>{
 const browser=await chromium.launch({headless:true});
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"calculator-"));
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>d.accept());
 await page.goto(pathToFileURL(path.join(__dirname,"index.html")).href);
 await page.locator("#results").waitFor({state:"visible"});
 assert.match(await page.locator("#results").innerText(),/13,798\.40/);
 assert.match(await page.locator("#reportBody").innerText(),/0\.068/);
 await page.locator("#lock").click();await page.locator("#pilotExample").click();
 assert.match(await page.locator("#pilotResults").innerText(),/93\.3/);
 assert.match(await page.locator("#reportBody").innerText(),/finance pending/);
 await page.locator("#p-financeRef").fill("SIM-FIN");await page.locator("#p-finance").selectOption("Accepted");
 assert.match(await page.locator("#reportBody").innerText(),/local finance acceptance/);
 await page.locator("#p-expenses").fill("2200");
 assert.equal(await page.locator("#p-finance").inputValue(),"Pending");
 await page.locator("#p-expenses").fill("2100");
 const dl=page.waitForEvent("download");await page.locator("#save").click();const download=await dl;
 const saved=path.join(temp,"case.json");await download.saveAs(saved);
 const json=JSON.parse(fs.readFileSync(saved,"utf8"));assert.equal(json.locked,true);assert.equal(json.pilot.expenses,2100);
 await page.locator("#blank").click();assert.equal(await page.locator("#report").isVisible(),false);
 await page.locator("#load").click().catch(()=>{});
 await page.locator("#file").setInputFiles(saved);await page.locator("#report").waitFor({state:"visible"});
 assert.match(await page.locator("#reportBody").innerText(),/Pilot checkpoint/);
 await page.locator("#tests").click();assert.match(await page.locator("#testResults").innerText(),/14\/14/);
 const pdf=path.join(temp,"executive-summary.pdf");
 await page.pdf({path:pdf,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync("pdfinfo",[pdf],{encoding:"utf8"});
 assert.match(info,/^Pages:\s+1\s*$/m,"Sample executive summary must print on one page");
 console.log("PASS: desktop calculation, pilot controls, actual download/import, one-page A4 sample print");
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({media:"screen"});
 const widths=await page.evaluate(()=>({body:document.documentElement.scrollWidth,view:innerWidth}));
 assert.ok(widths.body<=widths.view+1,"Unexpected horizontal page overflow: "+JSON.stringify(widths));
 assert.equal(await page.locator("#report").isVisible(),true);
 assert.deepEqual(errors,[]);
 console.log("PASS: mobile-width layout and no uncaught browser errors");
 }finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
