import { useState } from 'react';
import { bank } from '../engine/items';
import { hintFor, Passage } from './Passage';
import { answerIndices, isCorrect } from '../content/types';
import { QuestionChoices } from './QuestionChoices';
import type { Item } from '../engine/items';

/** Dev only (?preview=<item id>): one question on its own, for checking content and screenshots. */
export function ItemPreview({ id }: { id: string }) {
  const item = bank().byId.get(id) ?? bank().items.find((i) => i.id.startsWith(id) || i.passageId === id);
  if (!item) return <p style={{ padding: 20 }}>No item {id}</p>;
  return <PreviewQuestion key={item.id} item={item} />;
}

function PreviewQuestion({ item }: { item: Item }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const q = item.question;
  const wrong = picked.filter((p) => !answerIndices(q).includes(p));
  const missed = wrong.length > 0;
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
          <QuestionChoices q={q} solved={solved} wrongPicks={wrong} checkedPicks={checked} onCheck={(pick) => {
            const indices = typeof pick === 'number' ? [pick] : pick;
            setPicked([...picked, ...indices]);
            setChecked(indices);
            setSolved(isCorrect(q, pick));
          }} />
          {missed && !solved && (
            <div className="feedback try">
              <strong>Not quite.</strong> {hintFor(q.choices[wrong[wrong.length - 1]], q)}
            </div>
          )}
          {solved && <div className="feedback good">{q.explanation}</div>}
        </section>
      </div>
    </main>
  );
}
