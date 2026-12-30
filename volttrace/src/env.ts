import { defineEnvVars } from '@sveltejs/kit/env';
export const variables = defineEnvVars({
	SUPABASE_URL: {},
	SUPABASE_PUBLISHABLE_KEY: {}
});
