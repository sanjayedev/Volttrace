import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { requireStaff } from '#lib/server/admin/auth.js';
import { uuidPattern } from '#lib/server/admin/fields.js';
import { createServiceClient } from '#lib/server/supabase.js';

export const GET: RequestHandler = async ({ cookies, params, setHeaders }) => {
	setHeaders({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
	const staff = await requireStaff(cookies);
	if (!uuidPattern.test(params.id)) error(404, 'Evidence not found');
	const client = createServiceClient();
	const { data, error: dbError } = await client
		.from('complaint_evidence')
		.select('path,complaints(assigned_to)')
		.eq('id', params.id)
		.maybeSingle();
	if (dbError) error(500, 'Evidence unavailable');
	if (!data || (staff.role === 'technician' && data.complaints?.assigned_to !== staff.id))
		error(404, 'Evidence not found');
	const { data: signed, error: storageError } = await client.storage
		.from('complaint-evidence')
		.createSignedUrl(data.path, 60, { download: true });
	if (storageError || !signed) error(500, 'Evidence unavailable');
	redirect(303, signed.signedUrl);
};
