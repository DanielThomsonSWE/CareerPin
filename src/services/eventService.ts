import eventData from '../data/events.json';
import { Event } from '../types/event';
import { supabase } from './supabase';

const submittedEvents: Event[] = [];

type EventRow = {
  id: string;
  company: string;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  source: string;
  organizer_name: string | null;
  source_url: string | null;
  logo_url: string | null;
  logo_key: string | null;
  tags: string[] | null;
  industries: string[] | null;
  majors: string[] | null;
  max_capacity: number | null;
  initial_headcount: number | null;
  is_virtual: boolean;
};

const LOGO_KEYS = ['roblox', 'samsung', 'jane-street', 'databricks', 'stripe'] as const;

function toEvent(row: EventRow): Event {
  const logoKey = LOGO_KEYS.find((key) => key === row.logo_key);
  return {
    id: row.id,
    company: row.company,
    title: row.title,
    description: row.description,
    startTime: row.start_time,
    endTime: row.end_time,
    locationName: row.location_name,
    latitude: row.latitude,
    longitude: row.longitude,
    source: row.source,
    organizerName: row.organizer_name ?? undefined,
    sourceUrl: row.source_url ?? undefined,
    logoUrl: row.logo_url ?? undefined,
    logoKey,
    tags: row.tags ?? undefined,
    industries: row.industries ?? undefined,
    majors: row.majors ?? undefined,
    maxCapacity: row.max_capacity ?? undefined,
    initialHeadcount: row.initial_headcount ?? undefined,
    isVirtual: row.is_virtual,
  };
}

function copyEvent(event: Event): Event {
  return {
    ...event,
    tags: event.tags ? [...event.tags] : undefined,
    industries: event.industries ? [...event.industries] : undefined,
    majors: event.majors ? [...event.majors] : undefined,
  };
}

/**
 * Loads events from Supabase when configured, with bundled demo data as a fallback.
 */
export async function getEvents(): Promise<Event[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_time', { ascending: true });

    if (!error && data) {
      return [...submittedEvents, ...(data as EventRow[]).map(toEvent)].map(copyEvent);
    }
  }

  return [...submittedEvents, ...(eventData as Event[])].map(copyEvent);
}

/** Temporary local submission store until a backend is connected. */
export async function addEvent(event: Event): Promise<Event> {
  submittedEvents.unshift({ ...event });
  return { ...event };
}
