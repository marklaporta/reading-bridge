import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bank } from '../src/engine/items';

const targets = [
  'sentences.who-or-what@T1', 'characters.sequence@T1',
  'words.same-meaning@T1', 'words.word-parts@T1',
];
const folder = new URL('../src/content/mined/work/T1/', import.meta.url);
const additions = readdirSync(folder).filter(file => file.endsWith('.json')).flatMap(file => {
  const work = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
  return [{ ...work, run: '' }, ...(work.previous ?? []).map((w: object, i: number) => ({ ...w, run: `-r${i + 1}` }))]
    .filter(run => run.provenance?.task === 'T1 thin-skill top-up')
    .flatMap(run => {
      // The collector reads at most three questions from a run.
      expect(run.writer.questions.length).toBeLessThanOrEqual(3);
      expect(run.provenance.independentReview.status).toBe('not-run');
      expect(run.provenance.noPassageCheck.status).toBe('not-run');
      return run.writer.questions.map((q: { skill: string }, i: number) => ({
        id: `${work.id}${run.run}-q${i + 1}`, target: q.skill,
      }));
    });
});

it('serves every T1 top-up on its intended skill, with at least 35 real items per skill', () => {
  const served = bank();
  const bySource = new Map(served.items.map(item => [item.sourceId, item]));
  expect(additions).toHaveLength(85);
  for (const addition of additions) {
    const item = bySource.get(addition.id);
    expect(item?.target, addition.id).toBe(addition.target);
    expect(item?.origin, addition.id).toBe('mined');
    expect(item?.retired, addition.id).not.toBe(true);
    const sentences = item!.question.sentences;
    expect(sentences.length, addition.id).toBeGreaterThanOrEqual(2);
    expect(sentences.length, addition.id).toBeLessThanOrEqual(3);
    for (const sentence of sentences) {
      expect((sentence.text.match(/[A-Za-z][A-Za-z'’-]*/g) ?? []).length, addition.id).toBeLessThanOrEqual(16);
    }
  }
  for (const target of targets) {
    // Includes the existing literature-bank word-parts items; excludes templates.
    const real = (served.byTarget.get(target) ?? []).filter(item => item.origin === 'mined' && !item.retired);
    expect(real.length, target).toBeGreaterThanOrEqual(35);
    const added = additions.filter(item => item.target === target).length;
    console.log(`${target}: ${real.length - added} -> ${real.length} served real items (+${added})`);
  }
});
