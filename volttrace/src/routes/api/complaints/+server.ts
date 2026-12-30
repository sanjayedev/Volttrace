import type { RequestHandler } from './$types';
import { categories } from '#lib/features/support/contracts.js';

export const POST: RequestHandler = async ({ request }) => {
	let formData: FormData;
	try {
		formData = await request.formData();
	} catch {
		return Response.json({ message: 'Invalid form data' }, { status: 400 });
	}
	const stationId = formData.get('stationId');
	const category = formData.get('category');
	const subject = formData.get('subject');
	const description = formData.get('description');
	if (
		typeof stationId !== 'string' ||
		!stationId.trim() ||
		!categories.some((item) => item === category) ||
		typeof subject !== 'string' ||
		subject.trim().length < 5 ||
		subject.trim().length > 120 ||
		typeof description !== 'string' ||
		description.trim().length < 10 ||
		description.trim().length > 2000
	) {
		return Response.json({ message: 'Invalid complaint details' }, { status: 400 });
	}
	return Response.json({ message: 'Validation passed. Storage pending.' }, { status: 501 });
};
