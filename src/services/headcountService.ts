import type { Event } from '../types/event';

const headcounts = new Map<string, number>();

export function getHeadcount(event: Event) {
  return headcounts.get(event.id) ?? event.initialHeadcount ?? 0;
}

export function incrementHeadcount(event: Event) {
  const nextCount = getHeadcount(event) + 1;
  headcounts.set(event.id, nextCount);
  return nextCount;
}
