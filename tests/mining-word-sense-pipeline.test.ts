import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';

it('collect gates contextual sense verdicts without model calls or changes to other gates', () => {
  const repo = mkdtempSync(path.join(tmpdir(), 'reading-word-sense-'));
  const mined = path.join(repo, 'src/content/mined');
  const scripts = path.join(repo, 'scripts/mine');
  const write = (file: string, data: unknown) => writeFileSync(file, JSON.stringify(data));
  try {
    mkdirSync(path.join(repo, 'src/graph'), { recursive: true });
    mkdirSync(path.join(mined, 'work/T0'), { recursive: true });
    mkdirSync(scripts, { recursive: true });
    copyFileSync('src/graph/graph.ts', path.join(repo, 'src/graph/graph.ts'));
    for (const name of ['checks.mjs', 'nodemap.mjs', 'overrides.mjs', 'models.mjs']) copyFileSync(`scripts/mine/${name}`, path.join(scripts, name));
    writeFileSync(path.join(repo, 'SOURCES.md'), '# Sources\n');

    const draw = { skill: 'details.fuzzy-match@T0', prompt: 'What will Robert make him do?', answer: 'pull the cart', lures: [['make a picture', 'plausible'], ['wash the doll', 'plausible'], ['ride in the cart', 'word-match']], evidence: ['s1'], kind: 'stated', explain: 'Draw means pull here.' };
    const clear = { ...draw, prompt: 'Who sat on the mat?', answer: 'the cat', lures: [['the dog', 'plausible'], ['the rat', 'plausible'], ['the pig', 'plausible']] };
    const cases = ['correct', 'wrong-key', 'ambiguous', 'missing', 'legacy', 'unflagged', 'screened'];
    const passages = cases.map((id) => ({ id, band: 'T0', title: id, book: 'fixture', author: 'Fixture', paragraphs: [[id === 'unflagged' ? 'The cat sat on the mat.' : 'Robert will make him draw Bess and her doll in the cart.']], words: 12, fk: 1, edits: [], sourceUrl: 'https://example.invalid' }));
    for (const band of ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']) write(path.join(mined, `${band}.json`), { passages: band === 'T0' ? passages : [] });
    write(path.join(mined, 'excluded.json'), { passages: { screened: { reason: 'fixture content screen' } } });
    for (const id of cases) {
      const q = id === 'unflagged' ? clear : id === 'wrong-key' ? { ...draw, answer: 'make a picture', lures: [['pull the cart', 'plausible'], ...draw.lures.slice(1)] } : draw;
      const wordSense = [q.answer, ...q.lures.map((l) => l[0])].map((choice) => ({ choice, supported: choice === 'pull the cart' || id === 'ambiguous' && choice === 'make a picture' }));
      write(path.join(mined, 'work/T0', `${id}.json`), {
        id, band: 'T0', done: true, graphVersion: 3,
        ...(id === 'legacy' ? {} : { wordSensePolicy: 1 }),
        writer: { screen: { ok: true }, questions: [q] },
        review: { appropriate: true, questions: [{ n: 1, choice: q.answer, oneAnswer: true, levelOk: true, skillOk: true, evidence: ['s1'], ...(['missing', 'legacy', 'unflagged'].includes(id) ? {} : { wordSense }) }] },
      });
    }
    execFileSync(process.execPath, ['scripts/mine/llm.mjs', repo, '--collect'], { encoding: 'utf8', timeout: 20_000 });
    const items = JSON.parse(readFileSync(path.join(mined, 'items.json'), 'utf8')).items as { passageId: string; passed: boolean; gates: Record<string, boolean> }[];
    const byId = new Map(items.map((i) => [i.passageId, i]));
    for (const id of cases) {
      const item = byId.get(id)!;
      expect(item.passed, id).toBe(['correct', 'legacy', 'unflagged'].includes(id));
      expect(item.gates.wordSense, id).toBe(id === 'legacy' ? undefined : !['wrong-key', 'ambiguous', 'missing'].includes(id));
      for (const [gate, pass] of Object.entries(item.gates)) {
        if (gate !== 'wordSense') expect(pass, `${id}: ${gate}`).toBe(!(id === 'screened' && gate === 'screen'));
      }
    }
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
