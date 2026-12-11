// Run from any directory with Node.js 20+; no packages required.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = __dirname;
const engine = fs.readFileSync(path.join(root, 'engine.js'), 'utf8');
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
if (process.argv.includes('--sync')) {
  html = html.replace(/<script>[\s\S]*?<\/script>/, () => '<script>\n' + engine + '\n</script>');
  fs.writeFileSync(htmlPath, html);
}
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(scripts.length, 2);
assert.ok(scripts[0].includes(engine), 'Inline engine must match engine.js; run with --sync');
const api = new Function(engine + '\nreturn {sample,calculate,runTests};')();
const tests = api.runTests();
for (const t of tests) console.log((t.pass ? 'PASS ' : 'FAIL ') + t.name + (t.error ? ': ' + t.error : ''));
assert.ok(tests.every(t => t.pass));
const elements = {};
function el(id) {
  if (!elements[id]) elements[id] = {
    innerHTML: '', textContent: '', disabled: false, value: '', files: [],
    classList: { add() {}, remove() {} },
    querySelector() { return el(id + '-child'); },
    addEventListener(event, fn) { this[event] = fn; }
  };
  return elements[id];
}
const document = {
  getElementById: el,
  addEventListener(event, fn) { this[event] = fn; },
  createElement() { return { click() {} }; }
};
const ui = new Function('document', 'window', 'confirm',
  scripts.join('\n') + '\nreturn {state:()=>state,computed:()=>computed,selected:()=>selected};'
)(document, { print() {} }, () => true);
assert.equal(ui.computed().length, 4);
assert.ok(el('comparison-child').innerHTML.includes('Traditional RPA'));
assert.ok(el('cashchart').innerHTML.includes('<svg'));
assert.ok(el('sensitivity').innerHTML.includes('<svg'));
assert.ok(el('assumptionSnapshot').innerHTML.includes('USD'));
assert.ok(el('assumptionSnapshot').innerHTML.includes('Fallback/unresolved'));
assert.ok(!el('common').innerHTML.includes('data-key="currency"'));
assert.equal(ui.state().version, 2);
document.input({ target: { dataset: { key: 'options.2.adoption' }, type: 'number', value: '0' } });
assert.equal(ui.computed()[2].correctRate, 89.5);
document.input({ target: { dataset: { key: 'options.2.paths.0.share' }, type: 'number', value: '1' } });
assert.equal(ui.computed(), null);
assert.equal(el('export').disabled, true);
el('reset').onclick();
assert.equal(ui.state().options[2].adoption, 80);
el('tabs').click({ target: { dataset: { tab: '0' } } });
assert.equal(ui.selected(), 0);
el('selftest').onclick();
assert.ok(el('testresults').innerHTML.includes(tests.length + '/' + tests.length));
console.log(tests.length + ' calculation checks passed; interface wiring smoke checks passed.');
console.log('The DOM is simulated. This does not verify real browser rendering, file downloads, CSP or accessibility.');
