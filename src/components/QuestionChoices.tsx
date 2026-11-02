import { useEffect, useRef, useState } from 'react';
import { answerIndices, type Question } from '../content/types';

/** Shared by practice and the dev preview. Native buttons support Tab, Space and Enter. */
export function QuestionChoices({ q, solved, wrongPicks, checkedPicks = [], onCheck }: {
  q: Question;
  solved: boolean;
  wrongPicks: number[];
  checkedPicks?: number[];
  onCheck: (pick: number | number[]) => void;
}) {
  const keys = answerIndices(q);
  const two = Array.isArray(q.answer);
  const [selected, setSelected] = useState<number[]>(() => checkedPicks.filter((i) => keys.includes(i)));
  const group = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // A miss disables Check until the pair is repaired. Keep keyboard users at
    // the choices instead of leaving focus on that newly disabled button.
    if (two && checkedPicks.length && !solved) {
      group.current?.querySelector<HTMLButtonElement>('button:not(:disabled):not([aria-pressed="true"])')?.focus();
    }
  }, [checkedPicks, solved, two]);
  const toggle = (i: number) => setSelected((old) => old.includes(i) ? old.filter((p) => p !== i) : old.length < 2 ? [...old, i] : old);
  return <>
    {two && <p className="choose-instruction">Choose two.</p>}
    <div ref={group} className="choices" role="group" aria-label={two ? 'Choose two answers' : 'Choose an answer'}>
      {q.choices.map((c, i) => {
        const right = keys.includes(i) && (solved || checkedPicks.includes(i));
        const wrong = wrongPicks.includes(i);
        const state = right ? 'right' : wrong ? 'wrong' : '';
        return <button type="button" key={c.text}
          className={`choice ${state} ${two && selected.includes(i) ? 'selected' : ''}`}
          aria-pressed={two ? selected.includes(i) : undefined}
          aria-label={right ? `${c.text} — Right` : wrong ? `${c.text} — Not quite` : undefined}
          onClick={() => two ? toggle(i) : onCheck(i)}
          disabled={solved || wrong || (two && selected.length === 2 && !selected.includes(i))}>
          {c.text}
        </button>;
      })}
    </div>
    {two && !solved && <>
      <p className="selection-count" role="status">{selected.length} of 2 selected</p>
      <button type="button" className="primary check-answer" disabled={selected.length !== 2} onClick={() => {
        onCheck(selected);
        setSelected(selected.filter((i) => keys.includes(i)));
      }}>Check</button>
    </>}
  </>;
}
