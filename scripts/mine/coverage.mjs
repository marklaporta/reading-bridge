// Coverage report for real text: for every graph node, how many mined passages sit
// at its band and how many real items the app has for it (mined questions that
// passed the gates, after the node map, plus data-table items). Writes
// docs/coverage.md and docs/coverage.json.
//
// usage: node scripts/mine/coverage.mjs <repo dir>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = process.argv[2];
if (!repo) {
  console.error('usage: node scripts/mine/coverage.mjs <repo dir>');
  process.exit(1);
}
const { NODES, BANDS, BAND_INFO } = await import(pathToFileURL(path.join(repo, 'src/graph/graph.ts')).href);
const mined = Object.fromEntries(BANDS.map((b) => [b, JSON.parse(fs.readFileSync(path.join(repo, `src/content/mined/${b}.json`), 'utf8')).passages]));
const stats = JSON.parse(fs.readFileSync(path.join(repo, 'src/content/mined/stats.json'), 'utf8'));
const itemsFile = path.join(repo, 'src/content/mined/items.json');
const items = fs.existsSync(itemsFile) ? JSON.parse(fs.readFileSync(itemsFile, 'utf8')).items : [];
// What the app loads: passed mined items after the node map, and data-table items.
const minedBank = JSON.parse(fs.readFileSync(path.join(repo, 'src/content/mined/bank.json'), 'utf8')).items;
const dataBank = JSON.parse(fs.readFileSync(path.join(repo, 'src/content/data/bank.json'), 'utf8')).items;
/** A skill with fewer real items than this still leans on retellings and templates. */
const THIN = 8;

// Skills where real text is expected to fall short, and the least synthetic fallback.
const GAPS = [
  {
    nodes: ['details.find-stated@T0', 'characters.who-feels@T0', 'words.same-meaning@T0', 'pov.said-vs-true@T0'],
    why: 'One-sentence items about feelings. Real primers rarely state a feeling in one self-contained sentence ("Nell is glad."), and "Jill said Jack was happy" barely occurs.',
    fallback: 'Mine McGuffey Primer/First Reader and Potter sentences that do state a feeling or a said-vs-true contrast (the affordance stage will find how many); keep the templates only for the missing contrasts.',
  },
  {
    nodes: ['compare.two-texts@T2'],
    why: 'Pairs of short texts on the same topic at grade 2: needs two real texts that match, which keyword matching can\'t judge.',
    fallback: 'Pair Aesop fables with the same moral (the book groups many) and Burgess animal chapters on related animals; pairing is a model-stage step.',
  },
  {
    nodes: ['visuals.charts-maps@T4', 'visuals.charts-maps@T5', 'visuals.quantitative@T6', 'visuals.quantitative@T7'],
    why: 'Charts, tables and data with a passage: Gutenberg books have no usable tables for children.',
    fallback: 'Real public-domain US government data (e.g. NOAA climate normals, USDA, Census QuickFacts tables) paired with a mined passage on the same topic; no invented numbers.',
  },
  {
    nodes: ['visuals.pictures@T2', 'visuals.pictures@T3'],
    why: 'Pictures with captions: the corpus text files have no images.',
    fallback: 'Use the Gutenberg HTML editions\' public-domain illustrations and their original captions (Burgess books, Aesop for Children).',
  },
  {
    nodes: ['compare.same-theme@T4', 'compare.across-genres@T5', 'compare.across-genres@T7'],
    why: 'Paired texts across genres (story, speech, article on one topic).',
    fallback: 'Pairs from the corpus chosen at the model stage, e.g. Douglass\'s Narrative with Lincoln\'s Second Inaugural; Darwin with Fabre.',
  },
];

const count = (list) => list.reduce((m, i) => m.set(i.target, (m.get(i.target) ?? 0) + 1), new Map());
const minedBy = count(minedBank);
const dataBy = count(dataBank);
const rows = NODES.map((n) => {
  const minedItems = minedBy.get(n.id) ?? 0;
  const dataItems = dataBy.get(n.id) ?? 0;
  // The app opens a skill with templates (graph AVAILABLE) or at least THIN items from one real source (items.ts).
  const available = n.available || minedItems >= THIN || dataItems >= THIN;
  return { id: n.id, name: n.name, band: n.band, available, minedPassagesAtBand: mined[n.band].length, minedItems, dataItems, realItems: minedItems + dataItems };
});
const written = items.length;
const passed = items.filter((i) => i.passed).length;

