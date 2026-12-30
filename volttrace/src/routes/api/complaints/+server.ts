import type { RequestHandler } from './$types';
import { failure, privateHeaders, readComplaintForm } from '#lib/server/support/http.js';
import { registerComplaint } from '#lib/server/support/repository.js';
import { rateLimit } from '#lib/server/support/rate-limit.js';
import { validateComplaint } from '#lib/server/support/validation.js';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	try {
		await rateLimit(getClientAddress, 'complaint');
		const input = await validateComplaint(await readComplaintForm(request));
		const receipt = await registerComplaint(input);
		return Response.json(receipt, { status: 201, headers: privateHeaders });
	} catch (cause) {
		return failure(cause);
	}
};
