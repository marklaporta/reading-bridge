// How a node looks on the skill map, from its state. Colour is never the only cue:
// each state has its own icon and pattern too.
import { EVIDENCE, type NodeProgress, type Status } from '../engine/srs';

export type Look = 'locked' | 'frontier' | 'developing' | 'reviewing' | 'confirmed' | 'later' | 'skipped';

export interface NodeView {
  look: Look;
  icon: string;
  label: string;
  /** 0 to 1: how far toward developed (developing only). */
  fill: number;
  due: boolean;
  needsWork: boolean;
}

export const LOOKS: Record<Look, { icon: string; label: string }> = {
  locked: { icon: '🔒', label: 'Locked' },
  frontier: { icon: '▶', label: 'Ready to start' },
  developing: { icon: '◐', label: 'Learning' },
  reviewing: { icon: '✓', label: 'Learned, checking it sticks' },
  confirmed: { icon: '★', label: 'Confirmed' },
  later: { icon: '…', label: 'Coming later' },
  skipped: { icon: '↷', label: 'Skipped: no questions yet' },
};

export function nodeView(available: boolean, status: Status, p: NodeProgress | undefined, now: number, needsWork = false, predicted = 0): NodeView {
  const look: Look = !available ? (status === 'skipped' ? 'skipped' : 'later') : status === 'skipped' ? 'later' : status;
  // Developing: right answers toward the EVIDENCE.correct needed, and predicted success toward 0.9.
  const fill = look === 'developing' && p ? Math.min(1, 0.5 * Math.min(1, p.correct / EVIDENCE.correct) + 0.5 * Math.min(1, predicted / 0.9)) : look === 'reviewing' || look === 'confirmed' ? 1 : 0;
  const due = (look === 'reviewing' || look === 'confirmed') && !!p && p.due <= now;
  return { look, icon: LOOKS[look].icon, label: LOOKS[look].label, fill, due, needsWork };
}
