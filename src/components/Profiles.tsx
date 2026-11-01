import { useState } from 'react';
import { AVATARS, COLORS, type Profile } from '../engine/profiles';

export function Avatar({ p, size = 'small' }: { p: Pick<Profile, 'avatar' | 'color'>; size?: 'small' | 'big' }) {
  return (
    <span className={`avatar ${size}`} style={{ background: p.color }} aria-hidden="true">
      {p.avatar}
    </span>
  );
}

/** Name, avatar and colour, and (for a new reader) an optional grade. */
export function ReaderForm({ initial, withGrade, submitLabel, onSubmit, onCancel }: { initial?: Partial<Profile>; withGrade?: boolean; submitLabel: string; onSubmit: (v: { name: string; avatar: string; color: string; grade?: number }) => void; onCancel?: () => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATARS[1]);
  const [color, setColor] = useState(initial?.color ?? COLORS[1]);
  const [grade, setGrade] = useState('');
  return (
    <form
      className="reader-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSubmit({ name: name.trim(), avatar, color, grade: grade ? Number(grade) : undefined });
      }}
    >
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} autoFocus maxLength={30} />
      </label>
      <fieldset>
        <legend>Picture</legend>
        <div className="avatar-choices">
          {AVATARS.map((a) => (
            <button type="button" key={a} className={`avatar-choice ${a === avatar ? 'on' : ''}`} aria-pressed={a === avatar} onClick={() => setAvatar(a)}>
              {a}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Colour</legend>
        <div className="avatar-choices">
          {COLORS.map((c) => (
            <button type="button" key={c} className={`color-choice ${c === color ? 'on' : ''}`} aria-label={c} aria-pressed={c === color} style={{ background: c }} onClick={() => setColor(c)} />
          ))}
        </div>
      </fieldset>
      {withGrade && (
        <label>
          Grade (optional, a starting hint)
          <select value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="">Not sure</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
              <option key={g} value={g}>
                Grade {g}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="dialog-actions">
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="primary" disabled={!name.trim()}>
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export function WhoIsReading({ profiles, onPick, onAdd }: { profiles: Profile[]; onPick: (id: string) => void; onAdd: (v: { name: string; avatar: string; color: string; grade?: number }) => void }) {
  const [adding, setAdding] = useState(profiles.length === 0);
  return (
    <main className="home">
      <div className="home-card who">
        <h1>{profiles.length ? 'Who’s reading?' : 'Who’s going to read?'}</h1>
        {!adding && (
          <div className="reader-cards">
            {profiles.map((p) => (
              <button key={p.id} className="reader-card" onClick={() => onPick(p.id)}>
                <Avatar p={p} size="big" />
                <span className="reader-name">{p.name}</span>
              </button>
            ))}
            <button className="reader-card add" onClick={() => setAdding(true)}>
              <span className="avatar big plus" aria-hidden="true">
                +
              </span>
              <span className="reader-name">Add reader</span>
            </button>
          </div>
        )}
        {adding && <ReaderForm withGrade submitLabel="Add reader" onSubmit={onAdd} onCancel={profiles.length ? () => setAdding(false) : undefined} />}
      </div>
    </main>
  );
}

type Mode = 'menu' | 'add' | 'edit' | 'delete' | 'startOver';

/** Top-right chip: who is reading, with a menu to switch, add, edit or delete readers. */
export function ProfileChip({
  current,
  profiles,
  onSwitch,
  onAdd,
  onEdit,
  onDelete,
  onStartOver,
  askStartOver = false,
}: {
  current: Profile;
  profiles: Profile[];
  onSwitch: (id: string) => void;
  onAdd: (v: { name: string; avatar: string; color: string; grade?: number }) => void;
  onEdit: (v: { name: string; avatar: string; color: string }) => void;
  onDelete: (id: string) => void;
  onStartOver: (id: string) => void;
  /** Open straight at the start-over confirmation, name filled in (dev ?startOver=). It still needs a click. */
  askStartOver?: boolean;
}) {
  const [open, setOpen] = useState(askStartOver);
  const [mode, setMode] = useState<Mode>(askStartOver ? 'startOver' : 'menu');
  const [typed, setTyped] = useState(askStartOver ? current.name : '');
  const close = () => {
    setOpen(false);
    setMode('menu');
    setTyped('');
  };
  return (
    <div className="profile-chip-wrap">
      <button className="profile-chip" aria-expanded={open} aria-haspopup="menu" onClick={() => (open ? close() : setOpen(true))}>
        <Avatar p={current} />
        <span>{current.name}</span>
      </button>
      {open && (
        <div className="profile-menu" role="menu">
          {mode === 'menu' && (
            <>
              <p className="menu-label">Switch reader</p>
              {profiles.map((p) => (
                <button key={p.id} role="menuitem" className={`menu-item ${p.id === current.id ? 'on' : ''}`} disabled={p.id === current.id} onClick={() => (close(), onSwitch(p.id))}>
                  <Avatar p={p} /> {p.name}
                  {p.id === current.id && <span className="muted"> (reading now)</span>}
                </button>
              ))}
              <hr />
              <button role="menuitem" className="menu-item" onClick={() => setMode('add')}>
                + Add reader
              </button>
              <button role="menuitem" className="menu-item" onClick={() => setMode('edit')}>
                Change name or picture
              </button>
              <button role="menuitem" className="menu-item danger" onClick={() => setMode('startOver')}>
                Start {current.name} over…
              </button>
              <button role="menuitem" className="menu-item danger" onClick={() => setMode('delete')}>
                Delete a reader…
              </button>
            </>
          )}
          {mode === 'add' && <ReaderForm withGrade submitLabel="Add reader" onSubmit={(v) => (close(), onAdd(v))} onCancel={() => setMode('menu')} />}
          {mode === 'edit' && <ReaderForm initial={current} submitLabel="Save" onSubmit={(v) => (close(), onEdit(v))} onCancel={() => setMode('menu')} />}
          {mode === 'startOver' && (
            <div className="delete-reader">
              <p>
                This starts <strong>{current.name}</strong> over from the beginning, as if they had never read here: every skill, review, question seen, XP and any reading in progress is cleared. Their name, picture and session length stay, and their old lesson progress is not brought back. Other readers are not touched. Type <strong>{current.name}</strong> to confirm.
              </p>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Type the reader's name to confirm" autoFocus />
              <div className="dialog-actions">
                <button className="secondary" onClick={close}>
                  Cancel
                </button>
                <button className="primary danger" disabled={typed.trim() !== current.name} onClick={() => (close(), onStartOver(current.id))}>
                  Start {current.name} over
                </button>
              </div>
            </div>
          )}
          {mode === 'delete' && (
            <div className="delete-reader">
              <p>
                This deletes <strong>{current.name}</strong>’s reading progress on this computer. Other readers are not touched. Type <strong>{current.name}</strong> to confirm.
              </p>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Type the reader's name to confirm" autoFocus />
              <div className="dialog-actions">
                <button className="secondary" onClick={() => setMode('menu')}>
                  Cancel
                </button>
                <button className="primary danger" disabled={typed.trim() !== current.name} onClick={() => (close(), onDelete(current.id))}>
                  Delete {current.name}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
