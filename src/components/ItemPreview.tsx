import { useState } from 'react';
import { bank } from '../engine/items';
import { hintFor, Passage } from './Passage';

/** Dev only (?preview=<item id>): one question on its own, for checking content and screenshots. */
export function ItemPreview({ id }: { id: string }) {
  const item = bank().byId.get(id) ?? bank().items.find((i) => i.id.startsWith(id) || i.passageId === id);
  const [picked, setPicked] = useState<number[]>([]);
  if (!item) return <p style={{ padding: 20 }}>No item {id}</p>;
  const q = item.question;
  const solved = picked.includes(q.answer);
  const missed = picked.some((p) => p !== q.answer);
  return (
    <main className="lesson">
      <header className="lesson-head">
        <div className="lesson-title">
          <span className="step-id">Preview</span> {item.target} · {item.origin}
        </div>
      </header>
      <div className="split">
        <section className="passage" aria-label="Story">
          <h2 className="pane-label">Read</h2>
          <Passage q={q} highlight={missed ? q.evidence : []} />
        </section>
        <section className="question" aria-label="Question">
          <h2 className="pane-label">Question</h2>
          <p className="prompt">{q.prompt}</p>
          <div className="choices">
            {q.choices.map((c, i) => (
              <button key={c.text} className={`choice ${solved && i === q.answer ? 'right' : picked.includes(i) && i !== q.answer ? 'wrong' : ''}`} onClick={() => setPicked([...picked, i])} disabled={solved || picked.includes(i)}>
                {c.text}
              </button>
            ))}
          </div>
          {missed && !solved && (
            <div className="feedback try">
              <strong>Not quite.</strong> {hintFor(q.choices[picked[picked.length - 1]], q)}
            </div>
          )}
          {solved && <div className="feedback good">{q.explanation}</div>}
        </section>
      </div>
    </main>
  );
}
