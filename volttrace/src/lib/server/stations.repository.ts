import { createPublicClient } from './supabase';
import type { StationOption } from '../features/support/contracts';

export async function listActiveStations(): Promise<StationOption[]>{
  const supabase = createPublicClient();
  
  const { data, error } = await supabase
    .from('charging_stations')
    .select('id, name, locality')
    .eq('is_active', true)
    .order('name', { ascending: true });
  if (error || !data) {
    console.error('Failed to retrieve stations', error ?.code);
    throw new Error('Unable to retrieve charging stations');
  }
  return data;
}
