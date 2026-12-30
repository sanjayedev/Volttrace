import type { Cookies } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';
import { createPublicClient, createServiceClient } from '../supabase';
import { HttpFailure } from '../support/http';

const cookieName = 'volttrace_staff_access';
export type StaffRole = 'admin' | 'support' | 'technician';
export interface StaffIdentity {
	id: string;
	displayName: string;
	role: StaffRole;
}

async function staffIdentity(id: string): Promise<StaffIdentity | null> {
	const { data, error } = await createServiceClient()
		.from('staff_members')
		.select('id, display_name, role, is_active')
		.eq('id', id)
		.maybeSingle();
	if (error) throw new Error('Staff directory is unavailable');
	if (!data?.is_active || !['admin', 'support', 'technician'].includes(data.role)) return null;
	return { id: data.id, displayName: data.display_name, role: data.role as StaffRole };
}

export async function signInStaff(email: string, password: string, cookies: Cookies) {
	const { data, error } = await createPublicClient().auth.signInWithPassword({ email, password });
	if (error?.status === 429)
		throw new HttpFailure(429, 'Too many sign-in attempts. Please wait before trying again.');
	if (error?.code === 'invalid_credentials')
		throw new HttpFailure(403, 'Check your work email and password, then try again.');
	if (error || !data.session || !data.user)
		throw new HttpFailure(
			503,
			'Staff sign-in is temporarily unavailable. Try again later or contact your administrator.'
		);
	const staff = await staffIdentity(data.user.id);
	if (!staff)
		throw new HttpFailure(
			403,
			'Your account has no active staff access. Contact your VoltTrace administrator.'
		);
	// Short-lived access token only. No browser-accessible tokens or refresh token.
	cookies.set(cookieName, data.session.access_token, {
		path: '/admin',
		httpOnly: true,
		sameSite: 'lax',
		secure: !import.meta.env.DEV,
		maxAge: Math.min(data.session.expires_in, 3600)
	});
}

export function signOutStaff(cookies: Cookies) {
	cookies.delete(cookieName, { path: '/admin' });
}

export async function getStaff(cookies: Cookies): Promise<StaffIdentity | null> {
	const token = cookies.get(cookieName);
	if (!token) return null;
	// getUser contacts Supabase Auth; don't trust decoded JWT claims or cookie contents.
	const { data, error } = await createPublicClient().auth.getUser(token);
	if (error || !data.user) return null;
	return staffIdentity(data.user.id);
}

export async function requireStaff(cookies: Cookies): Promise<StaffIdentity> {
	const staff = await getStaff(cookies);
	if (!staff) {
		signOutStaff(cookies);
		redirect(303, '/admin/login');
	}
	return staff;
}

export function requireOperator(staff: StaffIdentity) {
	if (staff.role === 'technician') throw new HttpFailure(403, 'Operator access required.');
}

export function requireAdmin(staff: StaffIdentity) {
	if (staff.role !== 'admin') throw new HttpFailure(403, 'Administrator access required.');
}
