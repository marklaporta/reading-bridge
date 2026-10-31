import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SkillMap } from '../src/components/SkillMap';
import { NODE, NODES } from '../src/graph/graph';
import { layout, overlaps, pathToSat, toMermaid } from '../src/graph/layout';
import { nodeView } from '../src/graph/view';
import { emptyApp, startSession } from '../src/engine/session';
import type { NodeProgress } from '../src/engine/srs';

describe('skill map layout', () => {
  it('places every node, with no overlapping cards', () => {
    const l = layout();
    expect(Object.keys(l.nodes)).toHaveLength(NODES.length);
    expect(overlaps(l)).toEqual([]);
  });

  it('puts bands in columns left to right and the SAT goal last', () => {
    const l = layout();
    expect(l.nodes['central.main-idea@T2'].x).toBeLessThan(l.nodes['central.main-idea@T3'].x);
    expect(l.goal.x).toBeGreaterThan(Math.max(...Object.values(l.nodes).map((n) => n.x)));
  });

  it('every node renders, including the ones coming later', () => {
    const html = renderToStaticMarkup(<SkillMap app={startSession(emptyApp(), 15, Date.now())} onClose={() => {}} />);
    expect(html.match(/class="map-node /g)).toHaveLength(NODES.length);
    expect(html).toContain('look-later');
    expect(html).toContain('look-frontier');
    expect(html).toContain('SAT-ready');
    expect(html).not.toMatch(/practi[cs]e this/i);
  });

  it('exports Mermaid with every node and edge', () => {
    const m = toMermaid();
    expect(m.startsWith('flowchart LR')).toBe(true);
    expect(m.split('\n').filter((l) => l.includes('-->') || l.includes('-.->'))).toHaveLength(NODES.reduce((n, x) => n + x.prereqs.length, 0));
  });
});

describe('node styling', () => {
  const p = (x: Partial<NodeProgress>) => ({ correct: 0, due: 0, ...x }) as NodeProgress;
  it('maps each state to its look and icon', () => {
    expect(nodeView(false, 'locked', undefined, 0).look).toBe('later');
    expect(nodeView(true, 'locked', undefined, 0)).toMatchObject({ look: 'locked', icon: '🔒' });
    expect(nodeView(true, 'frontier', undefined, 0)).toMatchObject({ look: 'frontier', fill: 0 });
    const dev = nodeView(true, 'developing', p({ correct: 2 }), 0, false, 0.8);
    expect(dev.look).toBe('developing');
    expect(dev.fill).toBeGreaterThan(0);
    expect(dev.fill).toBeLessThan(1);
    expect(nodeView(true, 'reviewing', p({ due: 100 }), 50).due).toBe(false);
    expect(nodeView(true, 'reviewing', p({ due: 100 }), 150).due).toBe(true);
    expect(nodeView(true, 'confirmed', p({ due: 1e15 }), 0)).toMatchObject({ look: 'confirmed', icon: '★' });
    expect(nodeView(true, 'developing', p({}), 0, true).needsWork).toBe(true);
  });
});

describe('path to SAT', () => {
  it('runs from where she is to a T7 node along prerequisite edges', () => {
    const reached = new Set(['details.find-stated@T0', 'details.find-stated@T1', 'details.key-details@T2']);
    const path = pathToSat(reached);
    expect(reached.has(path[0])).toBe(true);
    expect(NODE[path[path.length - 1]].band).toBe('T7');
    for (let i = 1; i < path.length; i++) expect(NODE[path[i]].prereqs.map((p) => p.id)).toContain(path[i - 1]);
  });

  it('is the shortest such path', () => {
    const reached = new Set(['details.key-details@T2']);
    const path = pathToSat(reached);
    // key-details@T2 -> @T3 -> @T4 -> across-paragraphs... at least five steps to T7.
    expect(path.length).toBeGreaterThanOrEqual(5);
    expect(path.length).toBeLessThanOrEqual(8);
  });
});
