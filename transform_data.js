// 将 hebust_admission_data.json 的真实数据转换为 index.html 需要的 JS 格式
const fs = require('fs');

const dataPath = 'C:\\Users\\Administrator\\.openclaw-autoclaw\\agents\\agent-elky\\workspace\\hebust_admission_data.json';
const outDir = 'C:\\Users\\Administrator\\.openclaw-autoclaw\\agents\\agent-elky\\workspace\\hebust-admission-predictor';

const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

function normalizeMajorName(name) {
  let cleaned = name.replace(/[（(]含[^）)]*[）)]/g, '')
    .replace(/[（(]中外合作办学[）)]/g, '(中外合作)')
    .replace(/\s+/g, '')
    .trim();
  return cleaned;
}

function extractRanks(yearData, categoryKey) {
  const ranks = {};
  if (!yearData || !yearData[categoryKey] || !yearData[categoryKey].majors) return ranks;
  for (const m of yearData[categoryKey].majors) {
    const name = normalizeMajorName(m.major);
    if (m.lowest_rank && m.lowest_rank > 0) ranks[name] = m.lowest_rank;
  }
  return ranks;
}

const hb24 = raw.school_admission_scores['2024']?.hebei;
const hb25 = raw.school_admission_scores['2025']?.hebei;

const phys24 = extractRanks(hb24, 'physics_类');
const phys25 = extractRanks(hb25, 'physics_类');
const hist24 = extractRanks(hb24, 'history_类');
const hist25 = extractRanks(hb25, 'history_类');

function mergeRanks(r24, r25) {
  const result = {};
  const allMajors = new Set([...Object.keys(r24), ...Object.keys(r25)]);
  for (const m of allMajors) {
    const entry = {};
    if (r24[m]) entry['2024'] = r24[m];
    if (r25[m]) entry['2025'] = r25[m];
    if (Object.keys(entry).length > 0) result[m] = entry;
  }
  return result;
}

let physicsBase = mergeRanks(phys24, phys25);
let historyBase = mergeRanks(hist24, hist25);

// Add 地方专项 data
const physSpecial24 = extractRanks(hb24, '地方专项_物理类');
const physSpecial25 = extractRanks(hb25, '地方专项_物理类');
const histSpecial24 = extractRanks(hb24, '地方专项_历史类');
const histSpecial25 = extractRanks(hb25, '地方专项_历史类');

for (const [m, r] of Object.entries(mergeRanks(physSpecial24, physSpecial25))) {
  if (!physicsBase[m]) physicsBase[m] = r;
}
for (const [m, r] of Object.entries(mergeRanks(histSpecial24, histSpecial25))) {
  if (!historyBase[m]) historyBase[m] = r;
}

// Add 预科
if (hb24?.['少数民族预科']?.['物理类']?.lowest_rank) {
  if (!physicsBase['少数民族预科班']) physicsBase['少数民族预科班'] = {};
  physicsBase['少数民族预科班']['2024'] = hb24['少数民族预科']['物理类'].lowest_rank;
}
if (hb25?.['少数民族预科']?.['物理类']?.lowest_rank) {
  if (!physicsBase['少数民族预科班']) physicsBase['少数民族预科班'] = {};
  physicsBase['少数民族预科班']['2025'] = hb25['少数民族预科']['物理类'].lowest_rank;
}
if (hb24?.['少数民族预科']?.['历史类']?.lowest_rank) {
  if (!historyBase['少数民族预科班']) historyBase['少数民族预科班'] = {};
  historyBase['少数民族预科班']['2024'] = hb24['少数民族预科']['历史类'].lowest_rank;
}
if (hb25?.['少数民族预科']?.['历史类']?.lowest_rank) {
  if (!historyBase['少数民族预科班']) historyBase['少数民族预科班'] = {};
  historyBase['少数民族预科班']['2025'] = hb25['少数民族预科']['历史类'].lowest_rank;
}

function sortByRecentRank(obj) {
  const entries = Object.entries(obj);
  entries.sort((a, b) => {
    const ra = a[1]['2025'] || a[1]['2024'] || 999999;
    const rb = b[1]['2025'] || b[1]['2024'] || 999999;
    return ra - rb;
  });
  return Object.fromEntries(entries);
}

const sortedPhysics = sortByRecentRank(physicsBase);
const sortedHistory = sortByRecentRank(historyBase);

function generateBaseJS(name, data) {
  const lines = [];
  lines.push(`'河北_${name}':{`);
  const entries = Object.entries(data);
  entries.forEach(([major, ranks], i) => {
    const rankStr = Object.entries(ranks).map(([yr, rk]) => `'${yr}':${rk}`).join(',');
    const comma = i < entries.length - 1 ? ',' : '';
    lines.push(`${major}:{${rankStr}}${comma}`);
  });
  lines.push('}');
  return lines.join('');
}

const baseJS = `const base={${generateBaseJS('物理类', sortedPhysics)},${generateBaseJS('历史类', sortedHistory)}};`;

console.log('Physics majors:', Object.keys(sortedPhysics).length);
console.log('History majors:', Object.keys(sortedHistory).length);
console.log('\n--- Physics first 3 ---');
Object.entries(sortedPhysics).slice(0, 3).forEach(([m, r]) => console.log(`  ${m}: ${JSON.stringify(r)}`));
console.log('--- Physics last 3 ---');
Object.entries(sortedPhysics).slice(-3).forEach(([m, r]) => console.log(`  ${m}: ${JSON.stringify(r)}`));
console.log('\n--- History ---');
Object.entries(sortedHistory).forEach(([m, r]) => console.log(`  ${m}: ${JSON.stringify(r)}`));

fs.writeFileSync(outDir + '\\_base_data_generated.txt', baseJS, 'utf8');
console.log('\nBase data written to _base_data_generated.txt');
