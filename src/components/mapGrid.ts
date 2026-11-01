// Grid placement for the skill map: one row per strand, one column per text band.
// Each step keeps the sub-row src/graph/layout.ts gives it, so a step reads as one
// line from left to right. Inside a band, a skill sits a small step to the right of
// every same-band skill it needs (its longest chain of same-band prerequisites), so
// a prerequisite is always to the left of what needs it. Bands widen to fit.
import { BANDS, bandIndex, NODE, NODES, STRANDS, STRAND_INFO, type Strand } from '../graph/graph';
import { layout } from '../graph/layout';

export const LABEL_W = 176;
export const CHIP_W = 144;
export const CHIP_H = 42;
/** Shift per same-band prerequisite level: about an eighth of a chip. */
export const STEP_X = 18;
const BAND_GAP = 22;
const CHIP_GAP = 8;
const ROW_PAD = 12;
export const HEAD_H = 54;

export interface GridRow {
  strand: Strand;
  name: string;
  y: number;
  height: number;
}

export interface Grid {
  pos: Record<string, { x: number; y: number }>;
  rows: GridRow[];
  /** Left edge and width of each band's column. */
  bands: { x: number; width: number }[];
  /** Same-band prerequisite depth of each node (0 = needs nothing else in its band). */
  depth: Record<string, number>;
  width: number;
  height: number;
}

export function grid(): Grid {
  const base = layout();

  const depth: Record<string, number> = {};
  const depthOf = (id: string): number =>
    (depth[id] ??= Math.max(0, ...NODE[id].prereqs.filter((p) => NODE[p.id].band === NODE[id].band).map((p) => depthOf(p.id) + 1)));
  NODES.forEach((n) => depthOf(n.id));

  const bands: Grid['bands'] = [];
  let x = LABEL_W;
  for (const band of BANDS) {
    const deepest = Math.max(0, ...NODES.filter((n) => n.band === band).map((n) => depth[n.id]));
    const width = CHIP_W + deepest * STEP_X + BAND_GAP;
    bands.push({ x, width });
    x += width;
  }

  const pos: Grid['pos'] = {};
  const rows: GridRow[] = [];
  let y = HEAD_H;
  for (const strand of STRANDS) {
    const ns = NODES.filter((n) => n.strand === strand);
    // Rank the base layout's distinct y values within the strand to get sub-row numbers.
    const ys = [...new Set(ns.map((n) => base.nodes[n.id].y))].sort((a, b) => a - b);
    for (const n of ns) {
      const r = ys.indexOf(base.nodes[n.id].y);
      pos[n.id] = { x: bands[bandIndex(n.band)].x + BAND_GAP / 2 + depth[n.id] * STEP_X, y: y + ROW_PAD + r * (CHIP_H + CHIP_GAP) };
    }
    const height = Math.max(1, ys.length) * (CHIP_H + CHIP_GAP) - CHIP_GAP + 2 * ROW_PAD;
    rows.push({ strand, name: STRAND_INFO[strand].name, y, height });
    y += height;
  }
  return { pos, rows, bands, depth, width: x + 8, height: y + 16 };
}
