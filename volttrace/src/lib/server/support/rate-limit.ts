import { createHmac } from 'node:crypto';
import { RATE_LIMIT_SECRET } from '$app/env/private';
import { createServiceClient } from '../supabase';
import { HttpFailure } from './http';

const limits = {
	complaint: [5, 600],
	feedback: [10, 600],
	track: [120, 600],
	action: [10, 600],
	login: [10, 600]
} as const;

export async function rateLimit(getClientAddress: () => string, operation: keyof typeof limits) {
	if (!RATE_LIMIT_SECRET || !/^[0-9a-f]{64}$/i.test(RATE_LIMIT_SECRET)) {
		throw new Error('Rate-limit secret configuration is missing');
	}
	let address = 'unknown';
	try {
		address = getClientAddress();
	} catch {
		// Fail closed into one shared bucket when the adapter cannot identify the client.
	}
	const key = createHmac('sha256', RATE_LIMIT_SECRET)
		.update(operation + ':' + address)
		.digest('hex');
	const [limit, seconds] = limits[operation];
	const { data, error } = await createServiceClient().rpc('consume_rate_limit', {
		p_key: key,
		p_limit: limit,
		p_seconds: seconds
	});
	if (error || typeof data !== 'boolean') throw new Error('Rate limiter unavailable');
	if (!data) throw new HttpFailure(429, 'Too many requests. Please wait and try again.');
}
