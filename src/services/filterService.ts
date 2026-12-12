import { AVAILABLE_TAGS, TIME_OPTIONS, type TimeWindow } from '../utils/eventFilters';
import type { Event } from '../types/event';
import { supabase } from './supabase';

export type FilterCategory = 'industry' | 'major' | 'time' | 'tags';

export type FilterOption = {
  id?: string;
  filterTypeId?: string;
  value: string;
  label: string;
};

export type FilterOptionGroups = Record<FilterCategory, FilterOption[]>;

type FilterTypeRow = { id: string; name: string };
type FilterOptionRow = { id: string; filter_type_id: string; value: string; label: string; sort_order: number };

export function buildFallbackFilterOptions(events: Event[]): FilterOptionGroups {
  return {
    industry: [
      { value: '', label: 'All industries' },
      ...[...new Set(events.flatMap((event) => event.industries ?? []))].sort().map((value) => ({ value, label: value })),
    ],
    major: [
      { value: '', label: 'All majors' },
      ...[...new Set(events.flatMap((event) => event.majors ?? []))].sort().map((value) => ({ value, label: value })),
    ],
    time: TIME_OPTIONS.map(({ value, label }) => ({ value, label })),
    tags: [
      { value: '', label: 'All tags' },
      ...[...new Set([...AVAILABLE_TAGS, ...events.flatMap((event) => event.tags ?? [])])].sort().map((value) => ({ value, label: value })),
    ],
  };
}

export async function loadFilterOptions(events: Event[]): Promise<FilterOptionGroups> {
  const fallback = buildFallbackFilterOptions(events);
  if (!supabase) return fallback;

  try {
    const [{ data: types, error: typeError }, { data: rows, error: optionError }] = await Promise.all([
      supabase.from('filter_types').select('id, name'),
      supabase.from('filter_options').select('id, filter_type_id, value, label, sort_order').order('sort_order'),
    ]);

    if (typeError || optionError || !types || !rows) return fallback;

    const filterTypes = types as FilterTypeRow[];
    const filterOptions = rows as FilterOptionRow[];
    const result = { ...fallback };
    for (const category of ['industry', 'major', 'time', 'tags'] as const) {
      const filterType = filterTypes.find((item) => item.name === category);
      if (!filterType) continue;
      const databaseOptions = filterOptions
        .filter((item) => item.filter_type_id === filterType.id)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((item) => ({
          id: item.id,
          filterTypeId: filterType.id,
          value: item.value,
          label: item.label,
        }));
      if (databaseOptions.length) result[category] = databaseOptions;
    }
    return result;
  } catch {
    return fallback;
  }
}

export function isTimeWindow(value: string): value is TimeWindow {
  return TIME_OPTIONS.some((option) => option.value === value);
}
