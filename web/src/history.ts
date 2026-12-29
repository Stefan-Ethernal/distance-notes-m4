import type { Conversion } from './api';

export const HISTORY_SIZE = 10;

/**
 * Joins two lists into the last 10, newest first. A conversion can finish before the first load of
 * the history does, so either list may hold entries that the other one misses.
 */
export function mergeHistory(a: Conversion[], b: Conversion[]): Conversion[] {
  const byId = new Map([...a, ...b].map((conversion) => [conversion.id, conversion]));
  return [...byId.values()].sort((x, y) => y.id - x.id).slice(0, HISTORY_SIZE);
}
