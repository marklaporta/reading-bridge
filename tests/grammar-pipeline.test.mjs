import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanSentence, corpusCandidates, modifierPhrase, paragraphsOf, sentencesOf } from '../scripts/grammar/corpus.mjs';

describe('corpus modifier screening', () => {
  it.each([
    'Walking along the river, he noticed a boat tied to the old willow tree.',
    'Exhausted by the journey, the travelers rested beside the fire until the following morning.',
    'Driven by curiosity, Mary opened the door and looked carefully into the empty room.',
    'Having finished the work, she put away her tools and walked slowly back home.',
    'Being new to the village, I asked a neighbor to show me the road.',
    'Like the other travelers, they stopped to rest in the shade of the trees.',
    'Unlike her older brother, she preferred to spend the afternoon reading in the garden.',
    'A man of great learning, he answered every question the children brought to him.',
    'A gifted musician, Clara played the piano for the guests gathered in the hall.',
    'Weary of the long march, the soldiers rested beside the river until the next morning.',
    'Used to the cold, we continued walking through the snow toward the distant village.',
  ])('keeps a describing phrase: %s', (s) => expect(modifierPhrase(s)).toBe(true));

  it.each([
    'While the soldiers were marching, they heard a noise from the woods beside them.',
    'Although the storm had passed, she remained in the house until the next morning.',
    'Though he knew the road, he asked a neighbor to walk along with him.',
    'As the sun rose over the hills, the soldiers began their march toward home.',
    'Having finished the work, it was time for the travelers to return to camp.',
    'Walking down the road, there were trees on either side of the old bridge.',
    'Weary of the march, this was the first chance the soldiers had to rest.',
    'Walking along the river he noticed a boat tied to the old willow tree.',
    'Between the two houses, I could see the distant hills in the evening light.',
    'A political victory, a rise of rents, or some other favorable event raises your spirits.',
    'A gigantic monster, they said, had arrived the night before with a large gun.',
    'A few minutes later, he came back to the house carrying the empty basket.',
    'A short walk brought us to Fairbank, the modest residence of the great financier.',
    'A submissive spirit might be patient, a strong understanding would supply resolution in this case.',
    'Young Ladislaw, he was sure, meant to defy and annoy him at every possible opportunity.',
  ])('rejects a clause, list, or unsuitable subject: %s', (s) => expect(modifierPhrase(s)).toBe(false));

  it('strips Gutenberg markers, preserves paragraphs and unwraps printed text', () => {
    const raw = 'Header\r\n*** START OF THE PROJECT GUTENBERG EBOOK TEST ***\r\n\r\nMr. Smith met\r\nMrs. Jones. Dr. Green visited St. Paul.\r\n\r\nA well-\r\nknown story ended.\r\n\r\n*** END OF THE PROJECT GUTENBERG EBOOK TEST ***\r\nFooter';
    expect(paragraphsOf(raw)).toEqual(['Mr. Smith met Mrs. Jones. Dr. Green visited St. Paul.', 'A well-known story ended.']);
    expect(sentencesOf(paragraphsOf(raw)[0])).toEqual(['Mr. Smith met Mrs. Jones.', 'Dr. Green visited St. Paul.']);
    expect(sentencesOf('J. R. Smith arrived. He left at once.')).toEqual(['J. R. Smith arrived.', 'He left at once.']);
    expect(paragraphsOf('First paragraph.\n\nSecond paragraph.')).toHaveLength(2);
  });

  it('screens quotes, markup, fragments and length without rejecting internal apostrophes', () => {
    expect(cleanSentence('Having seen Mr. Smith’s house, he returned home.', 5, 20)).toBe(true);
    for (const s of ['“Having seen the house, he left.”', "'Having seen the house, he left.'", 'Having seen [the house], he left.', 'Having seen _the house_, he left.', 'Having seen the house, he left', 'having seen the house, he left.']) {
      expect(cleanSentence(s, 5, 20)).toBe(false);
    }
    expect(cleanSentence('Having seen the house, he left.', 15, 52)).toBe(false);
  });
});

const temporary = [];
afterEach(() => { for (const dir of temporary.splice(0)) fs.rmSync(dir, { recursive: true, force: true }); });
const pipeline = fileURLToPath(new URL('../scripts/grammar/pipeline.mjs', import.meta.url));
const nodeId = 'conventions.modifiers@T7';

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'grammar-corpus-'));
  temporary.push(root);
  const write = (file, value) => {
    const dest = path.join(root, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, typeof value === 'string' ? value : JSON.stringify(value));
  };
  const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const run = (...args) => execFileSync(process.execPath, [pipeline, root, ...args], { encoding: 'utf8' });
  write('src/graph/graph.ts', `export const NODES = ${JSON.stringify(['T6', 'T7'].map(band => ({ id: `conventions.modifiers@${band}`, band, strand: 'conventions', step: 'modifiers' })))};`);
  write('src/content/mined/excluded.json', { passages: {} });
  for (const band of ['T4', 'T5', 'T6', 'T7']) write(`src/content/mined/${band}.json`, { passages: [] });
  const books = ['a', 'b'].map(slug => ({ slug, title: `Book ${slug}`, author: `Author ${slug}`, band: 'T6', gutenbergId: 123, file: `raw/T6/${slug}.txt` }));
  write('corpus/manifest.json', { books });
  for (const book of books) write(`corpus/${book.file}`, Array.from({ length: 80 }, (_, i) => `The travelers followed the winding river all morning until they reached the little village near the bridge. Walking through the village, he noticed the number ${i} painted on the door of house ${book.slug}.`).join('\n\n'));
  return { root, write, read, run, work: `src/content/grammar/work/${nodeId}.json` };
}

