import { createClient } from '@supabase/supabase-js';
import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from '$app/env/private';

export function createPublicClient() {
  if (!SUPABASE_URL || ! SUPABASE_PUBLISHABLE_KEY) {
    throw new Error('supabase configuration is missing');
  }
  return createClient(SUPABASE_URL,  SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}