export class HttpFailure extends Error {
	constructor(
		public readonly status: number,
		message: string
	) {
		super(message);
	}
}

export const privateHeaders = { 'Cache-Control': 'no-store' };

export function failure(cause: unknown): Response {
	if (cause instanceof HttpFailure) {
		return Response.json(
			{ message: cause.message },
			{ status: cause.status, headers: privateHeaders }
		);
	}
	// Do not log request bodies, credentials, evidence, or database error details.
	console.error('Support request failed', cause instanceof Error ? cause.name : 'Unknown failure');
	return Response.json(
		{ message: 'The support service could not complete the request.' },
		{ status: 500, headers: privateHeaders }
	);
}

/** Enforce a streamed byte limit even if Content-Length is absent or inaccurate. */
async function readBounded(request: Request, max: number): Promise<Response> {
	const length = Number(request.headers.get('content-length'));
	if (Number.isFinite(length) && length > max) throw new HttpFailure(413, 'Request is too large.');
	if (!request.body) throw new HttpFailure(400, 'Request body is required.');
	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			total += value.byteLength;
			if (total > max) {
				await reader.cancel().catch(() => {});
				throw new HttpFailure(413, 'Request is too large.');
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return new Response(bytes, {
		headers: { 'Content-Type': request.headers.get('content-type') ?? '' }
	});
}

export async function readJson(request: Request, max = 16384): Promise<unknown> {
	if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
		throw new HttpFailure(415, 'Expected JSON.');
	}
	const response = await readBounded(request, max);
	try {
		return await response.json();
	} catch {
		throw new HttpFailure(400, 'Invalid JSON.');
	}
}

export async function readComplaintForm(request: Request): Promise<FormData> {
	if (!request.headers.get('content-type')?.toLowerCase().startsWith('multipart/form-data')) {
		throw new HttpFailure(415, 'Expected multipart form data.');
	}
	const response = await readBounded(request, 32 * 1024 * 1024);
	try {
		return await response.formData();
	} catch {
		throw new HttpFailure(400, 'Invalid form data.');
	}
}
