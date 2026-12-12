import { supabase } from './supabase';
import type { FilterCategory, FilterOption } from './filterService';

export async function trackFilterSelected(category: FilterCategory, option: FilterOption): Promise<void> {
  if (!supabase || !option.id || !option.filterTypeId) return;

  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.user) return;

    const { data: filterType, error: eventTypeError } = await supabase
      .from('interaction_types')
      .select('id')
      .eq('name', 'filter')
      .single();
    if (eventTypeError || !filterType) {
      console.warn('Could not find the filter event type:', eventTypeError?.message);
      return;
    }

    const { error } = await supabase.from('interactions').insert({
      interaction: `filter_selected_${category}:${option.value}`,
      interaction_type_id: filterType.id,
      filter_type_id: option.filterTypeId,
      filter_option_id: option.id,
      user_id: session.user.id,
      created_at: new Date().toISOString(),
    });

    if (error) console.warn('Could not record filter selection:', error.message);
  } catch (error) {
    console.warn('Could not record filter selection:', error);
  }
}
