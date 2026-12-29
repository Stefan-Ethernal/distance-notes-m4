import { describe, expect, it } from 'vitest';
import type { Conversion } from './api';
import { mergeHistory } from './history';

const entries = (...ids: number[]): Conversion[] =>
  ids.map((id) => ({ id, km: '1', miles: '0.62', createdAt: '2026-01-01T00:00:00.000Z' }));
const ids = (list: Conversion[]) => list.map(({ id }) => id);

describe('mergeHistory', () => {
  it('orders newest first and removes duplicates', () => {
    expect(ids(mergeHistory(entries(3), entries(3, 2, 1)))).toEqual([3, 2, 1]);
  });

  it('keeps a conversion that a slower load does not know yet', () => {
    expect(ids(mergeHistory(entries(4), entries(3, 2)))).toEqual([4, 3, 2]);
  });

  it('keeps only the last 10', () => {
    const full = entries(10, 9, 8, 7, 6, 5, 4, 3, 2, 1);
    expect(ids(mergeHistory(entries(11), full))).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  });
});
