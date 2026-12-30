import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Cookies } from '@sveltejs/kit';
import { signInStaff } from './auth';

const { login, lookup } = vi.hoisted(() => ({ login: vi.fn(), lookup: vi.fn() }));
vi.mock('../supabase', () => ({
	createPublicClient: () => ({ auth: { signInWithPassword: login } }),
	createServiceClient: () => ({
		from: () => ({ select: () => ({ eq: () => ({ maybeSingle: lookup }) }) })
	})
}));
const set = vi.fn();
const attempt = () =>
	signInStaff('user@example.test', 'test password', { set } as unknown as Cookies);
describe('staff login', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		login.mockResolvedValue({
			data: { user: { id: 'staff' }, session: { access_token: 'test-token', expires_in: 7200 } }
		});
	});
	it.each([
		['invalid_credentials', 400, 403],
		['rate_limit', 429, 429],
		['service_error', 500, 503]
	] as const)('handles %s without granting access', async (code, status, expected) => {
		login.mockResolvedValue({ error: { code, status } });
		await expect(attempt()).rejects.toMatchObject({ status: expected });
		expect(lookup).not.toHaveBeenCalled();
		expect(set).not.toHaveBeenCalled();
	});
	it.each([null, { role: 'admin', is_active: false }, { role: 'unknown', is_active: true }])(
		'denies missing or invalid staff access',
		async (data) => {
			lookup.mockResolvedValue({ data });
			await expect(attempt()).rejects.toThrow('no active staff access');
			expect(set).not.toHaveBeenCalled();
		}
	);
	it('issues a scoped cookie only for active staff', async () => {
		lookup.mockResolvedValue({ data: { id: 'staff', role: 'admin', is_active: true } });
		await attempt();
		expect(set).toHaveBeenCalledWith(
			'volttrace_staff_access',
			'test-token',
			expect.objectContaining({ httpOnly: true, path: '/admin', maxAge: 3600 })
		);
	});
});
