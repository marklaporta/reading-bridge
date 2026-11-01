// Local reader profiles, for home use: several children on one computer, no
// passwords. Kept to this module so a TimeBack SSO login can replace it later.
// Storage: an index key listing the profiles, and one versioned state key per
// profile (written atomically by store.ts).
import { BAND_INFO, BANDS, NODES, type Band } from '../graph/graph';
import type { Learner, TimebackAdapter } from '../timeback/adapter';
import { bank, type Bank } from './items';
import { emptyApp, finishSession, type AppState, type Summary } from './session';
import { defaultStorage, loadState, OLD_KEY, saveState, STATE_KEY, type KV } from './store';

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  /** Sent to TimeBack as the actor id. */
  studentId: string;
  createdAt: number;
  /** Grade given when the reader was added (a starting hint only). */
  gradeHint?: number;
}

export interface ProfileIndex {
  version: 1;
  profiles: Profile[];
  /** The reader who used the app last. */
  last?: string;
  /** Single-user progress has been moved into a profile (or set aside): never import it again. */
  migrated?: boolean;
}

export const INDEX_KEY = 'reading-bridge:profiles:v1';
export const AVATARS = ['🦊', '🐼', '🦉', '🐢', '🦄', '🐙', '🐝', '🐬', '🦁', '🐸'];
export const COLORS = ['#e07a5f', '#3d85c6', '#81b29a', '#9b72cf', '#f2b134', '#e56b9f'];

export const profileKey = (id: string) => `${STATE_KEY}:profile:${id}`;

