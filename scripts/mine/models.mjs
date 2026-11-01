// Which model and effort each model stage uses, by band. One table, so the
// defaults are easy to see and change; any of it can be overridden per run
// (--writer-model, --reviewer-model, --blind-model, --effort, --writer-effort,
// --reviewer-effort, --blind-effort). Effort is passed to `claude -p --effort`
// (low, medium, high, xhigh, max).

export const DEFAULTS = {
  T0: { writer: ['haiku', 'low'], reviewer: ['sonnet', 'low'], blind: ['haiku', 'low'] },
  T1: { writer: ['haiku', 'low'], reviewer: ['sonnet', 'low'], blind: ['haiku', 'low'] },
  T2: { writer: ['haiku', 'low'], reviewer: ['sonnet', 'low'], blind: ['haiku', 'low'] },
  T3: { writer: ['haiku', 'low'], reviewer: ['sonnet', 'low'], blind: ['haiku', 'low'] },
  T4: { writer: ['sonnet', 'medium'], reviewer: ['sonnet', 'medium'], blind: ['haiku', 'low'] },
  T5: { writer: ['sonnet', 'medium'], reviewer: ['sonnet', 'medium'], blind: ['haiku', 'low'] },
  // A stronger model is better at answering from background knowledge, so the
  // no-passage check is stricter with it.
  T6: { writer: ['opus', 'high'], reviewer: ['opus', 'high'], blind: ['sonnet', 'medium'] },
  T7: { writer: ['opus', 'high'], reviewer: ['opus', 'high'], blind: ['sonnet', 'medium'] },
};
/** SAT-style paired passages use the T7 settings. */
export const PAIRED = DEFAULTS.T7;

const TIERS = ['haiku', 'sonnet', 'opus'];
/** Skills that need more careful questions: one model tier up in any band. */
export const BUMPED_STRANDS = ['infer', 'argument', 'structure', 'pov', 'compare'];

/** From T5 up, sentence-level skills (the sentences strand) also go one tier up. */
export const BUMPED_FROM_T5 = ['sentences'];

/** Grammar and usage needs exactly one right answer: its reviewer is always opus at high effort. */
export const REVIEWER_BUMPED = ['conventions'];
const STRICT_REVIEWER = ['opus', 'high'];

export const bumped = (target, stage) => {
  const [id, band = ''] = String(target ?? '').split('@');
  const strand = id.split('.')[0];
  return BUMPED_STRANDS.includes(strand) || (BUMPED_FROM_T5.includes(strand) && band >= 'T5') || (stage === 'reviewer' && REVIEWER_BUMPED.includes(strand));
};
const up = (model) => TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(model) + 1)] ?? model;

/**
 * The model and effort for a stage. `targets` are the skills the stage is about
 * (unknown for the writer, which picks them). Overrides come from the command line.
 */
export function pick(stage, band, targets = [], overrides = {}, paired = false) {
  const [model0, effort0] = (paired ? PAIRED : DEFAULTS[band])[stage];
  const strict = stage === 'reviewer' && targets.some((t) => REVIEWER_BUMPED.includes(String(t).split('.')[0]));
  const model = overrides[`${stage}Model`] ?? (strict ? STRICT_REVIEWER[0] : targets.some((t) => bumped(t, stage)) ? up(model0) : model0);
  const effort = overrides[`${stage}Effort`] ?? overrides.effort ?? (strict ? STRICT_REVIEWER[1] : effort0);
  return { model, effort };
}
