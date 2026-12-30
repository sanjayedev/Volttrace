import { createClient } from '@supabase/supabase-js';
import type { Database } from './database';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY } from '$app/env/private';

const options = {
	auth: {
		persistSession: false,
		autoRefreshToken: false,
		detectSessionInUrl: false
	}
};

export function createPublicClient() {
	if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
		throw new Error('Supabase configuration is missing');
	}
	return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, options);
}

/** Privileged client. Never use it without validating and authorizing the request. */
export function createServiceClient() {
	if (!SUPABASE_URL || !SUPABASE_SECRET_KEY || !SUPABASE_SECRET_KEY.startsWith('sb_secret_')) {
		throw new Error('Supabase server secret configuration is missing');
	}
	return createClient<Database>(SUPABASE_URL, SUPABASE_SECRET_KEY, options);
}
