import type { Choice, DataTable, LureType, Question } from '../content/types';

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

export function hintFor(choice: Choice, q?: Question) {
  if (choice.hint) return choice.hint;
  // Data questions: the feeling-story hints don't fit; point at the table instead.
  if (q?.sections?.some((s) => s.table) && q.evidence.some((e) => e.startsWith('t:'))) return 'Look again at the highlighted part of the table.';
  return (choice.lure && LURE_HINTS[choice.lure]) ?? 'Look at the highlighted sentence and try again.';
}

/** Sentence text with **bold** words. */
function Rich({ text, drama = false }: { text: string; drama?: boolean }) {
  const parts = text.split(drama ? /(\*\*.+?\*\*|_[^_]+_)/ : /(\*\*.+?\*\*)/);
  return <>{parts.map((part, i) => part.startsWith('**')
    ? <strong key={i}>{part.slice(2, -2)}</strong>
    : drama && part.startsWith('_')
      ? <em key={i} className="stage-direction">{part.slice(1, -1)}</em>
      : part)}</>;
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
                className={`passage-text${body > 3 || sections.length > 1 ? ' long' : ''}${section.paragraphs ? ' paragraph' : ''}${section.format ? ` ${section.format}` : ''}`}
              >
                {section.numbered && <span className="paragraph-number">{p + 1}</span>}
                {ids.map((id) => q.sentences.find((x) => x.id === id)!).map((x, line) => (
                  <span key={x.id} className={mark(x.id)}>
                    <Rich text={x.text} drama={section.format === 'drama'} />
                    {section.format ? (line < ids.length - 1 && <br />) : ' '}
                  </span>
                ))}
              </p>
            ))}
            {section.table && <DataTableView table={section.table} highlight={highlight} />}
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

const fmt = (v: string | number, decimals?: number) =>
  typeof v === 'number' ? v.toLocaleString('en-US', decimals === undefined ? undefined : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v;

/** Decimal places used in a column, so 52 shows as 52.0 next to 51.6 (JSON drops the trailing zero). */
const decimalsOf = (table: DataTable, col: number) =>
  Math.max(0, ...table.rows.map((r) => (typeof r.cells[col] === 'number' ? (String(r.cells[col]).split('.')[1]?.length ?? 0) : 0)));

/**
 * A real data table: title, column labels with units, rows, and a caption with the
 * note, agency and source. Evidence ids 't:<row>' and 't:<row>:<col>' highlight a
 * row or a cell. A table with a display hint also gets a simple chart above it.
 */
export function DataTableView({ table, highlight = [] }: { table: DataTable; highlight?: string[] }) {
  const rowOn = (id: string) => highlight.includes(`t:${id}`);
  const cellOn = (row: string, col: string) => rowOn(row) || highlight.includes(`t:${row}:${col}`);
  const decimals = table.columns.map((_, i) => decimalsOf(table, i));
  return (
    <figure className="data-table">
      {table.display && <DataChart table={table} />}
      <table>
        <caption>{table.title}</caption>
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c.key} scope="col">
                {c.label}
                {c.unit && <span className="unit"> ({c.unit})</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r.id} className={rowOn(r.id) ? 'evidence' : undefined}>
              {r.cells.map((v, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className={cellOn(r.id, table.columns[i].key) ? 'evidence' : undefined}>
                    {fmt(v)}
                  </th>
                ) : (
                  <td key={i} className={cellOn(r.id, table.columns[i].key) ? 'evidence' : undefined}>
                    {fmt(v, decimals[i])}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>
        {table.note && <span>{table.note} </span>}
        Source: {table.agency}.{' '}
        <a href={table.sourceUrl} target="_blank" rel="noreferrer">
          Data
        </a>
        {table.retrieved && <span>, retrieved {table.retrieved}</span>}.
      </figcaption>
    </figure>
  );
}

const SERIES = ['var(--accent)', 'var(--good)', 'var(--try)'];

/** A small hand-drawn bar or line chart of the table, for reading at a glance. */
export function DataChart({ table }: { table: DataTable }) {
  const d = table.display!;
  const xi = table.columns.findIndex((c) => c.key === d.x);
  const ys = d.y.map((k) => table.columns.findIndex((c) => c.key === k)).filter((i) => i >= 0);
  const vals = table.rows.flatMap((r) => ys.map((i) => Number(r.cells[i]))).filter((v) => Number.isFinite(v));
  if (xi < 0 || !ys.length || !vals.length) return null;
  const W = 420;
  const H = 180;
  const pad = { l: 44, r: 8, t: 10, b: 28 };
  const lo = Math.min(0, ...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / span);
  const n = table.rows.length;
  const band = (W - pad.l - pad.r) / n;
  const x = (i: number) => pad.l + band * (i + 0.5);
  // Skip x labels so they don't overlap (about 6.5 px a character at this size).
  const longest = Math.max(...table.rows.map((r) => String(r.cells[xi]).length));
  const labelEvery = Math.max(1, Math.ceil((longest * 6.5 + 6) / band));
  const label = table.columns.filter((_, i) => ys.includes(i)).map((c) => `${c.label}${c.unit ? ` (${c.unit})` : ''}`).join(', ');
  return (
    <svg className="data-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${d.kind === 'bar' ? 'Bar' : 'Line'} chart of ${label} by ${table.columns[xi].label}`}>
      <line x1={pad.l} y1={y(lo)} x2={W - pad.r} y2={y(lo)} className="axis" />
      <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} className="axis" />
      {[lo, hi].map((v) => (
        <text key={v} x={pad.l - 4} y={y(v) + 4} textAnchor="end" className="tick">
          {fmt(+v.toFixed(2))}
        </text>
      ))}
      {ys.map((col, si) =>
        d.kind === 'bar' ? (
          table.rows.map((r, i) => {
            const v = Number(r.cells[col]);
            const w = (band * 0.8) / ys.length;
            const x0 = pad.l + band * i + band * 0.1 + w * si;
            return <rect key={`${col}-${r.id}`} x={x0} width={w} y={Math.min(y(v), y(0 > lo ? 0 : lo))} height={Math.abs(y(v) - y(0 > lo ? 0 : lo))} fill={SERIES[si % SERIES.length]} />;
          })
        ) : (
          <polyline key={col} fill="none" stroke={SERIES[si % SERIES.length]} strokeWidth="2.5" points={table.rows.map((r, i) => `${x(i)},${y(Number(r.cells[col]))}`).join(' ')} />
        ),
      )}
      {table.rows.map((r, i) =>
        i % labelEvery === 0 ? (
          <text key={r.id} x={x(i)} y={H - 10} textAnchor="middle" className="tick">
            {String(r.cells[xi])}
          </text>
        ) : null,
      )}
    </svg>
  );
}
