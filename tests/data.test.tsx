import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { bank } from '../src/engine/items';
import { expectedSeconds } from '../src/engine/expected-time';
import { Passage } from '../src/components/Passage';
import { NODE } from '../src/graph/graph';
import data from '../src/content/data/bank.json';

const b = bank();
const dataItems = b.items.filter((i) => i.origin === 'data');
const raw = data as unknown as { items: { id: string; target: string; prompt: string; skills: { node: string; weight: number }[] }[] };

describe('data-table items', () => {
  it('load into the bank with their table and an agency source', () => {
    expect(dataItems.length).toBe(raw.items.length);
    for (const i of dataItems) {
      expect(i.question.sections?.[0].table, i.id).toBeDefined();
      expect(b.passages.get(i.passageId)?.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it('use their own skill tags, target first', () => {
    for (const m of raw.items) {
      const item = dataItems.find((i) => i.question.prompt === m.prompt && i.target === m.target)!;
      // Given tags, minus components the app has no questions for (the model can't track them).
      const kept = m.skills.filter((t, k) => k === 0 || NODE[t.node]?.available).slice(0, 4);
      expect(item.skills.map((t) => t.node)).toEqual(kept.map((t) => t.node));
      expect(item.skills[0]).toMatchObject({ role: 'target', weight: 1 });
      expect(item.skills.slice(1).map((t) => t.weight)).toEqual(kept.slice(1).map((t) => t.weight));
    }
  });

  it('a table makes an item harder and slower to read', () => {
    const i = dataItems[0];
    const noTable = { ...i, question: { ...i.question, sections: [{ ...i.question.sections![0], table: undefined }] } };
    expect(expectedSeconds(i, false)).toBeGreaterThan(expectedSeconds(noTable, false));
    expect(i.b).toBeGreaterThan(b.standardB.get('details.key-details@T3')!);
  });

  it('renders an accessible table with units, source and a chart, and highlights evidence rows and cells', () => {
    const i = dataItems.find((x) => x.question.sections![0].table!.display && x.question.evidence.some((e) => /^t:[^:]+:/.test(e)))!;
    const t = i.question.sections![0].table!;
    const html = renderToStaticMarkup(<Passage q={i.question} highlight={i.question.evidence} />);
    expect(html).toContain('<table>');
    expect(html).toContain(`<caption>${t.title}</caption>`);
    expect(html).toContain('scope="col"');
    for (const c of t.columns.filter((c) => c.unit)) expect(html).toContain(`(${c.unit})`);
    expect(html).toContain('class="data-chart"');
    expect(html).toContain('Source:');
    expect(html).toMatch(/<t[dh][^>]*class="evidence"/);
    const plain = renderToStaticMarkup(<Passage q={i.question} highlight={[]} />);
    expect(plain).not.toContain('class="evidence"');
    const rowEv = `t:${t.rows[0].id}`;
    expect(renderToStaticMarkup(<Passage q={i.question} highlight={[rowEv]} />)).toContain('<tr class="evidence">');
  });
});

describe('given tags and skill availability', () => {
  it('filters components against the graph at load, leaving stored tags alone, so they come back once the skill opens', async () => {
    const { buildBank } = await import('../src/engine/items');
    const { markAvailable } = await import('../src/graph/graph');
    const stored = JSON.stringify(data);
    const item = dataItems[0];
    // Any skill still "coming later" (no items yet).
    const later = Object.values(NODE).find((n) => !n.available)!.id;
    const raw = {
      passage: b.passages.get(item.passageId)!,
      target: item.target,
      question: item.question,
      skills: [{ node: item.target, weight: 1 }, { node: later, weight: 0.4 }],
    };
    expect(buildBank([raw]).items[0].skills.map((t) => t.node)).toEqual([item.target]);
    markAvailable([later]);
    try {
      expect(buildBank([raw]).items[0].skills.map((t) => t.node)).toEqual([item.target, later]);
    } finally {
      NODE[later].available = false;
    }
    expect(JSON.stringify(data)).toBe(stored);
  });
});
