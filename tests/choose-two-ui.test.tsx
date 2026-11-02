import { afterEach, describe, expect, it, vi } from 'vitest';
import { Children, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SessionView } from '../src/components/SessionView';
import { QuestionChoices } from '../src/components/QuestionChoices';
import { ItemPreview } from '../src/components/ItemPreview';
import { SkillMap } from '../src/components/SkillMap';
import { bank } from '../src/engine/items';
import { emptyApp, startSession } from '../src/engine/session';
import { answerIndices } from '../src/content/types';

// This repo uses Node-only Vitest. Keep hook state between component renders to
// exercise the real event handlers, then use React's server renderer to check the
// resulting markup. Timers/effects are excluded; scoring and the components are real.
interface HookState { slots: unknown[]; cursor: number }
const hooks = vi.hoisted(() => ({ current: undefined as HookState | undefined }));
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState<T>(initial: T | (() => T)) {
      const state = hooks.current;
      if (!state) return react.useState(initial);
      const i = state.cursor++;
      if (!(i in state.slots)) state.slots[i] = typeof initial === 'function' ? (initial as () => T)() : initial;
      return [state.slots[i] as T, (next: T | ((old: T) => T)) => {
        state.slots[i] = typeof next === 'function' ? (next as (old: T) => T)(state.slots[i] as T) : next;
      }];
    },
    useRef<T>(initial: T) {
      const state = hooks.current;
      if (!state) return react.useRef(initial);
      const i = state.cursor++;
      if (!(i in state.slots)) state.slots[i] = { current: initial };
      return state.slots[i];
    },
    useEffect(...args: Parameters<typeof react.useEffect>) {
      if (!hooks.current) return react.useEffect(...args);
    },
  };
});

function renderWithHooks<T>(state: HookState, render: () => T): T {
  state.cursor = 0;
  hooks.current = state;
  try { return render(); } finally { hooks.current = undefined; }
}

type ElementProps = { children?: ReactNode; disabled?: boolean; onClick?: () => void; 'aria-pressed'?: boolean };
function elements(node: ReactNode): ReactElement<ElementProps>[] {
  return Children.toArray(node).flatMap((child) => isValidElement<ElementProps>(child) ? [child, ...elements(child.props.children)] : []);
}

const b = bank();
const item = b.items.find((i) => Array.isArray(i.question.answer))!;
const keys = answerIndices(item.question);
const wrong = item.question.choices.findIndex((c) => c.lure);
const at = Date.UTC(2026, 10, 1);

