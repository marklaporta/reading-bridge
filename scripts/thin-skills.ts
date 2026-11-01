// Skills the app serves with fewer questions than the evidence rule asks for: their
// bar is lowered to what they have (srs.ts evidenceNeed). Writes docs/thin-skills.json,
// which scripts/mine/coverage.mjs lists. usage: npx tsx scripts/thin-skills.ts
import fs from 'node:fs';
import { bank } from '../src/engine/items';
import { EVIDENCE, evidenceNeed } from '../src/engine/srs';
import { NODES } from '../src/graph/graph';

const b = bank();
const thin = NODES.filter((n) => n.available)
  .map((n) => {
    const items = b.byTarget.get(n.id) ?? [];
    return { id: n.id, items: items.length, real: items.filter((i) => i.origin === 'mined' || i.origin === 'data').length, passages: new Set(items.map((i) => i.passageId)).size, need: evidenceNeed(b, n.id) };
  })
  .filter((x) => x.need.correct < EVIDENCE.correct || x.need.passages < EVIDENCE.passages);
fs.writeFileSync('docs/thin-skills.json', JSON.stringify({ evidence: EVIDENCE, thin }, null, 1) + '\n');
console.log(thin.map((x) => `${x.id}: ${x.items} questions (${x.real} real) on ${x.passages} passages, needs ${x.need.correct} right`).join('\n') || 'none');
