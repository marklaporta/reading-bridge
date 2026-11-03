import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bank } from '../src/engine/items';

it('serves the T0 top-up on the distractor rung after runtime reclassification', () => {
  const folder = new URL('../src/content/mined/work/T0/', import.meta.url);
  const sourceIds = readdirSync(folder).filter(file => file.endsWith('.json')).flatMap(file => {
    const work = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    if (work.provenance?.task !== 'T0 distractor top-up') return [];
    return work.writer.questions.map((_: unknown, index: number) => `${work.id}-q${index + 1}`) as string[];
  });
  expect(sourceIds.length).toBeGreaterThanOrEqual(80);

  // Items a later review dropped (overrides.json) are no longer served.
  const overrides = JSON.parse(readFileSync(new URL('../src/content/mined/overrides.json', import.meta.url), 'utf8')).items;
  const served = bank();
  const bySource = new Map(served.items.map(item => [item.sourceId, item]));
  for (const id of sourceIds.filter(id => !overrides[id]?.drop)) {
    // The stored skill alone is insufficient: onLadder recomputes the rung
    // from the choices. A top-up routed elsewhere cannot unblock this gateway.
    expect(bySource.get(id)?.target, id).toBe('details.distractors@T0');
  }
  const distractors = served.byTarget.get('details.distractors@T0') ?? [];
  expect(distractors.length).toBeGreaterThanOrEqual(95);
  expect(new Set(distractors.map(item => item.passageId)).size).toBeGreaterThanOrEqual(80);
});
