// The skill map: a read-only tech tree of every skill, from one sentence to SAT
// texts. It shows where she is; it never lets her pick what to practise (the
// scheduler decides).
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type WheelEvent as RWheelEvent } from 'react';
import { bank } from '../engine/items';
import { standardP } from '../engine/model';
import type { AppState } from '../engine/session';
import { DAY, statuses } from '../engine/srs';
import { BAND_INFO, BANDS, DEPENDENTS, friendlyName, NODE, NODES } from '../graph/graph';
import { CARD_H, CARD_W, HEADER_H, layout, pathToSat } from '../graph/layout';
import { LOOKS, nodeView, type Look } from '../graph/view';

interface Props {
  app: AppState;
  /** Nodes changed in the session just finished: they pulse. */
  highlight?: string[];
  onClose: () => void;
  /** Open with the path toward SAT shown, or a node's panel open (dev screenshots). */
  initialPath?: boolean;
  initialSelected?: string;
}

const LAYOUT = layout();

function wrap(text: string, max = 21): string[] {
  const words = text.split(' ');
  const lines: string[] = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length > max && cur) lines.push(w);
    else lines[lines.length - 1] = (cur + ' ' + w).trim();
  }
  if (lines.length > 2) return [lines[0], lines.slice(1).join(' ').slice(0, max - 1) + '…'];
  return lines;
}

