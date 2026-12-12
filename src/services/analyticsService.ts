import { supabase } from './supabase';

export type FilterCategory = 'industry' | 'major' | 'time' | 'tags';

export async function trackFilterSelected(category: FilterCategory, value: string): Promise<void> {
  if (!supabase) return;

  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.user) return;

    const { error } = await supabase.from('events').insert({
      event: `filter_selected_${category}:${value}`,
      user_id: session.user.id,
      created_at: new Date().toISOString(),
    });

    if (error) console.warn('Could not record filter selection:', error.message);
  } catch (error) {
    console.warn('Could not record filter selection:', error);
  }
}
