import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { topicComparison } from './helpers/topic-sim';

const results = topicComparison();
writeFileSync(process.env.TOPIC_REPORT ?? '/dev/null', JSON.stringify(results, null, 2) + '\n');

describe('topic runs in simulation', () => {
  it('clearly increases the share of new passages on the current topic for every reader', () => {
    for (const { reader, before, after, shareDelta95 } of results) {
      // (1.6 points for the always-right reader once main-idea@T5 had real items; the paired interval is the real test.)
      expect(after.share - before.share, reader).toBeGreaterThan(0.01);
      expect(after.share / before.share, reader).toBeGreaterThan(1.1);
      expect(shareDelta95[0], `${reader}: paired 95% interval`).toBeGreaterThan(0);
    }
  });

  it('leaves the band climb within sampling noise or one passage block', () => {
    for (const { reader, climb } of results) for (const band of climb) {
      // At most three questions fit on a passage. Allow that small shift even
      // for the deterministic always-right reader; stochastic medians also
      // carry the paired 95% interval (unreached bands censored at question 161).
      expect(band.medianDelta95[0], `${reader} ${band.band}`).toBeLessThanOrEqual(3);
      expect(band.medianDelta95[1], `${reader} ${band.band}`).toBeGreaterThanOrEqual(-3);
      expect(Math.abs(band.reachedAfter - band.reachedBefore), `${reader} ${band.band} reachers`).toBeLessThanOrEqual(8);
    }
  });

  it('does not increase sessions under 80% by more than three percentage points', () => {
    for (const { reader, before, after } of results) {
      expect(before.sessions).toBe(320);
      expect(after.sessions).toBe(320);
      // More passage choices can reduce low-accuracy sessions beyond this margin.
      // Guard against deterioration without rejecting that improvement.
      expect((after.under80 - before.under80) / 320, reader).toBeLessThanOrEqual(0.03);
    }
  });
});
