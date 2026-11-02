// The skill map: a read-only tech tree of every skill, from one sentence to SAT
// texts. It shows where she is; it never lets her pick what to practise (the
// scheduler decides). Strands are rows and text bands are columns, inside a
// native scroll area: scroll or drag pans, pinch or ctrl+scroll zooms.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { bank } from '../engine/items';
import { standardP } from '../engine/model';
import type { AppState } from '../engine/session';
import { DAY, statuses } from '../engine/srs';
import { BAND_INFO, BANDS, DEPENDENTS, friendlyName, NODE, NODES, SUMMITS } from '../graph/graph';
import { LOOKS, nodeView, type Look } from '../graph/view';
import { CHIP_H, CHIP_W, grid, HEAD_H, LABEL_W } from './mapGrid';
import './SkillMap.css';

interface Props {
  app: AppState;
  /** Nodes changed in the session just finished: they pulse. */
  highlight?: string[];
  onClose: () => void;
  /** Open with "what's next" shown, or a node's panel open (dev screenshots). */
  initialPath?: boolean;
  initialSelected?: string;
}

const GRID = grid();
const MIN_Z = 0.45;
const MAX_Z = 1.8;
const clampZ = (z: number) => Math.min(MAX_Z, Math.max(MIN_Z, z));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const when = (t: number, now: number) => {
  if (!t) return 'never';
  const days = Math.round((t - now) / DAY);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
};

const learnedLook = (l: Look) => l === 'reviewing' || l === 'confirmed';

/** A step's own line from one band to the next: always drawn as a straight track. */
function isTrack(from: string, to: string) {
  const a = GRID.pos[from];
  const c = GRID.pos[to];
  return NODE[from].strand === NODE[to].strand && a.y === c.y && c.x > a.x;
}

/** Prerequisites from other strands: the ones a row alone does not show. */
const OTHER_NEEDS = Object.fromEntries(NODES.map((n) => [n.id, n.prereqs.filter((p) => !isTrack(p.id, n.id)).length]));

