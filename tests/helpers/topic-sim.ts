import { bank } from '../../src/engine/items';
import { makeRng } from '../../src/engine/rng';
import { makeLearner, runDays, type Served } from './sim';

export const TOPIC_READERS = [['weak', 1.5], ['average', 2.5], ['strong', 4.5], ['always-right', 100]] as const;
const median = (xs: number[]) => {
  xs.sort((a, b) => a - b);
  const m = (xs[19] + xs[20]) / 2;
  return Number.isFinite(m) ? m : null;
};

export function topicComparison() {
  const b = bank();
  const measure = (runs: { served: Served[] }[]) => {
    const medians = ['T1', 'T2', 'T3'].map(band => median(runs.map(r => {
      const first = r.served.findIndex(s => s.item.band === band);
      return first < 0 ? Infinity : first + 1;
    })));
    const sessions = runs.flatMap(r => Array.from({ length: 8 }, (_, d) => r.served.slice(d * 20, d * 20 + 20))).filter(s => s.length);
    const passages = runs.flatMap(r => r.served.filter(s => s.passageStart && s.mode === 'new' && s.topic));
    const onTopic = passages.filter(s => b.passages.get(s.item.passageId)!.topics.includes(s.topic!)).length;
    const byBand = Object.fromEntries(['T0', 'T1', 'T2', 'T3'].map(band => {
      const ps = passages.filter(s => s.item.band === band);
      const matching = ps.filter(s => b.passages.get(s.item.passageId)!.topics.includes(s.topic!)).length;
      return [band, { passages: ps.length, onTopic: matching, share: ps.length ? matching / ps.length : 0 }];
    }));
    return { medians, byBand, under80: sessions.filter(s => s.filter(x => x.correct).length / s.length < 0.8).length, sessions: sessions.length, passages: passages.length, onTopic, share: onTopic / passages.length };
  };
  return TOPIC_READERS.map(([reader, level]) => {
    const run = (themes: boolean) => Array.from({ length: 40 }, (_, i) => runDays(makeLearner(level, (i + 1) * 101), 8, 20, undefined, themes));
    const before = run(false);
    const after = run(true);
    // The 160-question horizon censors slow climbs. Compare restricted medians
    // in paired bootstrap samples, keeping each seed's before/after together.
    const climb = ['T1', 'T2', 'T3'].map(band => {
      const firsts = (runs: typeof before) => runs.map(r => {
        const i = r.served.findIndex(s => s.item.band === band);
        return i < 0 ? 161 : i + 1;
      });
      const a = firsts(before);
      const z = firsts(after);
      const rng = makeRng(701);
      const differences = Array.from({ length: 2000 }, () => {
        const indices = Array.from({ length: 40 }, () => Math.floor(rng() * 40));
        return median(indices.map(i => z[i]))! - median(indices.map(i => a[i]))!;
      }).sort((x, y) => x - y);
      return { band, reachedBefore: a.filter(x => x <= 160).length, reachedAfter: z.filter(x => x <= 160).length, medianDelta95: [differences[50], differences[1949]] };
    });
    const counts = (runs: typeof before) => runs.map(r => {
      const ps = r.served.filter(s => s.passageStart && s.mode === 'new' && s.topic);
      return { all: ps.length, matching: ps.filter(s => b.passages.get(s.item.passageId)!.topics.includes(s.topic!)).length };
    });
    const a = counts(before);
    const z = counts(after);
    const rng = makeRng(702);
    const shareDeltas = Array.from({ length: 2000 }, () => {
      const indices = Array.from({ length: 40 }, () => Math.floor(rng() * 40));
      const share = (cs: typeof a) => indices.reduce((n, i) => n + cs[i].matching, 0) / indices.reduce((n, i) => n + cs[i].all, 0);
      return share(z) - share(a);
    }).sort((x, y) => x - y);
    return { reader, before: measure(before), after: measure(after), climb, shareDelta95: [shareDeltas[50], shareDeltas[1949]] };
  });
}
