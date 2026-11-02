#!/usr/bin/env node
// Deterministic topic tags and recurring words. Run: node scripts/topics/build.mjs
import { build } from 'esbuild';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const content = new URL('../../src/content/', import.meta.url);
const definitions = {
  animals: ['animals', /burgess animal|granny fox|peter cottontail|reddy fox|happy jack|buster bear|jungle book/i,
    'fox rabbit bear wolf deer squirrel beaver otter badger raccoon forest burrow prey den scamper beast wild',
    'burrow prey den forest creature hunter shelter tracks fur paws wild bush meadow hollow food tail'],
  birds: ['birds', /burgess bird|birdie|spare nest|soft nest/i,
    'bird birds robin sparrow owl crow hawk eagle swallow nest feather feathers beak bill wings',
    'nest feathers wings bill flock branch chirp eggs perch tail hatch throat breast flight song'],
  insects: ['insects', /insect adventures|life of the spider|song of the bee/i,
    'insect insects bee bees ant ants spider spiders butterfly butterflies beetle cocoon caterpillar web',
    'insects spider web nest wings eggs silk cells honey workers larvae prey pollen caterpillar beetle'],
  'pets-farm': ['pets and farm', /black beauty|call of the wild/i,
    'cat cats dog dogs kitten puppy horse horses cow cows sheep hen hens pig farm farmer barn',
    'stable pasture flock master field straw cart grain wool saddle harness reins corn milk yard horse cat dog farm pet sheep cow hen pig'],
  water: ['the sea and water', /treasure island|little rill/i,
    'sea ocean river lake pond water stream shore tide sailor ship boat waves fish',
    'shore stream river tide waves current bank vessel coast sail harbour voyage island channel flood'],
  weather: ['weather and seasons', /snowstorm|wind and the leaves|rain and bread|the clouds|climate|temperature|weather|carbon dioxide/i,
    'rain snow storm wind clouds weather winter summer spring autumn frost temperature climate',
    'clouds frost storm breeze season winter summer spring temperature degrees rainfall snow warmth sunshine'],
  plants: ['plants and gardens', /secret garden|flowers for grandma/i,
    'garden gardens flower flowers plant plants seed seeds roots stem leaves blossom blossoms fruit',
    'roots seeds soil blossom leaves branches garden fruit bud grain petals corn stalk bloom shade'],
  travel: ['explorers and travel', /swiss family robinson|voyage of the beagle|treasure island/i,
    'voyage journey travel travelled traveler travellers island captain ship coast expedition explorer',
    'voyage journey island coast vessel harbour native distant route port captain compass shore country'],
  history: ['famous people and history', /fifty famous|benjamin franklin|red badge of courage|up from slavery|frederick douglass/i,
    'king queen emperor general army soldier soldiers battle president history prince palace',
    'emperor palace soldier army battle general kingdom prince courage servant command noble ruler country'],
  family: ['home and family', /heidi|little women|little men|eight cousins|little princess|christmas carol|pride and prejudice|persuasion|emma|great expectations|middlemarch|age of innocence|jacob.s room|scarlet letter/i,
    'mother father sister brother grandmother grandfather uncle aunt family baby home kitchen',
    'cottage household supper neighbour children visitor aunt uncle daughter son servant hearth comfort kindness'],
  school: ['school and friends', /tom sawyer|anne of green gables|persevere|i will think of it/i,
    'school teacher pupil pupils lesson lessons classroom class friend friends playmate study',
    'pupil lesson teacher school companion lessons learned study playmate copy book slate read write friend game class learn play team'],
  magic: ['fairy tales and magic', /fairy|wizard of oz|pinocchio|five children|alice.s adventures|through the looking.glass/i,
    'fairy fairies magic magical witch wizard enchantment enchanted giant giants princess dwarf dragon',
    'palace princess fairy giant castle spell magic golden queen prince wish wonderful strange enchanted'],
  fables: ['fables and morals', /aesop|fable/i,
    'moral morals fable fables boast boasting greedy flattery flatter foolish kindness honest honesty',
    'foolish wise pride kindness honest boast reward greedy trouble trust strength trick clever fault vain ripe purse share spied farmer crane'],
  science: ['science and inventions', /origin of species|chemical history|time machine|frankenstein|war of the worlds|jekyll|earthquake|life expectancy/i,
    'science scientist scientists experiment experiments machine invention invent species chemical gas earth',
    'species experiment natural force machine matter variation nature evidence theory gas heat surface change'],
  government: ['government and rights', /federalist|liberty|^on the duty of civil disobedience|frederick douglass|up from slavery|population|migration|unemployment/i,
    'government law laws rights freedom liberty citizen citizens congress state states constitution vote',
    'liberty government rights citizens power public union state authority freedom constitution opinion people society'],
};
const tokens = text => text.toLowerCase().match(/[a-z]+/g) ?? [];
const has = (words, word) => words.has(word) || words.has(word + 's') || words.has(word + 'es');