const report = {
  generatedAt: new Date().toISOString(),
  stage: items.length ? 'questions generated and reviewed' : 'passages mined; questions not generated yet',
  questionsWritten: written,
  questionsPassed: passed,
  realItemsInApp: minedBank.length + dataBank.length,
  passagesPerBand: Object.fromEntries(BANDS.map((b) => [b, mined[b].length])),
  booksPerBand: Object.fromEntries(BANDS.map((b) => [b, new Set(mined[b].map((p) => p.book)).size])),
  wordsPerBand: Object.fromEntries(BANDS.map((b) => [b, mined[b].reduce((a, p) => a + p.words, 0)])),
  rejections: Object.fromEntries(BANDS.map((b) => [b, stats[b].rejected])),
  nodes: rows,
  gaps: GAPS,
};
fs.writeFileSync(path.join(repo, 'docs/coverage.json'), JSON.stringify(report, null, 1) + '\n');

const md = [];
md.push('# Real-text coverage', '');
md.push(`Generated by \`scripts/mine/coverage.mjs\`. Stage: ${report.stage}.`, '');
md.push('## Mined passages per band', '');
md.push('| Band | Level | Passages | Books | Words | Top reasons passages were rejected |', '| --- | --- | --- | --- | --- | --- |');
for (const b of BANDS) {
  const top = Object.entries(stats[b].rejected).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => `${k} (${v})`).join('; ');
  md.push(`| ${b} | ${BAND_INFO[b].gradeLabel} | ${report.passagesPerBand[b]} | ${report.booksPerBand[b]} | ${report.wordsPerBand[b].toLocaleString('en-US')} | ${top} |`);
}
md.push('', 'Each passage keeps the author\'s words; any light edit (a modern spelling, a removed footnote marker or bracketed note) is listed with it. All passed a keyword screen (slurs and racial terms always; graphic violence for T0 to T3) and skip chapters named in the corpus content notes. The model screen for appropriateness is still pending.', '');
md.push(`Questions written: ${written.toLocaleString('en-US')}; passed every gate: ${passed.toLocaleString('en-US')}. Real items in the app: ${minedBank.length.toLocaleString('en-US')} mined + ${dataBank.length} data-table = ${report.realItemsInApp.toLocaleString('en-US')} (after the node map).`, '');
const thin = rows.filter((r) => r.realItems > 0 && r.realItems < THIN);
const none = rows.filter((r) => r.realItems === 0);
md.push(`## Gaps: skills with real items but fewer than ${THIN} (${thin.length})`, '');
for (const r of [...thin].sort((a, b) => a.realItems - b.realItems || a.id.localeCompare(b.id))) md.push(`- \`${r.id}\` (${r.name}): ${r.realItems}${r.available ? '' : ' (no questions in the app yet)'}`);
md.push('', `## Gaps: skills with no real items (${none.length})`, '');
for (const b of BANDS) {
  const at = none.filter((r) => r.band === b);
  if (at.length) md.push(`- **${b}** (${at.length}): ${at.map((r) => `\`${r.id.split('@')[0]}\`${r.available ? ' (templates only)' : ''}`).join(', ')}`);
}
const thinFile = path.join(repo, 'docs/thin-skills.json');
if (fs.existsSync(thinFile)) {
  const { evidence, thin: low } = JSON.parse(fs.readFileSync(thinFile, 'utf8'));
  md.push('', `## Served skills with a lowered bar (${low.length})`, '', `Fewer questions than the ${evidence.correct} right answers mastery asks for, so the bar is what they have (from \`npx tsx scripts/thin-skills.ts\`).`, '');
  for (const x of low) md.push(`- \`${x.id}\`: ${x.items} questions (${x.real} real) on ${x.passages} passages; needs ${x.need.correct} right`);
}
md.push('', '## Nodes', '');
md.push('| Node | Skill | Has questions in the app today | Mined passages at its band | Passed mined items | Data-table items | Real items |', '| --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) md.push(`| \`${r.id}\` | ${r.name} | ${r.available ? 'yes' : 'no (coming later)'} | ${r.minedPassagesAtBand} | ${r.minedItems} | ${r.dataItems} | ${r.realItems} |`);
md.push('', '## Where real text is likely to fall short', '');
for (const g of GAPS) {
  md.push(`- **${g.nodes.map((n) => `\`${n}\``).join(', ')}**: ${g.why}`, `  - Least synthetic fallback: ${g.fallback}`);
}
md.push('', 'No synthetic passages are generated for these without asking first.', '');
fs.writeFileSync(path.join(repo, 'docs/coverage.md'), md.join('\n'));
console.log(report.passagesPerBand, `written ${written} passed ${passed} real in app ${report.realItemsInApp}; thin ${thin.length} none ${none.length}`);
