import type { RequestHandler } from './$types';
import { failure, privateHeaders, readJson } from '#lib/server/support/http.js';
import { rateLimit } from '#lib/server/support/rate-limit.js';
import { updateTicket } from '#lib/server/support/repository.js';
import { validateTicketAction } from '#lib/server/support/validation.js';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	try {
		await rateLimit(getClientAddress, 'action');
		const { action, ...credentials } = validateTicketAction(await readJson(request));
		const ticket = await updateTicket(credentials, action);
		return Response.json(ticket, { headers: privateHeaders });
	} catch (cause) {
		return failure(cause);
	}
};
