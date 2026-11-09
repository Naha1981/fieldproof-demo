const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(new URL('../index.html', `file://${__filename}`), 'utf8');
const begin = html.indexOf('function analyse(');
const end = html.indexOf('\nconst ORIGINAL', begin);
assert(begin >= 0 && end > begin, 'FieldProof parser source not found');
const context = {};
vm.createContext(context);
vm.runInContext(html.slice(begin, end), context);
const text = `Site: Synthetic regression farm (fictional)
GPS -29.1180 26.2140
Casing 165 mm PVC to 12 m
Static water level 18.4 m below top of casing
Pump test 22/09/2026, start 08:00, pump set at 80 m, start rate 3.5 L/s
0 18.4
240 54.3
Stopped 12:00
Recovery:
30 18.4
Technician: Synthetic regression`;
const result = context.analyse(text);
assert.equal(result.ev.borehole, null);
assert(result.flags.some(flag => flag.id === 'bhid'), 'Missing borehole must be flagged');
assert.equal(result.calc.final.drawdown, 35.9);
assert(result.flags.every(flag => flag.lines.every(line => Number.isInteger(line))), 'Source references must not contain null values');
console.log('PASS: missing borehole does not crash analysis or retain old borehole identity');