function tag(p) {
  const text = new Set(tokens(p.text));
  const title = `${p.title ?? ''} ${p.book ?? ''}`.replaceAll('-', ' ');
  return Object.entries(definitions).map(([id, [, books, cues]]) => {
    const hits = cues.split(' ').filter(w => text.has(w)).length;
    const burgess = id === 'animals' && /burgess/i.test(p.author ?? '') && !/bird book/i.test(title);
    return [id, (books.test(title) || burgess ? 4 : 0) + (hits >= (text.size < 25 ? 1 : 2) ? hits : 0)];
  }).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en')).slice(0, 2).map(([id]) => id);
}

// Build the actual serving bank too: templates, retellings, variants and pairs must
// have explicit entries, including [] when there is too little topic evidence.
const { outputFiles } = await build({
  stdin: { contents: "export { bank } from './src/engine/items';", resolveDir: root },
  bundle: true, platform: 'node', format: 'esm', write: false,
  // The serving bank must also load before the generated file exists.
  plugins: [{ name: 'untagged-bank', setup(build) {
    build.onLoad({ filter: /\/content\/topics\.ts$/ }, () => ({ contents: 'export const passageTopics = () => [];', loader: 'ts' }));
  } }],
});
const { bank } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
const b = bank();
const passages = new Map();
// Discover banks, including any future literature bank. Choose-two references the
// mined/bridge passage ids, so it shares those tags instead of counting twice.
for (const dir of readdirSync(content, { withFileTypes: true }).filter(d => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
  const folder = new URL(`${dir.name}/`, content);
  for (const file of readdirSync(folder).filter(f => f === 'bank.json' || f === 'items.json').sort()) {
    const data = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    for (const p of data.passages ?? []) {
      if (passages.has(p.id)) continue;
      passages.set(p.id, { ...p, text: (p.texts ?? [p]).flatMap(t => t.paragraphs ?? []).flat().join(' ') });
    }
  }
}
for (const p of b.passages.values()) {
  if (passages.has(p.id)) continue;
  const items = b.byPassage.get(p.id);
  const q = [...items].sort((a, b) => b.question.sentences.length - a.question.sentences.length)[0].question;
  passages.set(p.id, { ...p, title: q.sections?.map(s => s.title ?? '').join(' ') ?? '', text: q.sentences.map(s => s.text).join(' ') });
}
const tags = Object.fromEntries([...passages].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([id, p]) => [id, tag(p)]));
// Document frequency, not token frequency: repeated questions and repeated copies
// of an excerpt cannot make a word look more useful. Only served texts count.
const unique = new Map();
for (const p of b.passages.values()) {
  const raw = passages.get(p.id);
  const key = tokens(raw.text).join(' ');
  if (!unique.has(key)) unique.set(key, { band: p.band, words: new Set(tokens(raw.text)), topics: new Set() });
  for (const t of tags[p.id]) unique.get(key).topics.add(t);
}
const corpus = [...unique.values()];
const topics = Object.fromEntries(Object.entries(definitions).map(([id, [label, , , candidates]]) => {
  const ps = corpus.filter(p => p.topics.has(id));
  const counts = {};
  for (const p of ps) counts[p.band] = (counts[p.band] ?? 0) + 1;
  const bands = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b, 'en')).slice(0, 2);
  const atLevel = ps.filter(p => bands.includes(p.band));
  const vocabulary = candidates.split(' ').map(word => {
    const passages = ps.filter(p => has(p.words, word)).length;
    const corpusPassages = corpus.filter(p => has(p.words, word)).length;
    const levelPassages = atLevel.filter(p => has(p.words, word)).length;
    const lift = (passages / ps.length) / (corpusPassages / corpus.length || 1);
    return { word, passages, corpusPassages, levelPassages, score: +(Math.log2(1 + levelPassages) * Math.log2(1 + lift)).toFixed(4) };
  }).filter(w => w.passages >= 2 && w.levelPassages >= 2).sort((a, b) => b.score - a.score || a.word.localeCompare(b.word, 'en')).slice(0, 8);
  if (vocabulary.length < 6) throw new Error(`${id}: only ${vocabulary.length} recurring words at ${bands}`);
  return [id, { label, bands, passages: ps.length, words: vocabulary.map(w => w.word), vocabulary }];
}));
const generated = JSON.stringify({ topics, passages: tags }, null, 2) + '\n';
const out = new URL('topics.json', content);
if (process.argv.includes('--check')) {
  if (readFileSync(out, 'utf8') !== generated) throw new Error('topics.json is stale; run npm run topics');
} else writeFileSync(out, generated);
console.log(`${Object.keys(tags).length} passage lists; ${corpus.length} distinct served texts`);
for (const [id, t] of Object.entries(topics)) console.log(`${id} (${t.passages}, ${t.bands.join('/')}): ${t.words.join(', ')}`);
