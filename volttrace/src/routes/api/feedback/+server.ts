import type { RequestHandler } from './$types';
import { failure, privateHeaders, readJson } from '#lib/server/support/http.js';
import { rateLimit } from '#lib/server/support/rate-limit.js';
import { registerFeedback } from '#lib/server/support/repository.js';
import { validateFeedback } from '#lib/server/support/validation.js';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	try {
		await rateLimit(getClientAddress, 'feedback');
		await registerFeedback(validateFeedback(await readJson(request)));
		return Response.json({ accepted: true }, { status: 201, headers: privateHeaders });
	} catch (cause) {
		return failure(cause);
	}
};
