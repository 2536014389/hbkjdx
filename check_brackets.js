const fs = require('fs');
const html = fs.readFileSync('C:\\Users\\Administrator\\.openclaw-autoclaw\\agents\\agent-elky\\workspace\\hebust-admission-predictor\\index.html', 'utf8');

const ssi = html.lastIndexOf('<script>');
const sei = html.lastIndexOf('</script>');
const js = html.substring(ssi + 8, sei);

let depth = 0;
let i = 0;
while (i < js.length) {
  const ch = js[i];
  if (ch === '/' && js[i+1] === '/') { i = js.indexOf('\n', i) + 1; continue; }
  if (ch === '/' && js[i+1] === '*') { i = js.indexOf('*/', i) + 2; continue; }
  if (ch === "'" || ch === '"' || ch === '`') {
    const q = ch; i++;
    while (i < js.length && js[i] !== q) {
      if (js[i] === '\\') i++;
      i++;
    }
    continue;
  }
  // regex skip
  if (ch === '/' && i > 0 && /[=(,!?:;[\]{]/.test(js[i-1] || '')) {
    i++;
    while (i < js.length && js[i] !== '/') { if (js[i] === '\\') i++; i++; }
    continue;
  }
  if (ch === '{') depth++;
  if (ch === '}') depth--;
  i++;
}
console.log('Bracket depth:', depth, '(should be 0)');
console.log(depth === 0 ? 'ALL GOOD' : 'ISSUE FOUND');
