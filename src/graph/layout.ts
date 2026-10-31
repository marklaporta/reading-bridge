// Tech-tree layout for the skill map: columns are text bands (T0 to T7, then a
// "SAT-ready" goal), rows are the strands. A strand with several steps at one band
// gets sub-rows; each step keeps one sub-row across its bands, so it reads as a line.
import { BANDS, bandIndex, DEPENDENTS, NODE, NODES, STRANDS, STRAND_INFO, type Strand } from './graph';

export const CARD_W = 168;
export const CARD_H = 52;
const COL_GAP = 46;
const ROW_GAP = 12;
const STRAND_GAP = 26;
export const LABEL_W = 150;
export const HEADER_H = 40;

export interface Placed {
  id: string;
  x: number;
  y: number;
}

export interface Layout {
  nodes: Record<string, Placed>;
  strands: { strand: Strand; name: string; y: number; height: number }[];
  columns: { label: string; x: number }[];
  goal: { x: number; y: number; height: number };
  width: number;
  height: number;
}

export function columnX(band: number) {
  return LABEL_W + band * (CARD_W + COL_GAP);
}

export function layout(): Layout {
  const nodes: Record<string, Placed> = {};
  const strands: Layout['strands'] = [];
  let y = HEADER_H;
  for (const strand of STRANDS) {
    // Greedy interval colouring: each step gets the lowest sub-row free across its bands.
    const steps = [...new Set(NODES.filter((n) => n.strand === strand).map((n) => n.step))];
    const used: Set<number>[] = [];
    const rowOf = new Map<string, number>();
    for (const step of steps) {
      const bands = NODES.filter((n) => n.strand === strand && n.step === step).map((n) => bandIndex(n.band));
      let r = 0;
      while (used[r] && bands.some((b) => used[r].has(b))) r++;
      used[r] ??= new Set();
      bands.forEach((b) => used[r].add(b));
      rowOf.set(step, r);
    }
    const rows = Math.max(1, used.length);
    for (const n of NODES.filter((x) => x.strand === strand)) {
      nodes[n.id] = { id: n.id, x: columnX(bandIndex(n.band)), y: y + rowOf.get(n.step)! * (CARD_H + ROW_GAP) };
    }
    const height = rows * (CARD_H + ROW_GAP) - ROW_GAP;
    strands.push({ strand, name: STRAND_INFO[strand].name, y, height });
    y += height + STRAND_GAP;
  }
  const columns = BANDS.map((b, i) => ({ label: b, x: columnX(i) }));
  const goalX = columnX(BANDS.length);
  return { nodes, strands, columns, goal: { x: goalX, y: HEADER_H, height: y - STRAND_GAP - HEADER_H }, width: goalX + CARD_W, height: y };
}

/** Pairs of overlapping node cards (should be none). */
export function overlaps(l: Layout) {
  const ps = Object.values(l.nodes);
  const out: [string, string][] = [];
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      if (Math.abs(a.x - b.x) < CARD_W && Math.abs(a.y - b.y) < CARD_H) out.push([a.id, b.id]);
    }
  return out;
}

/**
 * The shortest prerequisite path from where she is to an SAT-level (T7) node:
 * breadth-first from every node she has reached (anything not locked) along
 * "unlocks" edges. Returns node ids from her end to the T7 end.
 */
export function pathToSat(reached: Set<string>): string[] {
  const prev = new Map<string, string | null>();
  const queue: string[] = [];
  for (const id of reached) {
    prev.set(id, null);
    queue.push(id);
  }
  if (!queue.length) for (const n of NODES.filter((x) => x.prereqs.length === 0 && x.band === 'T0')) (prev.set(n.id, null), queue.push(n.id));
  while (queue.length) {
    const id = queue.shift()!;
    if (NODE[id].band === 'T7') {
      const path: string[] = [];
      for (let c: string | null = id; c; c = prev.get(c) ?? null) path.unshift(c);
      // Start from the last node she has already reached.
      let start = 0;
      path.forEach((p, i) => {
        if (reached.has(p)) start = i;
      });
      return path.slice(start);
    }
    for (const d of DEPENDENTS[id]) {
      if (prev.has(d)) continue;
      prev.set(d, id);
      queue.push(d);
    }
  }
  return [];
}

/** The graph as Mermaid flowchart text, for docs. */
export function toMermaid(): string {
  const safe = (id: string) => id.replace(/[^a-zA-Z0-9]/g, '_');
  const lines = ['flowchart LR'];
  for (const b of BANDS) {
    lines.push(`  subgraph ${b}`);
    for (const n of NODES.filter((x) => x.band === b)) lines.push(`    ${safe(n.id)}["${n.name.replace(/"/g, "'")}${n.available ? '' : ' (later)'}"]`);
    lines.push('  end');
  }
  for (const n of NODES) for (const p of n.prereqs) lines.push(`  ${safe(p.id)} ${p.kind === 'key' ? '-.->' : '-->'} ${safe(n.id)}`);
  return lines.join('\n');
}
