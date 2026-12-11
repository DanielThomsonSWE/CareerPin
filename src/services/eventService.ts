import eventData from '../data/events.json';
import { Event } from '../types/event';

const submittedEvents: Event[] = [];

/**
 * Keeps the UI independent from the event provider. Replace this implementation
 * with a Handshake, CareerBuzz, or Supabase query without changing screens.
 */
export async function getEvents(): Promise<Event[]> {
  return [...submittedEvents, ...(eventData as Event[])].map((event) => ({ ...event }));
}

/** Temporary local submission store until a backend is connected. */
export async function addEvent(event: Event): Promise<Event> {
  submittedEvents.unshift({ ...event });
  return { ...event };
}