describe('grammar pipeline corpus integration', () => {
  it('uses stable provenance and qualifying preceding context, and rejects whole speeches', () => {
    const f = fixture();
    f.write('corpus/raw/T6/a.txt', 'A short fragment.\n\n“Hello there. Walking through the village, he noticed the number fifteen painted on the door of the house. Goodbye.”');
    const cs = corpusCandidates(f.root, ['T6', 'T7'], 15, 52);
    expect(cs).toHaveLength(80);
    expect(cs[0]).toMatchObject({ id: 'corpus:b/1s2', book: 'Book b', author: 'Author b', sourceUrl: 'https://www.gutenberg.org/ebooks/123' });
    expect(cs[0].passageId).toBeUndefined();
    expect(cs[0].context).toMatch(/^The travelers/);
  });

  it('tops up across books, excluding prior candidates, topup, sibling items and duplicate text', () => {
    const f = fixture();
    const cs = corpusCandidates(f.root, ['T6', 'T7'], 15, 52);
    f.write(f.work, { node: nodeId, candidates: [{ ...cs[0], id: 'mined-copy/p1s1' }], topup: [cs[1]] });
    f.write('src/content/grammar/work/conventions.modifiers@T6.json', {
      candidates: [{ ...cs[2], id: 'sibling-copy/p1s1' }], writer: { items: [{ cand: 'sibling-copy/p1s1' }] },
    });
    const output = f.run('--candidates', '--top-up', '--corpus', '--nodes', 'modifiers@T7');
    expect(output).toContain('157 fresh unique sentences, 60 candidates from 2 books');
    const first = f.read(f.work).topup;
    expect(first).toHaveLength(60);
    expect(first.filter(c => c.book === 'Book a')).toHaveLength(30);
    expect(first.some(c => cs.slice(0, 3).some(used => used.sentence === c.sentence))).toBe(false);
    f.run('--candidates', '--top-up', '--corpus', '--nodes', 'modifiers@T7');
    expect(f.read(f.work).topup.some(c => first.some(used => used.id === c.id))).toBe(false);
  });

  it('uses T5 only when T6/T7 fresh supply is short, and leaves non-corpus runs alone', () => {
    const f = fixture();
    const manifest = f.read('corpus/manifest.json');
    manifest.books[1].band = 'T5';
    manifest.books[1].file = 'raw/T5/b.txt';
    f.write('corpus/manifest.json', manifest);
    f.write('corpus/raw/T5/b.txt', fs.readFileSync(path.join(f.root, 'corpus/raw/T6/b.txt'), 'utf8'));
    f.write('corpus/raw/T6/a.txt', 'Having walked through the village, she rested beside the river and watched the boats pass beneath the bridge.');
    f.run('--candidates', '--top-up', '--nodes', 'modifiers@T7');
    expect(f.read(f.work).topup).toEqual([]);
    f.run('--candidates', '--top-up', '--corpus', '--nodes', 'modifiers@T7');
    expect(f.read(f.work).topup).toHaveLength(60);
    expect(new Set(f.read(f.work).topup.map(c => c.book))).toEqual(new Set(['Book a', 'Book b']));
  });

  it('builds a verified corpus item with its own passage and corpus provenance', () => {
    const f = fixture();
    const c = corpusCandidates(f.root, ['T6'], 15, 52)[0];
    const answer = c.sentence.slice(c.sentence.indexOf(',') + 2);
    const id = 'gram-conventions-modifiers-t7-corpus-a-1s2';
    f.write(f.work, {
      node: nodeId, candidates: [c],
      writer: { items: [{ cand: c.id, useContext: true, text: 'Walking through the village, ______', answer, lures: ['wrong one', 'wrong two', 'wrong three'], rule: 'modifier attachment', explain: 'The opening phrase describes the subject.' }] },
      verifier: { results: [{ id, acceptable: ['A'], best: 'A', flags: [] }] },
    });
    f.run('--build');
    const bank = f.read('src/content/grammar/bank.json');
    expect(bank.items).toHaveLength(1);
    expect(bank.passages[0]).toMatchObject({ id: `${id}-p`, minedFrom: c.id, title: c.book, sourceUrl: c.sourceUrl, paragraphs: [[c.context, 'Walking through the village, ______']] });
    expect(bank.items[0]).toMatchObject({ passageId: bank.passages[0].id, target: nodeId, evidence: ['s2'], answer });
    expect(f.read('src/content/grammar/report.json')[nodeId].passed).toBe(1);
  });
});
