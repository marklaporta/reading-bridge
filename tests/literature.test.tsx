import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Passage } from '../src/components/Passage';
import literature from '../src/content/literature/bank.json';
import { bank, EXCLUDED, MIN_ITEMS_TO_OPEN } from '../src/engine/items';
import { levelNode, NODE, type Band } from '../src/graph/graph';
// @ts-expect-error shared checks are plain JS, also used by the mining pipeline
import { choiceProblems, giveawayProblems, lengthProblems, wordsOf } from '../scripts/mine/checks.mjs';

const b = bank();
const passageIds = new Set(literature.passages.map((p) => p.id));
const allowedPassages = literature.passages.filter((p) => !EXCLUDED.has(p.id));
const allowedItems = literature.items.filter((i) => !EXCLUDED.has(i.passageId));
const items = b.items.filter((i) => passageIds.has(i.passageId));
const bands: Record<string, Band[]> = {
  'structure.poem-parts': ['T2', 'T3', 'T4', 'T5'],
  'structure.drama-parts': ['T2', 'T3', 'T4', 'T5'],
  'words.word-parts': ['T1', 'T2', 'T3', 'T4'],
  'words.roots': ['T3', 'T4'],
};

describe('public-domain poetry, drama and morphology', () => {
  it('loads every allowed item, with at least 20 questions on 10 passages per skill', () => {
    expect(items).toHaveLength(allowedItems.length);
    expect(new Set(literature.items.map((i) => i.id)).size).toBe(literature.items.length);
    expect(passageIds.size).toBe(literature.passages.length);
    for (const [step, at] of Object.entries(bands)) {
      const all = items.filter((i) => i.target.startsWith(`${step}@`));
      expect(all.length, step).toBeGreaterThanOrEqual(20);
      expect(new Set(all.map((i) => i.passageId)).size, step).toBeGreaterThanOrEqual(10);
      for (const band of at) {
        const id = `${step}@${band}`;
        const onBand = all.filter((i) => i.target === id);
        expect(NODE[id]?.available, id).toBe(true);
        expect(onBand.length, id).toBeGreaterThanOrEqual(MIN_ITEMS_TO_OPEN);
        expect(new Set(onBand.map((i) => i.passageId)).size, id).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('keeps excluded literature passages and their items out of the served bank', () => {
    for (const id of passageIds) {
      expect(b.passages.has(id), id).toBe(!EXCLUDED.has(id));
      expect(b.byPassage.has(id), id).toBe(!EXCLUDED.has(id));
    }
    for (const item of items) expect(EXCLUDED.has(item.passageId), item.passageId).toBe(false);
  });

  it('never serves the violent nursery rhymes in literature passages', () => {
    expect(items.length).toBeGreaterThan(0);
    // Inspect the text the engine actually serves, including across verse lines.
    for (const item of items) {
      const text = item.question.sentences.map((s) => s.text).join(' ').replace(/\s+/g, ' ');
      expect(text, item.passageId).not.toMatch(/blind mice|house is on fire|whipped them all/i);
    }
  });

  it('opens poetry and plays after literal reading, and roots after affixes', () => {
    for (const step of ['structure.poem-parts', 'structure.drama-parts']) {
      for (const band of bands[step]) {
        expect(NODE[`${step}@${band}`].prereqs).toContainEqual({ id: levelNode(band), kind: 'key', weight: 0.4, gate: true });
      }
      expect(NODE[`${step}@T1`]).toBeUndefined();
      expect(NODE[`${step}@T3`].prereqs).toContainEqual({ id: `${step}@T2`, kind: 'band', weight: 1, gate: true });
    }
    for (const band of bands['words.roots']) {
      expect(NODE[`words.roots@${band}`].prereqs).toContainEqual({ id: `words.word-parts@${band}`, kind: 'step', weight: 0.5, gate: true });
    }
    expect(NODE['words.roots@T2']).toBeUndefined();
    for (const band of bands['words.word-parts']) {
      expect(NODE[`words.word-parts@${band}`].name).toBe('Prefixes and suffixes');
      expect(NODE[`words.word-parts@${band}`].foundational).toBeFalsy();
    }
  });

  it('passes choice, giveaway and length checks for every item, with valid evidence and one key', () => {
    for (const p of literature.passages) {
      const text = p.paragraphs.flat().join(' ');
      expect(p.words, p.id).toBe(wordsOf(text).length);
      expect(p.sourceUrl, p.id).toMatch(/^https:\/\/www.gutenberg.org\/ebooks\/\d+$/);
      expect(p.author.length).toBeGreaterThan(0);
      expect(p.chapter.length).toBeGreaterThan(0);
      expect(p.edits.length).toBeGreaterThan(0);
      expect(text).not.toMatch(/START OF (THE|THIS) PROJECT GUTENBERG|END OF (THE|THIS) PROJECT GUTENBERG|\[Illustration/);
      for (const raw of literature.items.filter((i) => i.passageId === p.id)) {
        expect([...choiceProblems(raw), ...giveawayProblems(text, raw), ...lengthProblems(p.band, raw)], raw.id).toEqual([]);
        expect(new Set([raw.answer, ...raw.lures.map(([text]) => text)]).size, raw.id).toBe(4);
        if (EXCLUDED.has(p.id)) continue;
        const item = items.find((i) => i.passageId === p.id && i.target === raw.target && i.question.prompt === raw.prompt)!;
        expect(item, raw.id).toBeDefined();
        expect(item.origin).toBe('mined');
        expect(item.question.choices).toHaveLength(4);
        expect(item.question.choices.filter((c) => !c.lure)).toHaveLength(1);
        // Literature items are single-answer (choose-two items keep a pair of indices).
        expect(item.question.choices[item.question.answer as number].text).toBe(raw.answer);
        expect(raw.evidence.length).toBeGreaterThan(0);
        for (const evidence of raw.evidence) expect(item.question.sentences.some((s) => s.id === evidence), `${raw.id}: ${evidence}`).toBe(true);
      }
    }
  });

  it('renders every verse line and stanza separately, preserving evidence highlighting', () => {
    for (const p of allowedPassages.filter((p) => p.format === 'verse')) {
      const item = b.byPassage.get(p.id)![0];
      const html = renderToStaticMarkup(<Passage q={item.question} highlight={item.question.evidence} />);
      const stanzas = html.match(/<p class="passage-text[^\"]* verse">.*?<\/p>/g) ?? [];
      expect(stanzas, p.id).toHaveLength(p.paragraphs.length);
      for (const [index, stanza] of stanzas.entries()) {
        expect(stanza.match(/<br\/>/g) ?? [], p.id).toHaveLength(p.paragraphs[index].length - 1);
        for (const line of p.paragraphs[index]) {
          const escaped = renderToStaticMarkup(<span>{line}</span>).slice(6, -7);
          expect(stanza, p.id).toContain(escaped);
        }
      }
      expect(html, p.id).toContain('class="evidence"');
      expect(renderToStaticMarkup(<Passage q={item.question} highlight={[]} />), p.id).not.toContain('class="evidence"');
    }
    const rain = literature.passages.find((p) => p.id === 'lit-rain')!;
    expect(rain.paragraphs).toEqual([[
      'The rain is falling all around,', 'It falls on field and tree,',
      'It rains on the umbrellas here,', 'And on the ships at sea.',
    ]]);
  });

  it('renders speaker labels, scene headings and stage directions distinctly', () => {
    for (const p of allowedPassages.filter((p) => p.format === 'drama')) {
      const item = b.byPassage.get(p.id)![0];
      const html = renderToStaticMarkup(<Passage q={item.question} highlight={item.question.evidence} />);
      expect(html, p.id).toContain('<strong>');
      expect(html, p.id).toContain(' drama"');
      expect(html, p.id).not.toContain('**');
      expect(html, p.id).not.toContain('_');
      expect(html, p.id).toContain('class="evidence"');
    }
    const door = b.byPassage.get('lit-door')![0];
    const html = renderToStaticMarkup(<Passage q={door.question} highlight={['s3']} />);
    expect(html).toContain('<strong>Jack</strong> (<em class="stage-direction">knocking</em>)');
    expect(html).toContain('SCENE II.');
    expect(html).toContain('Speakers in this excerpt: Jack, Mother Hubbard.');
    const song = b.byPassage.get('lit-lamb')![0];
    const songHtml = renderToStaticMarkup(<Passage q={song.question} highlight={[]} />);
    expect(songHtml.match(/<br\/>/g)).toHaveLength(3);
  });
});
