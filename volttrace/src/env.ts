import { defineEnvVars } from '@sveltejs/kit/env';

// Runtime configuration may be absent during build/CI. Server client constructors
// validate the required values and fail closed before database operations.
export const variables = defineEnvVars({
	SUPABASE_URL: { schema: (value) => value },
	SUPABASE_PUBLISHABLE_KEY: { schema: (value) => value },
	SUPABASE_SECRET_KEY: { schema: (value) => value },
	RATE_LIMIT_SECRET: { schema: (value) => value }
});
