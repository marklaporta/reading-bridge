// Extract existing reviews without changing any collect gate or source question.
// Run after collecting content: node --experimental-strip-types scripts/tiers/reviews.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { reviewKey, reviewNoteCue } from '../../src/engine/tiers.ts';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const root = 'src/content/';
const banks = ['mined', 'data', 'grammar', 'strategy'].flatMap((s) => read(`${root}${s}/bank.json`).items);
const live = new Map(banks.filter((i) => i.target.endsWith('@T7')).map((i) => [i.id, i]));
const out = {};
const key = (i) => reviewKey(i.prompt, [i.answer, ...i.lures.map((l) => l[0])], [i.answer]);
const put = (id, data) => {
  const item = live.get(id);
  if (item) out[id] = { ...out[id], key: key(item), ...data, ...('notes' in data ? { notes: reviewNoteCue(data.notes ?? '') } : {}) };
};
for (const i of read(`${root}mined/items.json`).items) {
  if (!live.has(i.id) || key(i) !== key(live.get(i.id))) continue;
  const guesses = Object.values(i.guess ?? {}).filter((g) => g && typeof g === 'object' && 'confidence' in g);
  put(i.id, { ...(guesses.length ? { guesses } : {}), ...(i.problems?.length ? { notes: i.problems.join(' ') } : {}) });
}
const byQuestion = new Map();
for (const item of live.values()) {
  const signature = `${item.passageId}:${key(item)}`;
  byQuestion.set(signature, [...(byQuestion.get(signature) ?? []), item.id]);
}
function minedReviews(w, passageId = w.id) {
  for (const old of w.previous ?? []) minedReviews(old, passageId);
  for (const [index, q] of (w.writer?.questions ?? []).entries()) {
    const ids = byQuestion.get(`${passageId}:${key(q)}`) ?? [];
    const r = w.review?.questions?.find((v) => v.n === index + 1);
    if (r) for (const id of ids) put(id, { lures: r.lures, notes: r.note ?? out[id]?.notes });
  }
}
for (const f of readdirSync(`${root}mined/work/T7`).filter((f) => f.endsWith('.json'))) minedReviews(read(`${root}mined/work/T7/${f}`));
for (const f of readdirSync(`${root}grammar/work`).filter((f) => f.endsWith('@T7.json'))) {
  const w = read(`${root}grammar/work/${f}`);
  for (const q of w.writer?.items ?? []) {
    const id = `gram-${w.node.replace(/[.@]/g, '-').toLowerCase()}-${q.cand.replace(/[^a-z0-9]+/gi, '-')}`;
    const r = w.verifier?.results?.find((r) => r.id === id);
    const item = live.get(id);
    if (r && item && key(item) === reviewKey(item.prompt, [q.answer, ...q.lures.map((l) => typeof l === 'string' ? l : l.text)], [q.answer])) put(id, { notes: r.why });
  }
}
for (const f of readdirSync(`${root}strategy/work`).filter((f) => f.endsWith('-T7.json'))) {
  const w = read(`${root}strategy/work/${f}`);
  for (const b of w.batches ?? []) for (const q of b.questions ?? []) {
    const seed = b.seeds[Number(q.seed.slice(1)) - 1];
    const [skill, band] = w.node.split('@');
    const id = `${seed.passageId}-${skill.split('.')[1]}-${band.toLowerCase()}`;
    const r = b.check?.answers?.find((r) => r.id === q.seed);
    if (r && live.has(id) && key(live.get(id)) === reviewKey(q.prompt, [q.answer, ...q.lures.map((l) => l.text)], [q.answer])) put(id, { obvious: r.obvious.length, notes: r.problem });
  }
}
for (const [id, r] of Object.entries(read(`${root}data/blind.json`).results)) put(id, { guessable: r.guessable });
writeFileSync(`${root}t7-reviews.json`, JSON.stringify(Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n');
console.log(`${Object.keys(out).length} T7 review records extracted`);