const newId = () => `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function learnerOf(p: Profile): Learner {
  return { id: p.studentId, email: `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@example.local`, name: p.name };
}

function validIndex(x: unknown): x is ProfileIndex {
  const i = x as ProfileIndex;
  return !!i && i.version === 1 && Array.isArray(i.profiles) && i.profiles.every((p) => typeof p.id === 'string' && typeof p.name === 'string');
}

export function saveIndex(index: ProfileIndex, storage = defaultStorage()) {
  if (!storage) return;
  try {
    const json = JSON.stringify(index);
    storage.setItem(`${INDEX_KEY}:tmp`, json);
    storage.setItem(INDEX_KEY, json);
    storage.removeItem(`${INDEX_KEY}:tmp`);
  } catch {
    // Storage blocked: profiles last for this tab only.
  }
}

function readIndex(storage: KV): ProfileIndex | undefined {
  for (const key of [INDEX_KEY, `${INDEX_KEY}:tmp`]) {
    try {
      const x = JSON.parse(storage.getItem(key) ?? 'null');
      if (validIndex(x)) return x;
    } catch {
      // Try the next copy.
    }
  }
  return undefined;
}

function makeProfile(name: string, avatar = AVATARS[0], color = COLORS[0], gradeHint?: number, now = Date.now()): Profile {
  const id = newId();
  return { id, name: name.trim() || 'Reader', avatar, color, studentId: `local-${id}`, createdAt: now, gradeHint };
}

/**
 * The profile index, creating it on first run. The first run moves any
 * single-user progress (adaptive state, or the old lesson progress) into a first
 * profile, named whatever the old progress called the reader ("Reader" if it
 * had no name); the old keys are left as they were.
 */
export function loadIndex(storage = defaultStorage(), now = Date.now(), b?: Bank): ProfileIndex {
  if (!storage) return { version: 1, profiles: [] };
  const found = readIndex(storage);
  if (found) return found;
  const hadSingleUser = storage.getItem(STATE_KEY) !== null || storage.getItem(OLD_KEY) !== null;
  const index: ProfileIndex = { version: 1, profiles: [] };
  index.migrated = true;
  if (hadSingleUser) {
    const app = loadState(storage, now, b ?? bank());
    const first = makeProfile(app.learnerName || 'Reader', AVATARS[0], COLORS[0], undefined, now);
    saveState({ ...app, learnerName: first.name }, storage, profileKey(first.id));
    index.profiles.push(first);
    index.last = first.id;
  }
  saveIndex(index, storage);
  return index;
}

/** One band below the given grade (never higher): where a grade hint seeds the model. */
export function seedBandFor(grade: number): Band | undefined {
  let at = -1;
  BANDS.forEach((band, i) => {
    if (BAND_INFO[band].grade <= grade) at = i;
  });
  return at >= 1 ? BANDS[at - 1] : undefined;
}

/** A new reader's starting state: with a grade hint, skills up to one band below it start out likely known. */
export function startingState(p: Profile, b: Bank = bank(), now = Date.now()): AppState {
  const app = emptyApp(p.name);
  const band = p.gradeHint ? seedBandFor(p.gradeHint) : undefined;
  if (!band) return app;
  const estimates = { ...app.learner.estimates };
  for (const n of NODES) {
    if (!n.available || BANDS.indexOf(n.band) > BANDS.indexOf(band)) continue;
    estimates[n.id] = { theta: (b.standardB.get(n.id) ?? 0) + 1.5, variance: 1.2, updatedAt: now };
  }
  return { ...app, learner: { ...app.learner, estimates } };
}

export function addProfile(index: ProfileIndex, input: { name: string; avatar?: string; color?: string; grade?: number }, storage = defaultStorage(), now = Date.now()) {
  const p = makeProfile(input.name, input.avatar, input.color, input.grade, now);
  saveState(startingState(p, bank(), now), storage, profileKey(p.id));
  const next: ProfileIndex = { ...index, profiles: [...index.profiles, p] };
  saveIndex(next, storage);
  return { index: next, profile: p };
}

export function updateProfile(index: ProfileIndex, id: string, change: Partial<Pick<Profile, 'name' | 'avatar' | 'color'>>, storage = defaultStorage()) {
  const next: ProfileIndex = { ...index, profiles: index.profiles.map((p) => (p.id === id ? { ...p, ...change, name: (change.name ?? p.name).trim() || p.name } : p)) };
  saveIndex(next, storage);
  if (change.name && storage) {
    const app = loadState(storage, Date.now(), undefined, profileKey(id), false);
    saveState({ ...app, learnerName: change.name.trim() || app.learnerName }, storage, profileKey(id));
  }
  return next;
}

/** Remove one reader and only their data. */
export function deleteProfile(index: ProfileIndex, id: string, storage = defaultStorage()) {
  try {
    storage?.removeItem(profileKey(id));
    storage?.removeItem(`${profileKey(id)}:tmp`);
  } catch {
    // Nothing to remove.
  }
  const next: ProfileIndex = { ...index, profiles: index.profiles.filter((p) => p.id !== id), last: index.last === id ? undefined : index.last };
  saveIndex(next, storage);
  return next;
}

export function loadProfileState(id: string, storage = defaultStorage(), now = Date.now()): AppState {
  return loadState(storage, now, undefined, profileKey(id), false);
}

export function saveProfileState(id: string, app: AppState, storage = defaultStorage()) {
  saveState(app, storage, profileKey(id));
}

/**
 * Leave the current reader: a session in progress ends exactly like an early exit
 * (saved, summary kept, reported to TimeBack once). Returns the new index and the
 * next reader's state.
 */
export function switchReader(
  index: ProfileIndex,
  from: { id: string; app: AppState } | undefined,
  toId: string,
  adapter: TimebackAdapter,
  storage = defaultStorage(),
  now = Date.now(),
): { index: ProfileIndex; app: AppState; summary?: Summary } {
  let summary: Summary | undefined;
  if (from) {
    const r = finishSession(from.app, now, 'early', adapter);
    summary = r.summary;
    saveProfileState(from.id, r.app, storage);
  }
  const to = index.profiles.find((p) => p.id === toId)!;
  if (adapter && 'setLearner' in adapter) (adapter as { setLearner: (l: Learner) => void }).setLearner(learnerOf(to));
  const next: ProfileIndex = { ...index, last: toId };
  saveIndex(next, storage);
  return { index: next, app: loadProfileState(toId, storage, now), summary };
}

/** Who reads first when the app opens: the remembered reader in this tab, or the only reader if they were last. */
export function initialReader(index: ProfileIndex, rememberedInTab: string | null): string | undefined {
  if (rememberedInTab && index.profiles.some((p) => p.id === rememberedInTab)) return rememberedInTab;
  if (index.profiles.length === 1 && index.last === index.profiles[0].id) return index.profiles[0].id;
  return undefined;
}

/**
 * Start a reader over, as if they had never used the app. Clears their learner
 * model, skill states, review schedule, question history, remediation, XP and any
 * session in progress (dropped, not reported). Keeps their name, picture and
 * session-length choice. Also sets aside the old single-user keys, so their old
 * lesson progress is never imported again. Other readers are not touched.
 */
export function startOver(index: ProfileIndex, id: string, storage = defaultStorage(), now = Date.now()): { index: ProfileIndex; app: AppState } {
  const p = index.profiles.find((x) => x.id === id)!;
  const before = loadProfileState(id, storage, now);
  const app: AppState = { ...emptyApp(p.name), minutes: before.minutes };
  saveProfileState(id, app, storage);
  try {
    for (const key of [OLD_KEY, STATE_KEY, `${STATE_KEY}:tmp`]) storage?.removeItem(key);
  } catch {
    // Nothing to remove.
  }
  const next: ProfileIndex = { ...index, migrated: true };
  saveIndex(next, storage);
  return { index: next, app };
}
