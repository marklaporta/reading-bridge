import { afterEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SessionView } from '../src/components/SessionView';
import { SatView } from '../src/components/SatView';
import { bank } from '../src/engine/items';
import { itemTimeLimit, SAT_SECONDS } from '../src/engine/pacing';
import { drawSatModule } from '../src/engine/sat';
import { emptyApp, startSession, type AppState } from '../src/engine/session';

interface Hooks { slots: unknown[]; cursor: number; effects: (() => void | (() => void))[] }
const hooks = vi.hoisted(() => ({ current: undefined as Hooks | undefined }));
vi.mock('react', async (original) => {
  const react = await original<typeof import('react')>();
  return {
    ...react,
    useState<T>(initial: T | (() => T)) {
      const h = hooks.current;
      if (!h) return react.useState(initial);
      const i = h.cursor++;
      if (!(i in h.slots)) h.slots[i] = typeof initial === 'function' ? (initial as () => T)() : initial;
      return [h.slots[i], (next: T) => { h.slots[i] = next; }];
    },
    useRef<T>(initial: T) {
      const h = hooks.current;
      if (!h) return react.useRef(initial);
      const i = h.cursor++;
      if (!(i in h.slots)) h.slots[i] = { current: initial };
      return h.slots[i];
    },
    useEffect(effect: () => void | (() => void)) {
      if (hooks.current) hooks.current.effects.push(effect);
    },
  };
});
vi.mock('../src/engine/focus', () => ({ FocusTimer: class {
  focusedSeconds = 0;
  start() {}
  stop() { return 0; }
  flushNow() {}
} }));
const cleanups: (() => void)[] = [];
function setup() {
  vi.useFakeTimers();
  vi.setSystemTime(1_800_000_000_000);
  vi.stubGlobal('window', { addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal('document', { querySelector() {}, addEventListener() {}, removeEventListener() {}, visibilityState: 'visible' });
}
function render<T>(h: Hooks, fn: () => T, effects = false) {
  hooks.current = h;
  h.cursor = 0;
  h.effects = [];
  let result: T;
  try { result = fn(); } finally { hooks.current = undefined; }
  if (effects) for (const effect of h.effects) {
    const cleanup = effect();
    if (cleanup) cleanups.push(cleanup);
  }
  return result;
}
afterEach(() => {
  cleanups.splice(0).forEach((fn) => fn());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('the mounted practice countdown actually records a miss without any click', () => {
  setup();
  const b = bank();
  const item = b.byTarget.get('strategy.on-the-clock@T7')![0];
  let app = startSession(emptyApp(), 15, Date.now(), b);
  app = { ...app, session: { ...app.session!, tip: undefined, block: { passageId: item.passageId, items: [{ itemId: item.id, mode: 'new', predicted: 0.8 }], index: 0, solved: false, wrongPicks: [] } } };
  const h: Hooks = { slots: [], cursor: 0, effects: [] };
  const view = () => SessionView({ app, onChange: (next) => { app = next; }, onEnd: () => {} });
  render(h, view, true);
  expect(app.session!.block!.deadline).toBe(Date.now() + itemTimeLimit(item)! * 1000);
  vi.advanceTimersByTime(itemTimeLimit(item)! * 1000);
  expect(app.session!.answers).toHaveLength(1);
  expect(app.session!.answers[0]).toMatchObject({ correct: false, timedOut: true });
  const html = renderToStaticMarkup(render(h, view));
  expect(html).toContain('0:00 left');
  expect(html).toContain('Time’s up.');
});

it('the mounted module countdown expires into the result screen and does not restart on render', () => {
  setup();
  const b = bank();
  let app: AppState = emptyApp();
  app.satModule = { seed: 1, startedAt: Date.now(), deadline: Date.now() + SAT_SECONDS * 1000, itemIds: drawSatModule(b, app.learner, 1)!, answers: [], harderSecondHalf: false };
  const h: Hooks = { slots: [], cursor: 0, effects: [] };
  const view = () => SatView({ app, onChange: (next) => { app = next; }, onClose: () => {} });
  render(h, view, true);
  vi.advanceTimersByTime(SAT_SECONDS * 1000);
  expect(app.satModule).toBeUndefined();
  expect(app.satResult).toMatchObject({ correct: 0, total: 27, passed: false });
  const html = renderToStaticMarkup(render(h, view));
  expect(html).toContain('SAT check complete');
  expect(html).toContain('0 of 27 correct');
  expect(html).toContain('Done');
});
