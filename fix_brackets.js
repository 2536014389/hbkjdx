const fs = require('fs');

const htmlPath = 'C:\\Users\\Administrator\\.openclaw-autoclaw\\agents\\agent-elky\\workspace\\hebust-admission-predictor\\index.html';

let html = fs.readFileSync(htmlPath, 'utf8');

// Find the issue: we need to add (function(){ before const base=
// Current: ...const A={};\n\nconst base={...
// Should be: ...const A={};\n(function(){\nconst base={...
const oldText = 'const A={};\n\nconst base={';
const newText = 'const A={};\n(function(){\nconst base={';

html = html.replace(oldText, newText);

fs.writeFileSync(htmlPath, html, 'utf8');

// Verify
const verify = fs.readFileSync(htmlPath, 'utf8');
console.log('Has correct structure:', verify.includes('const A={};\n(function(){\nconst base={'));

// Check brackets again
const scriptStart = verify.lastIndexOf('<script>');
const scriptEnd = verify.lastIndexOf('</script>');
const js = verify.substring(scriptStart + 8, scriptEnd);
let depth = 0;
let minDepth = 0;
for (let i = 0; i < js.length; i++) {
  const ch = js[i];
  // Skip strings and comments
  if (ch === "'" || ch === '"' || ch === '`') {
    const quote = ch;
    i++;
    while (i < js.length && js[i] !== quote) {
      if (js[i] === '\\') i++;
      i++;
    }
    continue;
  }
  if (ch === '/' && i + 1 < js.length) {
    if (js[i+1] === '/') { i = js.indexOf('\n', i); continue; }
    if (js[i+1] === '*') { i = js.indexOf('*/', i) + 1; continue; }
  }
  if (ch === '{') depth++;
  if (ch === '}') depth--;
  if (depth < minDepth) minDepth = depth;
}
console.log('Final bracket depth:', depth, '(should be 0)');
console.log('Min bracket depth:', minDepth);