function setup() {
  vi.useFakeTimers();
  vi.setSystemTime(at);
  vi.stubGlobal('window', {});
  let app = startSession(emptyApp(), 15, at, b);
  app = { ...app, session: { ...app.session!, tip: undefined, block: {
    passageId: item.passageId, items: [{ itemId: item.id, mode: 'new', predicted: 0.7 }], index: 0, wrongPicks: [], solved: false,
  } } };
  const sessionHooks = { slots: [], cursor: 0 };
  const choiceHooks = { slots: [], cursor: 0 };
  const onChange = vi.fn((next: typeof app) => { app = next; });
  const onEnd = vi.fn();
  const session = () => renderWithHooks(sessionHooks, () => SessionView({ app, onChange, onEnd }));
  const choices = () => {
    const child = elements(session()).find((el) => el.type === QuestionChoices) as ReactElement<ComponentProps<typeof QuestionChoices>>;
    return renderWithHooks(choiceHooks, () => QuestionChoices(child.props));
  };
  const button = (label: string) => elements(choices()).find((el) => el.type === 'button' && el.props.children === label)!;
  const choose = (index: number) => {
    const el = button(item.question.choices[index].text);
    expect(el.props.disabled).toBeFalsy();
    el.props.onClick!();
  };
  const check = () => {
    const el = button('Check');
    expect(el.props.disabled).toBe(false);
    vi.setSystemTime(at + 120_000);
    el.props.onClick!();
  };
  return { app: () => app, choices, session, button, choose, check, onChange };
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('choose-two UI', () => {
  it('toggles choices without scoring, limits selection to two, and scores only on Check', () => {
    const ui = setup();
    expect(renderToStaticMarkup(ui.choices())).toContain('Choose two.');
    expect(ui.button('Check').props.disabled).toBe(true);
    ui.choose(keys[0]);
    expect(ui.button(item.question.choices[keys[0]].text).props['aria-pressed']).toBe(true);
    expect(ui.button('Check').props.disabled).toBe(true);
    ui.choose(keys[0]);
    expect(ui.button(item.question.choices[keys[0]].text).props['aria-pressed']).toBe(false);
    ui.choose(keys[1]);
    ui.choose(keys[0]);
    expect(ui.button(item.question.choices[wrong].text).props.disabled).toBe(true);
    expect(ui.onChange).not.toHaveBeenCalled();
    expect(ui.app().session!.answers).toHaveLength(0);
    ui.check();
    expect(ui.onChange).toHaveBeenCalledOnce();
    expect(ui.app().session!.answers[0]).toMatchObject({ correct: true, rapid: false });
    expect(ui.app().session!.block!.solved).toBe(true);
    const html = renderToStaticMarkup(ui.choices());
    expect(html.match(/class="choice right/g)).toHaveLength(2);
    expect(html).not.toContain('>Check<');
  });

  it('marks a mixed pair as a miss, shows both pick states, and lets the reader repair it without credit', () => {
    const ui = setup();
    ui.choose(keys[0]);
    ui.choose(wrong);
    ui.check();
    expect(ui.app().session!.answers[0].correct).toBe(false);
    let html = renderToStaticMarkup(ui.choices());
    expect(html.match(/class="choice right/g)).toHaveLength(1);
    expect(html.match(/class="choice wrong/g)).toHaveLength(1);
    expect(html).toContain('1 of 2 selected');
    expect(ui.button('Check').props.disabled).toBe(true);
    expect(renderToStaticMarkup(ui.session())).toContain('Not quite.');
    ui.choose(keys[1]);
    ui.check();
    expect(ui.app().session!.block!.solved).toBe(true);
    expect(ui.app().session!.answers).toHaveLength(1);
    expect(ui.app().session!.answers[0].correct).toBe(false);
    html = renderToStaticMarkup(ui.session());
    expect(html).toContain('That’s it.');
    expect(html).toContain('Next');
  });

  it('restores checked-pair feedback and selection after a reload', () => {
    const html = renderToStaticMarkup(<QuestionChoices q={item.question} solved={false} wrongPicks={[wrong]} checkedPicks={[keys[0], wrong]} onCheck={() => {}} />);
    expect(html).toContain('1 of 2 selected');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).toContain('class="choice right');
    expect(html).toContain('class="choice wrong');
  });

  it('renders the format in dev preview and skill map examples', () => {
    const preview = renderToStaticMarkup(<ItemPreview id={item.id} />);
    expect(preview).toContain('Choose two.');
    expect(preview).toContain('>Check<');
    expect(preview.match(/class="choice /g)).toHaveLength(4);
    const app = emptyApp();
    // A seen example takes precedence in the map.
    app.learner.history[item.id] = at;
    const map = renderToStaticMarkup(<SkillMap app={app} initialSelected={item.target} onClose={() => {}} />);
    expect(map).toContain(item.question.prompt);
    expect(map).toContain('Choose two.');
  });

  it('keeps a single-answer click immediate, with no Check button', () => {
    const single = b.items.find((i) => !Array.isArray(i.question.answer))!;
    const onCheck = vi.fn();
    const tree = renderWithHooks({ slots: [], cursor: 0 }, () => QuestionChoices({ q: single.question, solved: false, wrongPicks: [], onCheck }));
    const buttons = elements(tree).filter((el) => el.type === 'button');
    expect(buttons).toHaveLength(4);
    buttons[0].props.onClick!();
    expect(onCheck).toHaveBeenCalledWith(0);
    expect(renderToStaticMarkup(tree)).not.toContain('Check');
  });
});
