import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getStaff, signInStaff } from '#lib/server/admin/auth.js';
import { rateLimit } from '#lib/server/support/rate-limit.js';
import { HttpFailure } from '#lib/server/support/http.js';
import { textField } from '#lib/server/admin/fields.js';

export const load: PageServerLoad = async ({ cookies, setHeaders }) => {
	setHeaders({ 'Cache-Control': 'no-store' });
	if (await getStaff(cookies)) redirect(303, '/admin');
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		try {
			await rateLimit(getClientAddress, 'login');
			const fields = await request.formData();
			const email = textField(fields, 'email', 3, 254);
			// Preserve password whitespace; never echo or log submitted passwords.
			const password = fields.get('password');
			if (typeof password !== 'string' || !password || password.length > 256)
				throw new HttpFailure(400, 'Invalid credentials.');
			await signInStaff(email, password, cookies);
		} catch (cause) {
			return fail(cause instanceof HttpFailure ? cause.status : 500, {
				error:
					cause instanceof HttpFailure ? cause.message : 'Staff sign-in is temporarily unavailable.'
			});
		}
		redirect(303, '/admin');
	}
};
