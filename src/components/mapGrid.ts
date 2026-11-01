// Grid placement for the skill map: one row per strand, one column per text band.
// Each step keeps the sub-row src/graph/layout.ts gives it, so a step reads as one
// line from left to right; the sizes here are the map's own (chips, not cards).
import { BANDS, bandIndex, NODES, STRANDS, STRAND_INFO, type Strand } from '../graph/graph';
import { layout } from '../graph/layout';

export const LABEL_W = 176;
export const COL_W = 164;
export const HEAD_H = 54;
export const CHIP_W = COL_W - 14;
export const CHIP_H = 42;
const CHIP_GAP = 8;
const ROW_PAD = 12;

export interface GridRow {
  strand: Strand;
  name: string;
  y: number;
  height: number;
}

export interface Grid {
  pos: Record<string, { x: number; y: number }>;
  rows: GridRow[];
  width: number;
  height: number;
}

export const colX = (band: number) => LABEL_W + band * COL_W;

export function grid(): Grid {
  const base = layout();
  const pos: Grid['pos'] = {};
  const rows: GridRow[] = [];
  let y = HEAD_H;
  for (const strand of STRANDS) {
    const ns = NODES.filter((n) => n.strand === strand);
    // Rank the base layout's distinct y values within the strand to get sub-row numbers.
    const ys = [...new Set(ns.map((n) => base.nodes[n.id].y))].sort((a, b) => a - b);
    for (const n of ns) {
      const r = ys.indexOf(base.nodes[n.id].y);
      pos[n.id] = { x: colX(bandIndex(n.band)) + (COL_W - CHIP_W) / 2, y: y + ROW_PAD + r * (CHIP_H + CHIP_GAP) };
    }
    const height = Math.max(1, ys.length) * (CHIP_H + CHIP_GAP) - CHIP_GAP + 2 * ROW_PAD;
    rows.push({ strand, name: STRAND_INFO[strand].name, y, height });
    y += height;
  }
  return { pos, rows, width: colX(BANDS.length) + 8, height: y + 16 };
}