/** A curve from one chip's right edge to another's left edge, in row-area coordinates. */
function linkPath(from: string, to: string) {
  const a = GRID.pos[from];
  const c = GRID.pos[to];
  const y1 = a.y - HEAD_H + CHIP_H / 2;
  const y2 = c.y - HEAD_H + CHIP_H / 2;
  if (c.x < a.x + CHIP_W + 8) {
    // Same band, so the chips overlap in x: loop round the left side, wider for longer jumps so loops do not stack.
    const xl = Math.min(a.x, c.x) - 8 - Math.min(40, Math.abs(y2 - y1) * 0.1);
    return `M ${a.x} ${y1} C ${xl} ${y1}, ${xl} ${y2}, ${c.x} ${y2}`;
  }
  const x1 = a.x + CHIP_W;
  const dx = (c.x - x1) / 2;
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${c.x - dx} ${y2}, ${c.x} ${y2}`;
}

export function SkillMap({ app, highlight = [], onClose, initialPath = false, initialSelected }: Props) {
  const b = bank();
  const now = Date.now();
  const { progress, estimates, remediation } = app.learner;
  const status = useMemo(() => statuses(progress, estimates, b, now), [app]);
  const [selected, setSelected] = useState<string | undefined>(initialSelected);
  const [showNext, setShowNext] = useState(initialPath);
  const [hover, setHover] = useState<string | undefined>();
  const [z, setZ] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  // World point to keep under a viewport point while the zoom changes.
  const anchor = useRef<{ wx: number; wy: number; cx: number; cy: number } | null>(null);
  const zRef = useRef(z);
  zRef.current = z;
  const drag = useRef<{ x: number; y: number; sl: number; st: number; moved: boolean; id: number } | null>(null);
  const justDragged = useRef(false);

  const flagged = new Map(remediation.episodes.map((e) => [e.node, e]));
  const views = Object.fromEntries(
    NODES.map((n) => [n.id, nodeView(n.available, status[n.id], progress[n.id], now, flagged.has(n.id), standardP(estimates, n.id, b.standardB.get(n.id)!, now), SUMMITS.has(n.id))]),
  );
  const confirmed = NODES.filter((n) => status[n.id] === 'confirmed').length;
  const learned = NODES.filter((n) => learnedLook(views[n.id].look)).length;
  const skipped = NODES.filter((n) => views[n.id].look === 'skipped').length;
  const ready = NODES.filter((n) => n.available).length;
  const needs = new Set(selected ? NODE[selected].prereqs.map((p) => p.id) : []);
  const unlocks = new Set(selected ? DEPENDENTS[selected] : []);
  // Lines for the selected skill, or the hovered one when nothing is selected.
  const focus = selected ?? hover;
  const focusLinks = focus
    ? [...NODE[focus].prereqs.map((p) => [p.id, focus] as const), ...DEPENDENTS[focus].map((d) => [focus, d] as const)].filter(([a, c]) => !isTrack(a, c))
    : [];

  /** Zoom to z2 keeping the world point under viewport point (cx, cy) still. */
  const zoomTo = (z2: number, cx?: number, cy?: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const k = clampZ(z2);
    const x = cx ?? el.clientWidth / 2;
    const y = cy ?? el.clientHeight / 2;
    anchor.current = { wx: (el.scrollLeft + x) / zRef.current, wy: (el.scrollTop + y) / zRef.current, cx: x, cy: y };
    setZ(k);
  };
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const a = anchor.current;
    if (!el || !a) return;
    el.scrollLeft = a.wx * z - a.cx;
    el.scrollTop = a.wy * z - a.cy;
    anchor.current = null;
  }, [z]);

  const fitZ = () => {
    const el = scrollRef.current;
    return el ? clampZ(Math.min(1.15, el.clientWidth / GRID.width)) : 1;
  };
  const fit = () => {
    anchor.current = { wx: 0, wy: 0, cx: 0, cy: 0 };
    setZ(fitZ());
  };

  // Open fitted to the width, scrolled so the columns she is working in are in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Never open smaller than 80%: below that the names get hard to read, and it scrolls instead.
    const k = Math.max(0.8, fitZ());
    let band = 0;
    NODES.forEach((n) => {
      const l = views[n.id].look;
      if (l === 'frontier' || l === 'developing' || learnedLook(l)) band = Math.max(band, BANDS.indexOf(n.band));
    });
    const target = initialSelected ? GRID.pos[initialSelected] : undefined;
    anchor.current = target
      ? { wx: target.x, wy: target.y, cx: el.clientWidth / 2, cy: el.clientHeight / 2 }
      : { wx: GRID.bands[Math.max(0, band - 2)].x - LABEL_W, wy: 0, cx: 0, cy: 0 };
    setZ(k);
    if (k === zRef.current) {
      // No zoom change, so the layout effect will not run: scroll now.
      const a = anchor.current;
      el.scrollLeft = a.wx * k - a.cx;
      el.scrollTop = a.wy * k - a.cy;
      anchor.current = null;
    }
  }, []);

  // Pinch and ctrl/cmd+wheel zoom; plain wheel and two-finger swipes scroll natively.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const local = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return [x - r.left, y - r.top] as const;
    };
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const [cx, cy] = local(e.clientX, e.clientY);
      // Trackpad pinches arrive as small ctrl+wheel deltas; mouse wheels as big ones.
      const step = Math.max(-0.25, Math.min(0.25, -e.deltaY * (e.deltaMode ? 0.05 : 0.01)));
      zoomTo(zRef.current * Math.exp(step), cx, cy);
    };
    // Safari on a Mac sends pinches as gesture events.
    let gz = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      gz = zRef.current;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      const [cx, cy] = local(g.clientX, g.clientY);
      zoomTo(gz * g.scale, cx, cy);
    };
    // Touch screens: two-finger pinch.
    let pinch: { d: number; z: number } | null = null;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch = { d: dist(e.touches), z: zRef.current };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const [cx, cy] = local((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
      zoomTo((pinch.z * dist(e.touches)) / pinch.d, cx, cy);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGestureStart);
    el.addEventListener('gesturechange', onGestureChange);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGestureChange);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  // Mouse drag pans. Capture starts only once the pointer moves, so a plain click still reaches the chip.
  const onDown = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = scrollRef.current!;
    drag.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false, id: e.pointerId };
  };
  const onMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) {
      d.moved = true;
      scrollRef.current!.setPointerCapture(d.id);
      scrollRef.current!.classList.add('dragging');
    }
    scrollRef.current!.scrollLeft = d.sl - dx;
    scrollRef.current!.scrollTop = d.st - dy;
  };
  const onUp = () => {
    if (drag.current?.moved) {
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 0);
    }
    drag.current = null;
    scrollRef.current?.classList.remove('dragging');
  };

  const select = (id: string) => {
    if (justDragged.current) return;
    setSelected(id);
    // Bring it into view when picked from the panel's links.
    requestAnimationFrame(() => document.getElementById(`chip-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') zoomTo(z * 1.2);
    else if (e.key === '-') zoomTo(z / 1.2);
    else if (e.key === 'Escape') setSelected(undefined);
  };

  const bodyH = GRID.height - HEAD_H;

  return (
    <main className="map">
      <header className="map-head">
        <button className="link" onClick={onClose}>
          ← Back
        </button>
        <div className="map-title">
          <h1>My skill map</h1>
          <p>
            {learned} skills learned · {confirmed} confirmed{skipped ? ` · ${skipped} skipped (no questions yet)` : ''}
            {ready + skipped < NODES.length ? ` · ${NODES.length - ready - skipped} coming later` : ''}
          </p>
        </div>
        <button className={`secondary small next-toggle ${showNext ? 'on' : ''}`} aria-pressed={showNext} onClick={() => setShowNext(!showNext)}>
          ▶ What's next
        </button>
        <Legend due={NODES.some((n) => views[n.id].due)} needsWork={NODES.some((n) => views[n.id].needsWork)} />
      </header>

      <div className="map-body">
        <div className="map-stage">
          <div
            ref={scrollRef}
            className="map-scroll"
            tabIndex={0}
            aria-label="Skill map. Scroll or drag to move, pinch or Ctrl and scroll to zoom."
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
            onClick={(e) => {
              // A click on empty map (not a drag) closes the details.
              if (!justDragged.current && !(e.target as Element).closest('.chip')) setSelected(undefined);
            }}
          >
            <div className={`map-world ${selected ? 'has-focus' : ''} ${showNext ? 'show-next' : ''}`} style={{ zoom: z, width: GRID.width, height: GRID.height }}>
              <div className="map-cols" style={{ height: HEAD_H, width: GRID.width }}>
                <div className="map-corner" style={{ width: LABEL_W }} />
                {BANDS.map((band, bi) => {
                  const ns = NODES.filter((n) => n.band === band && n.available);
                  const done = ns.filter((n) => learnedLook(views[n.id].look)).length;
                  return (
                    <div key={band} className="map-col" style={{ width: GRID.bands[bi].width }} title={BAND_INFO[band].label}>
                      <span className="map-col-name">{band === 'T7' ? 'SAT 🎯' : cap(BAND_INFO[band].gradeLabel)}</span>
                      {ns.length > 0 ? (
                        <span className="map-col-bar" aria-label={`${done} of ${ns.length} learned`}>
                          <span style={{ width: `${(done / ns.length) * 100}%` }} />
                        </span>
                      ) : (
                        <span className="map-col-later">coming later</span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="map-rows" style={{ height: bodyH }}>
                {GRID.rows.map((r, i) => {
                  const ns = NODES.filter((n) => n.strand === r.strand && n.available);
                  const done = ns.filter((n) => learnedLook(views[n.id].look)).length;
                  return (
                    <div key={r.strand} className={`map-row ${i % 2 ? 'odd' : ''}`} style={{ height: r.height }}>
                      <div className="map-row-label" style={{ width: LABEL_W }}>
                        <span className="map-row-name">{r.name}</span>
                        {ns.length > 0 && (
                          <span className="map-row-count">
                            {done} of {ns.length} learned
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                <svg className="map-tracks" width={GRID.width} height={bodyH} aria-hidden="true">
                  <defs>
                    <marker id="link-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 0 L 10 5 L 0 10 z" className="link-head" />
                    </marker>
                  </defs>
                  {GRID.bands.slice(1).map((band, i) => (
                    <line key={i} x1={band.x} y1={0} x2={band.x} y2={bodyH} className="band-edge" />
                  ))}
                  {NODES.flatMap((n) =>
                    n.prereqs.map((p) => {
                      const a = GRID.pos[p.id];
                      const c = GRID.pos[n.id];
                      // Only a step's own line from band to band: everything else lives in the details panel.
                      if (NODE[p.id].strand !== n.strand || a.y !== c.y || c.x <= a.x) return null;
                      const lit = selected === n.id || selected === p.id;
                      return <line key={`${p.id}>${n.id}`} x1={a.x + CHIP_W} y1={a.y - HEAD_H + CHIP_H / 2} x2={c.x} y2={c.y - HEAD_H + CHIP_H / 2} className={`track ${lit ? 'lit' : ''}`} />;
                    }),
                  )}
                  {focusLinks.map(([a, c]) => (
                    <path key={`${a}>${c}`} d={linkPath(a, c)} className={`link ${c === focus ? 'link-needs' : 'link-unlocks'} ${selected ? '' : 'link-hover'}`} markerEnd="url(#link-head)" />
                  ))}
                </svg>
                {NODES.map((n) => {
                  const v = views[n.id];
                  const p = GRID.pos[n.id];
                  const rel = selected === n.id ? 'is-selected' : needs.has(n.id) ? 'rel-needs' : unlocks.has(n.id) ? 'rel-unlocks' : '';
                  const next = v.look === 'frontier' || v.look === 'developing';
                  return (
                    <button
                      key={n.id}
                      id={`chip-${n.id}`}
                      className={`chip look-${v.look} ${rel} ${next ? 'is-next' : ''} ${highlight.includes(n.id) ? 'pulse' : ''}`}
                      style={{ left: p.x, top: p.y - HEAD_H, width: CHIP_W, height: CHIP_H }}
                      onClick={() => select(n.id)}
                      onMouseEnter={() => setHover(n.id)}
                      onMouseLeave={() => setHover((h) => (h === n.id ? undefined : h))}
                      aria-label={`${friendlyName(n.id)}: ${v.label}${OTHER_NEEDS[n.id] ? `, needs ${OTHER_NEEDS[n.id]} more skill${OTHER_NEEDS[n.id] > 1 ? 's' : ''} first` : ''}`}
                      aria-pressed={selected === n.id}
                      title={n.name}
                    >
                      <span className="chip-icon" aria-hidden="true">
                        {v.icon}
                      </span>
                      <span className="chip-name">{n.name}</span>
                      {v.look === 'developing' && (
                        <span className="chip-meter" aria-hidden="true">
                          <span style={{ width: `${Math.max(8, v.fill * 100)}%` }} />
                        </span>
                      )}
                      {v.due && (
                        <span className="chip-due" aria-hidden="true">
                          ⏰
                        </span>
                      )}
                      {v.needsWork && (
                        <span className="chip-needs" aria-hidden="true">
                          !
                        </span>
                      )}
                      {rel === 'rel-needs' && <span className="chip-tag">needs first</span>}
                      {rel === 'rel-unlocks' && <span className="chip-tag">unlocks</span>}
                      {OTHER_NEEDS[n.id] > 0 && n.available && (
                        <span className="chip-links" title={`Builds on ${OTHER_NEEDS[n.id]} other skill${OTHER_NEEDS[n.id] > 1 ? 's' : ''}`}>
                          needs {OTHER_NEEDS[n.id]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="zoom-tools" role="group" aria-label="Zoom">
            <button onClick={() => zoomTo(z / 1.25)} aria-label="Zoom out" disabled={z <= MIN_Z + 0.001}>
              −
            </button>
            <button className="zoom-pct" onClick={() => zoomTo(1)} title="Actual size">
              {Math.round(z * 100)}%
            </button>
            <button onClick={() => zoomTo(z * 1.25)} aria-label="Zoom in" disabled={z >= MAX_Z - 0.001}>
              +
            </button>
            <button className="zoom-fit" onClick={fit}>
              Fit
            </button>
          </div>
        </div>
        {selected && <NodePanel id={selected} app={app} status={status[selected]} look={views[selected].look} onSelect={select} onClose={() => setSelected(undefined)} />}
      </div>
    </main>
  );
}

function Legend({ due, needsWork }: { due: boolean; needsWork: boolean }) {
  const order: Look[] = ['frontier', 'developing', 'reviewing', 'confirmed', 'locked', 'skipped', 'later'];
  return (
    <ul className="legend" aria-label="Legend">
      {order.map((l) => (
        <li key={l} className={`legend-item look-${l}`}>
          <span className="legend-swatch" aria-hidden="true">
            {LOOKS[l].icon}
          </span>
          {l === 'reviewing' ? 'Learned' : LOOKS[l].label}
        </li>
      ))}
      {due && (
        <li className="legend-item">
          <span className="legend-swatch plain" aria-hidden="true">
            ⏰
          </span>
          Check due
        </li>
      )}
      {needsWork && (
        <li className="legend-item">
          <span className="legend-swatch needs" aria-hidden="true">
            !
          </span>
          Needs work
        </li>
      )}
    </ul>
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
          {p?.placedAt !== undefined && (
            <>
              <dt>Placed</dt>
              <dd>{when(p.placedAt, now)}, from a right answer on a harder text; checks will confirm it</dd>
            </>
          )}
        </dl>
      ) : (
        <p className="muted">
          {SUMMITS.has(n.id)
            ? 'This skill is learned through the three one-sentence skills: the same words, the same idea in other words, and tricky choices.'
            : status === 'skipped'
              ? 'Skipped: no questions for this skill yet. It doesn’t hold anything back, and it isn’t counted as learned.'
              : 'Questions for this skill are coming later.'}
        </p>
      )}
      {example && (
        <div className="example">
          <h3>Example question</h3>
          <p className="example-text">{example.question.sentences.filter((s) => !s.role).map((s) => s.text.replace(/\*\*/g, '')).join(' ').slice(0, 180)}…</p>
          <p className="example-prompt">{example.question.prompt}</p>
          {Array.isArray(example.question.answer) && <p>Choose two.</p>}
          <ul>
            {example.question.choices.map((c) => (
              <li key={c.text}>{c.text}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="map-hint">On the map, solid lines and outlines show what comes first; dashed ones show what this unlocks. "Needs 3" on a skill means it builds on 3 other skills: point at it or tap it to see them.</p>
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

