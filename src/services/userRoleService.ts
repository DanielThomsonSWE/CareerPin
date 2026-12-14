import { supabase } from './supabase';

export async function hasEventOrganizerAccess(): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.user) return false;

    const { data, error } = await supabase
      .from('user_role')
      .select('role')
      .eq('user_id', session.user.id)
      .maybeSingle();

    return !error && (data?.role === 'admin' || data?.role === 'event_organizer');
  } catch {
    return false;
  }
}
