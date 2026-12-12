import { supabase } from './supabase';
import type { FilterCategory, FilterOption } from './filterService';

export type FeatureName =
  | 'settings_opened'
  | 'filters_opened'
  | 'search_submitted'
  | 'map_tab_selected'
  | 'events_tab_selected'
  | 'contribute_tab_selected'
  | 'route_requested'
  | 'contribute_role_selected';

async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data: { session }, error } = await supabase.auth.getSession();
  return error ? null : session?.user.id ?? null;
}

async function getInteractionTypeId(name: string): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('interaction_types')
    .select('id')
    .eq('name', name)
    .single();
  return error ? null : data?.id ?? null;
}

export async function trackFilterSelected(category: FilterCategory, option: FilterOption): Promise<void> {
  if (!supabase || !option.id || !option.filterTypeId) return;

  try {
    const [userId, interactionTypeId] = await Promise.all([
      getCurrentUserId(),
      getInteractionTypeId('filter'),
    ]);
    if (!userId || !interactionTypeId) return;

    const { error } = await supabase.from('interactions').insert({
      interaction: `filter_selected_${category}:${option.value}`,
      interaction_type_id: interactionTypeId,
      filter_type_id: option.filterTypeId,
      filter_option_id: option.id,
      user_id: userId,
      created_at: new Date().toISOString(),
    });

    if (error) console.warn('Could not record filter selection:', error.message);
  } catch (error) {
    console.warn('Could not record filter selection:', error);
  }
}

export async function trackAttendance(eventId: string): Promise<void> {
  if (!supabase) return;

  try {
    const [userId, interactionTypeId] = await Promise.all([
      getCurrentUserId(),
      getInteractionTypeId('attendance'),
    ]);
    if (!userId || !interactionTypeId) return;

    const { error } = await supabase.from('interactions').insert({
      interaction: 'attendance',
      interaction_type_id: interactionTypeId,
      event_id: eventId,
      user_id: userId,
      created_at: new Date().toISOString(),
    });

    if (error) console.warn('Could not record event attendance:', error.message);
  } catch (error) {
    console.warn('Could not record event attendance:', error);
  }
}

export async function trackFeatureEngagement(feature: FeatureName, metadata: Record<string, string | number> = {}): Promise<void> {
  if (!supabase) return;

  try {
    const [userId, interactionTypeId] = await Promise.all([
      getCurrentUserId(),
      getInteractionTypeId(feature),
    ]);
    if (!userId || !interactionTypeId) return;

    const { error } = await supabase.from('interactions').insert({
      interaction: `feature:${feature}`,
      interaction_type_id: interactionTypeId,
      event_id: typeof metadata.eventId === 'string' ? metadata.eventId : null,
      screen: typeof metadata.screen === 'string' ? metadata.screen : null,
      metadata,
      user_id: userId,
      created_at: new Date().toISOString(),
    });

    if (error) console.warn('Could not record feature engagement:', error.message);
  } catch (error) {
    console.warn('Could not record feature engagement:', error);
  }
}
