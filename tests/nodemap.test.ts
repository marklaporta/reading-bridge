import { describe, expect, it } from 'vitest';
// @ts-expect-error: plain JS module used by the mining scripts
import { mapTarget, needsRetag, validateMap, nodeMapForVersion } from '../scripts/mine/nodemap.mjs';
import { NODE } from '../src/graph/graph';

const valid = (id: string) => !!NODE[id];

describe('node id mapping for mined items', () => {
  const map = {
    'central.main-idea@T2': 'central.central-message@T2',
    'details.key-details@T2': ['details.find-stated@T2', 'details.across-paragraphs@T3'],
    'infer.predict@T2': null,
  };

  it('keeps unmapped ids and applies renames', () => {
    expect(mapTarget('pov.fact-opinion@T2', map, valid)).toEqual({ target: 'pov.fact-opinion@T2', status: 'same' });
    expect(mapTarget('central.main-idea@T2', map, valid)).toEqual({ target: 'central.central-message@T2', status: 'renamed' });
  });

  it('holds split and removed targets until a retag chooses', () => {
    expect(mapTarget('details.key-details@T2', map, valid)).toMatchObject({ status: 'split', choices: ['details.find-stated@T2', 'details.across-paragraphs@T3'] });
    expect(mapTarget('infer.predict@T2', map, valid)).toMatchObject({ status: 'removed' });
    expect(mapTarget('details.key-details@T2', map, valid, 'details.find-stated@T2')).toEqual({ target: 'details.find-stated@T2', status: 'retagged' });
    expect(needsRetag('details.key-details@T2', map, undefined, false)).toBe(true);
    expect(needsRetag('details.key-details@T2', map, { target: 'details.find-stated@T2' }, true)).toBe(false);
    expect(needsRetag('central.main-idea@T2', map, undefined, false)).toBe(false);
  });

  it('flags targets that are not in the current graph', () => {
    expect(mapTarget('central.main-idea@T2', { 'central.main-idea@T2': 'central.big-idea@T2' }, valid)).toMatchObject({ status: 'invalid' });
    expect(mapTarget('a@T2', {}, valid, 'nope@T2')).toMatchObject({ status: 'invalid' });
    expect(validateMap({ 'central.main-idea@T2': 'central.big-idea@T2', 'x@T1': null }, valid)).toEqual(['central.main-idea@T2 -> central.big-idea@T2: not in the graph']);
    expect(validateMap(map, valid)).toEqual([]);
  });

  it('does not reapply v1 splits to v2 runs when the graph later advances to v3', () => {
    const target = 'characters.sequence-cause@T2';
    const splits = { [target]: [target, 'characters.sequence@T2'] };
    for (const version of [undefined, 1]) {
      expect(mapTarget(target, nodeMapForVersion(splits, version), valid).status).toBe('split');
    }
    for (const version of [2, 3]) {
      expect(mapTarget(target, nodeMapForVersion(splits, version), valid)).toEqual({ target, status: 'same' });
      expect(mapTarget('missing@T2', nodeMapForVersion(splits, version), valid).status).toBe('invalid');
      expect(mapTarget(target, nodeMapForVersion(splits, version), valid, 'characters.sequence@T2').status).toBe('retagged');
    }
  });
});
