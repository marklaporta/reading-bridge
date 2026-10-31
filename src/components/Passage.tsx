import type { Choice, LureType, Question } from '../content/types';

// Used when a lure has no hint of its own. All of them point her back at the story.
const LURE_HINTS: Partial<Record<LureType, string>> = {
  close: 'Close! That feeling is a lot like the right one. Look at the highlighted sentence.',
  'word-match': "That is in the passage, but it doesn't answer the question.",
  plausible: "Look again. The highlighted part doesn't say that.",
  'too-narrow': "That's only one part. Pick the one that fits the whole story.",
  'thinks-inferred': 'Look again: those words are in the story.',
  'thinks-stated': 'Look for those words. Are they really in the story, or did we figure it out?',
  literal: "That's what the words say, but not what they mean here. Read the next sentence.",
};

export function hintFor(choice: Choice) {
  return choice.hint ?? (choice.lure && LURE_HINTS[choice.lure]) ?? 'Look at the highlighted sentence and try again.';
}

/** Sentence text with **bold** words. */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;
}

/** The passage pane: a plain story, a fact passage with heading and picture, or two texts. */
export function Passage({ q, highlight }: { q: Question; highlight: string[] }) {
  const mark = (id: string) => (highlight.includes(id) ? 'evidence' : undefined);
  const sections = q.sections ?? [{ sentenceIds: q.sentences.map((x) => x.id) }];
  const body = q.sentences.filter((x) => !x.role).length;
  return (
    <div className={`passage-body${sections.length > 1 ? ' two' : ''}`}>
      {sections.map((section, n) => {
        const parts = section.sentenceIds.map((id) => q.sentences.find((x) => x.id === id)!);
        const heading = parts.find((x) => x.role === 'heading');
        const caption = parts.find((x) => x.role === 'caption');
        return (
          <div key={n} className="passage-section">
            {section.title && <p className="text-title">{section.title}</p>}
            {heading && <h3 className={`passage-heading ${mark(heading.id) ?? ''}`}>{heading.text}</h3>}
            {section.picture && (
              <figure className="picture">
                <span className="picture-art" aria-hidden="true">{section.picture}</span>
                {caption && <figcaption className={mark(caption.id)}>{caption.text}</figcaption>}
              </figure>
            )}
            {(section.paragraphs ?? [parts.filter((x) => !x.role).map((x) => x.id)]).map((ids, p) => (
              <p
                key={p}
                className={`passage-text${body > 3 || sections.length > 1 ? ' long' : ''}${section.paragraphs ? ' paragraph' : ''}`}
              >
                {section.numbered && <span className="paragraph-number">{p + 1}</span>}
                {ids.map((id) => q.sentences.find((x) => x.id === id)!).map((x) => (
                  <span key={x.id} className={mark(x.id)}>
                    <Rich text={x.text} />{' '}
                  </span>
                ))}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** A ring that fills as focused time goes by. */
export function Ring({ value, size = 44, stroke = 6, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        className="ring-fill"
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        strokeLinecap="round"
      />
    </svg>
  );
}
