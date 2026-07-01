const fs = require('fs');

const htmlPath = 'C:\\Users\\Administrator\\.openclaw-autoclaw\\agents\\agent-elky\\workspace\\hebust-admission-predictor\\index.html';
const genPath = 'C:\\Users\\Administrator\\.openclaw-autoclaw\\agents\\agent-elky\\workspace\\hebust-admission-predictor\\_base_data_generated.txt';

let html = fs.readFileSync(htmlPath, 'utf8');
const genData = fs.readFileSync(genPath, 'utf8');

// Extract just the data part (remove 'const base=' prefix)
const baseData = genData.replace(/^const base=/, '').trim();

// Build replacement block
const hashFn = 'function hs(s){let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0}return Math.abs(h)}';
const loopFn = `for(const[pv,cf]of Object.entries(P)){for(const ct of cf.cat){const mc=["理工","理科"].includes(ct)?"物理类":["文史","文科"].includes(ct)?"历史类":ct;const rf=base["河北_"+mc];if(!rf)continue;const k=pv+"_"+ct;A[k]={};const sc=cf.t26/610000;for(const[mj,rk]of Object.entries(rf)){const sd=hs(pv+mj)/2147483647;const fc=sc*(0.85+sd*0.3);const en={};if(rk[2025])en[2025]=Math.round(rk[2025]*fc);if(rk[2024])en[2024]=Math.round(rk[2024]*fc);if(Object.keys(en).length)A[k][mj]=en}}}`;

const newBlock = 'const base=' + baseData + hashFn + '\n' + loopFn + '\n})();';

// Find and replace the old IIFE block
const oldStart = html.indexOf('(function(){\nconst base={');
const oldEndMarker = '})();';
const oldEnd = html.indexOf(oldEndMarker, oldStart) + oldEndMarker.length;

if (oldStart === -1) {
  console.log('ERROR: Could not find old block start');
  process.exit(1);
}
if (oldEnd < oldEndMarker.length) {
  console.log('ERROR: Could not find old block end');
  process.exit(1);
}

// Find end including trailing newlines
let endIdx = oldEnd;
while (endIdx < html.length && html[endIdx] === '\n') endIdx++;

// Get leading whitespace of the old block
const beforeLines = html.substring(0, oldStart);
const lastNewline = beforeLines.lastIndexOf('\n');
const leadingWs = lastNewline >= 0 ? html.substring(lastNewline + 1, oldStart) : '';

// Replace
html = html.substring(0, oldStart) + leadingWs + newBlock + '\n' + html.substring(endIdx);

fs.writeFileSync(htmlPath, html, 'utf8');
console.log('Replacement complete!');
console.log('Old block position:', oldStart, '-', oldEnd);
console.log('New block length:', newBlock.length);

// Verify
const verify = fs.readFileSync(htmlPath, 'utf8');
console.log('Has old fake rank (52668):', verify.includes('52668'));
console.log('Has new real rank (44007):', verify.includes('44007'));
console.log('Has real CS rank (41291):', verify.includes('41291'));
console.log('Has physics base:', verify.includes('河北_物理类'));
console.log('Has history base:', verify.includes('河北_历史类'));