function edgePath(fromId: string, toId: string) {
  const a = LAYOUT.nodes[fromId];
  const b = LAYOUT.nodes[toId];
  const x1 = a.x + CARD_W;
  const y1 = a.y + CARD_H / 2;
  const x2 = b.x;
  const y2 = b.y + CARD_H / 2;
  if (x2 <= x1) {
    // Same column (a step prerequisite at the same band): loop round the left side.
    const xl = Math.min(a.x, b.x) - 14;
    return `M ${a.x} ${y1} C ${xl} ${y1}, ${xl} ${y2}, ${b.x} ${y2}`;
  }
  const dx = (x2 - x1) / 2;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

const when = (t: number, now: number) => {
  if (!t) return 'never';
  const days = Math.round((t - now) / DAY);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
};

export function SkillMap({ app, highlight = [], onClose, initialPath = false, initialSelected }: Props) {
  const b = bank();
  const now = Date.now();
  const { progress, estimates, remediation } = app.learner;
  const status = useMemo(() => statuses(progress, estimates, b, now), [app]);
  const [selected, setSelected] = useState<string | undefined>(initialSelected);
  const [hover, setHover] = useState<string | undefined>();
  const [showPath, setShowPath] = useState(initialPath);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  const flagged = new Map(remediation.episodes.map((e) => [e.node, e]));
  const shoring = new Map(remediation.episodes.flatMap((e) => e.weak.filter((w) => !e.done.includes(w)).map((w) => [w, e] as const)));
  const reached = new Set(Object.entries(status).filter(([, s]) => s !== 'locked').map(([id]) => id));
  const satPath = useMemo(() => pathToSat(reached), [status]);
  const focus = hover ?? selected;
  const focusEdges = new Set<string>();
  if (focus) {
    for (const p of NODE[focus].prereqs) focusEdges.add(`${p.id}>${focus}`);
    for (const d of DEPENDENTS[focus]) focusEdges.add(`${focus}>${d}`);
  }
  const pathEdges = new Set(showPath ? satPath.slice(1).map((id, i) => `${satPath[i]}>${id}`) : []);

  const fit = () => {
    const el = wrapRef.current;
    if (!el) return;
    const k = Math.min(el.clientWidth / LAYOUT.width, el.clientHeight / LAYOUT.height, 1);
    setView({ x: (el.clientWidth - LAYOUT.width * k) / 2, y: 8, k });
  };
  useEffect(fit, []);

  const onWheel = (e: RWheelEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const k = Math.max(0.25, Math.min(2.5, view.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
    setView({ k, x: mx - ((mx - view.x) * k) / view.k, y: my - ((my - view.y) * k) / view.k });
  };
  const onDown = (e: RPointerEvent) => {
    if ((e.target as Element).closest('.map-node')) return;
    drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent) => {
    if (!drag.current) return;
    setView({ ...view, x: drag.current.vx + e.clientX - drag.current.x, y: drag.current.vy + e.clientY - drag.current.y });
  };

  const views = Object.fromEntries(
    NODES.map((n) => [n.id, nodeView(n.available, status[n.id], progress[n.id], now, flagged.has(n.id), standardP(estimates, n.id, b.standardB.get(n.id)!, now))]),
  );
  const confirmed = NODES.filter((n) => status[n.id] === 'confirmed').length;
  const learned = NODES.filter((n) => status[n.id] === 'reviewing' || status[n.id] === 'confirmed').length;

  return (
    <main className="map">
      <header className="map-head">
        <button className="link" onClick={onClose}>
          ← Back
        </button>
        <div className="map-title">
          <h1>My skill map</h1>
          <p>
            {confirmed} of {NODES.length} skills confirmed · {learned} learned
          </p>
        </div>
        <div className="band-bars" aria-label="Progress by text level">
          {BANDS.map((band) => {
            const ns = NODES.filter((n) => n.band === band);
            const done = ns.filter((n) => status[n.id] === 'reviewing' || status[n.id] === 'confirmed').length;
            return (
              <div key={band} className="band-bar" title={`${BAND_INFO[band].gradeLabel}: ${done} of ${ns.length}`}>
                <span className="band-bar-fill" style={{ height: `${(done / ns.length) * 100}%` }} />
                <span className="band-bar-label">{band}</span>
              </div>
            );
          })}
        </div>
        <div className="map-tools">
          <button className={`secondary small ${showPath ? 'on' : ''}`} aria-pressed={showPath} onClick={() => setShowPath(!showPath)}>
            Next steps toward SAT
          </button>
          <button className="secondary small" onClick={fit}>
            Fit to screen
          </button>
        </div>
      </header>
      {showPath && satPath.length > 0 && (
        <p className="sat-path">
          {satPath.map((id, i) => (
            <span key={id}>
              {i > 0 && ' → '}
              <button className="link" onClick={() => setSelected(id)}>
                {friendlyName(id)}
              </button>
            </span>
          ))}
        </p>
      )}

      <Legend />
      <div className="map-body">
        <div ref={wrapRef} className="map-canvas" onWheel={onWheel} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (drag.current = null)}>
          <svg width="100%" height="100%" role="img" aria-label="Skill map">
            <defs>
              <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" strokeWidth="2" />
              </pattern>
              <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" className="arrow-head" />
              </marker>
            </defs>
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {LAYOUT.columns.map((c, i) => (
                <text key={c.label} x={c.x + CARD_W / 2} y={HEADER_H - 16} className="map-col" textAnchor="middle">
                  {BAND_INFO[BANDS[i]].gradeLabel}
                </text>
              ))}
              <text x={LAYOUT.goal.x + CARD_W / 2} y={HEADER_H - 16} className="map-col" textAnchor="middle">
                Goal
              </text>
              <rect x={LAYOUT.goal.x} y={LAYOUT.goal.y} width={CARD_W} height={LAYOUT.goal.height} rx="16" className="goal" />
              <text x={LAYOUT.goal.x + CARD_W / 2} y={LAYOUT.goal.y + LAYOUT.goal.height / 2} textAnchor="middle" className="goal-text">
                🎯 SAT-ready
              </text>
              {LAYOUT.strands.map((s, i) => (
                <g key={s.strand}>
                  {i % 2 === 0 && <rect x={0} y={s.y - 8} width={LAYOUT.goal.x - 10} height={s.height + 16} className="strand-band" rx="10" />}
                  <text x={10} y={s.y + 22} className="strand-label">
                    {s.name}
                  </text>
                </g>
              ))}
              {NODES.flatMap((n) =>
                n.prereqs.map((p) => {
                  const key = `${p.id}>${n.id}`;
                  const sameStrand = NODE[p.id].strand === n.strand;
                  const on = focusEdges.has(key) || pathEdges.has(key);
                  if (!on && !sameStrand) return null;
                  return <path key={key} d={edgePath(p.id, n.id)} className={`edge ${on ? 'on' : ''} ${pathEdges.has(key) ? 'sat' : ''} ${p.kind}`} />;
                }),
              )}
              {[...shoring.entries()].map(([weak, e]) => (
                <path key={`rem-${weak}`} d={edgePath(weak, e.node)} className="edge remediation" markerStart="url(#arrow)" />
              ))}
              {NODES.map((n) => {
                const pos = LAYOUT.nodes[n.id];
                const v = views[n.id];
                const lines = wrap(n.name);
                const pulse = highlight.includes(n.id);
                const onPath = showPath && satPath.includes(n.id);
                return (
                  <g
                    key={n.id}
                    className={`map-node look-${v.look} ${selected === n.id ? 'selected' : ''} ${pulse ? 'pulse' : ''} ${onPath ? 'on-path' : ''}`}
                    transform={`translate(${pos.x} ${pos.y})`}
                    onClick={() => setSelected(n.id)}
                    onMouseEnter={() => setHover(n.id)}
                    onMouseLeave={() => setHover(undefined)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${friendlyName(n.id)}: ${v.label}`}
                    onKeyDown={(e) => e.key === 'Enter' && setSelected(n.id)}
                  >
                    <rect width={CARD_W} height={CARD_H} rx="10" className="card" />
                    {v.look === 'developing' && <rect width={CARD_W * v.fill} height={CARD_H} rx="10" className="card-fill" />}
                    {v.look === 'locked' && <rect width={CARD_W} height={CARD_H} rx="10" fill="url(#hatch)" opacity="0.35" />}
                    <text x={10} y={lines.length > 1 ? 21 : 30} className="card-text">
                      {lines.map((l, i) => (
                        <tspan key={i} x={10} dy={i ? 15 : 0}>
                          {l}
                        </tspan>
                      ))}
                    </text>
                    <text x={CARD_W - 10} y={18} textAnchor="end" className="card-icon" aria-hidden="true">
                      {v.icon}
                    </text>
                    {v.due && (
                      <text x={CARD_W - 10} y={CARD_H - 8} textAnchor="end" className="card-icon" aria-hidden="true">
                        ⏰
                      </text>
                    )}
                    {v.needsWork && (
                      <g transform={`translate(${CARD_W - 4} -6)`}>
                        <circle r="9" className="needs-work" />
                        <text textAnchor="middle" y="4" className="needs-work-text">
                          !
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
        {selected && <NodePanel id={selected} app={app} status={status[selected]} look={views[selected].look} onSelect={setSelected} onClose={() => setSelected(undefined)} />}
      </div>
    </main>
  );
}

function Legend() {
  const order: Look[] = ['locked', 'frontier', 'developing', 'reviewing', 'confirmed', 'later'];
  return (
    <aside className="legend" aria-label="Legend">
      {order.map((l) => (
        <span key={l} className={`legend-item look-${l}`}>
          <span className="legend-swatch" aria-hidden="true">
            {LOOKS[l].icon}
          </span>
          {LOOKS[l].label}
        </span>
      ))}
      <span className="legend-item">
        <span className="legend-swatch" aria-hidden="true">
          ⏰
        </span>
        Check due
      </span>
      <span className="legend-item">
        <span className="legend-swatch needs" aria-hidden="true">
          !
        </span>
        Needs work
      </span>
    </aside>
  );
}

function NodePanel({ id, app, status, look, onSelect, onClose }: { id: string; app: AppState; status: string; look: Look; onSelect: (id: string) => void; onClose: () => void }) {
  const b = bank();
  const now = Date.now();
  const n = NODE[id];
  const p = app.learner.progress[id];
  const items = b.byTarget.get(id) ?? [];
  // An example she has already seen if possible, so the map never previews an upcoming question.
  const seen = items.find((i) => app.learner.history[i.id]);
  const example = seen ?? items[items.length - 1];
  const chance = standardP(app.learner.estimates, id, b.standardB.get(id)!, now);
  const episodes = app.learner.remediation.episodes;
  const flagged = episodes.find((e) => e.node === id);
  const helping = episodes.find((e) => e.weak.includes(id) && !e.done.includes(id));
  return (
    <aside className="node-panel" aria-label={friendlyName(id)}>
      <button className="link close" onClick={onClose} aria-label="Close">
        ✕
      </button>
      <h2>{friendlyName(id)}</h2>
      <p>{n.description}</p>
      <p className={`state-pill look-${look}`}>
        {LOOKS[look].icon} {LOOKS[look].label}
      </p>
      {flagged && (
        <p className="why">
          {flagged.weak.length
            ? `Practising ${flagged.weak.map((w) => NODE[w].name.toLowerCase()).join(' and ')} first, then back to this.`
            : 'Practising this with easier questions for a bit.'}
        </p>
      )}
      {helping && <p className="why">Getting stronger at this helps with {NODE[helping.node].name.toLowerCase()}.</p>}
      {n.available ? (
        <dl className="facts">
          <dt>Chance on a typical question</dt>
          <dd>{Math.round(chance * 100)}%</dd>
          <dt>Answers</dt>
          <dd>
            {p?.seenTarget ?? 0} as the main skill, {p?.seenComponent ?? 0} as a helper skill
          </dd>
          <dt>Last practised</dt>
          <dd>{p ? when(p.lastPracticed, now) : 'never'}</dd>
          {(status === 'reviewing' || status === 'confirmed') && p && (
            <>
              <dt>Next check</dt>
              <dd>{when(p.due, now)}</dd>
            </>
          )}
        </dl>
      ) : (
        <p className="muted">Questions for this skill are coming later.</p>
      )}
      {example && (
        <div className="example">
          <h3>Example question</h3>
          <p className="example-text">{example.question.sentences.filter((s) => !s.role).map((s) => s.text.replace(/\*\*/g, '')).join(' ').slice(0, 180)}…</p>
          <p className="example-prompt">{example.question.prompt}</p>
          <ul>
            {example.question.choices.map((c) => (
              <li key={c.text}>{c.text}</li>
            ))}
          </ul>
        </div>
      )}
      <h3>Needs first</h3>
      <ul className="links">
        {n.prereqs.length ? (
          n.prereqs.map((q) => (
            <li key={q.id}>
              <button className="link" onClick={() => onSelect(q.id)}>
                {friendlyName(q.id)}
              </button>
            </li>
          ))
        ) : (
          <li className="muted">Nothing: a starting skill</li>
        )}
      </ul>
      <h3>Unlocks</h3>
      <ul className="links">
        {DEPENDENTS[id].length ? (
          DEPENDENTS[id].map((d) => (
            <li key={d}>
              <button className="link" onClick={() => onSelect(d)}>
                {friendlyName(d)}
              </button>
            </li>
          ))
        ) : (
          <li className="muted">The top of this skill</li>
        )}
      </ul>
    </aside>
  );
}

