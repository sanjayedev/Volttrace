import type { RequestHandler } from './$types';
import { failure, privateHeaders, readJson } from '#lib/server/support/http.js';
import { rateLimit } from '#lib/server/support/rate-limit.js';
import { retrieveTicket } from '#lib/server/support/repository.js';
import { validateCredentials } from '#lib/server/support/validation.js';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	try {
		await rateLimit(getClientAddress, 'track');
		const ticket = await retrieveTicket(validateCredentials(await readJson(request)));
		return Response.json(ticket, { headers: privateHeaders });
	} catch (cause) {
		return failure(cause);
	}
};
