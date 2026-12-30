import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	requireStaff,
	requireAdmin,
	requireOperator,
	signOutStaff
} from '#lib/server/admin/auth.js';
import { textField, uuidField } from '#lib/server/admin/fields.js';
import { createServiceClient } from '#lib/server/supabase.js';
import { HttpFailure } from '#lib/server/support/http.js';
import { statuses } from '#lib/features/support/contracts.js';

export const load: PageServerLoad = async ({ cookies, url, setHeaders }) => {
	setHeaders({ 'Cache-Control': 'no-store' });
	const staff = await requireStaff(cookies);
	const supabase = createServiceClient();
	const filter = url.searchParams.get('status') ?? '';
	const now = new Date().toISOString();
	const requested = Number(url.searchParams.get('page'));
	const pageNumber =
		Number.isSafeInteger(requested) && requested > 0 && requested < 1000000 ? requested : 1;
	const offset = (pageNumber - 1) * 25;
	let query = supabase
		.from('complaints')
		.select(
			'id,reference,subject,status,priority,created_at,sla_due_at,assigned_to,charging_stations(name,locality),staff_members(display_name)',
			{ count: 'exact' }
		);
	if (staff.role === 'technician') query = query.eq('assigned_to', staff.id);
	if (statuses.some((status) => status === filter)) query = query.eq('status', filter);
	if (filter === 'overdue')
		query = query
			.not('status', 'in', '(resolved,closed)')
			.lt('sla_due_at', now)
			.order('sla_due_at');
	const records = await query
		.order('created_at', { ascending: false })
		.order('id')
		.range(offset, offset + 24);
	if (records.error) throw new Error('Complaint queue unavailable');

	const scopedCount = (kind: 'all' | 'open' | 'overdue' | 'resolved') => {
		let count = supabase.from('complaints').select('id', { head: true, count: 'exact' });
		if (staff.role === 'technician') count = count.eq('assigned_to', staff.id);
		if (kind === 'open' || kind === 'overdue')
			count = count.not('status', 'in', '(resolved,closed)');
		if (kind === 'overdue') count = count.lt('sla_due_at', now);
		if (kind === 'resolved') count = count.in('status', ['resolved', 'closed']);
		return count;
	};
	const [all, open, overdue, resolved] = await Promise.all([
		scopedCount('all'),
		scopedCount('open'),
		scopedCount('overdue'),
		scopedCount('resolved')
	]);
	if ([all, open, overdue, resolved].some((count) => count.error))
		throw new Error('Metrics unavailable');

	const isOperator = staff.role !== 'technician';
	const [stations, staffList, incidents, ratings, payments] = isOperator
		? await Promise.all([
				supabase.from('charging_stations').select('id,name,locality,is_active').order('name'),
				supabase
					.from('staff_members')
					.select('id,display_name,role,is_active')
					.order('display_name'),
				supabase
					.from('incidents')
					.select('id,title,is_open,charging_stations(name)')
					.order('created_at', { ascending: false })
					.order('id')
					.limit(100),
				Promise.all(
					[1, 2, 3, 4, 5].map((rating) =>
						supabase
							.from('customer_feedback')
							.select('id', { head: true, count: 'exact' })
							.eq('rating', rating)
					)
				),
				supabase
					.from('payment_grievances')
					.select('complaint_id', { head: true, count: 'exact' })
					.in('status', ['pending', 'under_review'])
			])
		: ([null, null, null, [], null] as const);
	if (
		stations?.error ||
		staffList?.error ||
		incidents?.error ||
		ratings.some((rating) => rating.error) ||
		payments?.error
	)
		throw new Error('Operations data unavailable');
	const ratingCounts = ratings.map((rating) => rating.count ?? 0);
	const feedbackCount = ratingCounts.reduce((sum, count) => sum + count, 0);
	const average = feedbackCount
		? ratingCounts.reduce((sum, count, index) => sum + count * (index + 1), 0) / feedbackCount
		: null;

	return {
		staff,
		complaints: records.data,
		pageNumber,
		total: records.count ?? 0,
		filter,
		now,
		metrics: {
			all: all.count ?? 0,
			open: open.count ?? 0,
			overdue: overdue.count ?? 0,
			resolved: resolved.count ?? 0,
			feedbackCount,
			average,
			pendingPayments: payments?.count ?? 0
		},
		stations: stations?.data ?? [],
		staffList: staffList?.data ?? [],
		incidents: incidents?.data ?? []
	};
};

function actionError(cause: unknown) {
	return fail(cause instanceof HttpFailure ? cause.status : 500, {
		error: cause instanceof HttpFailure ? cause.message : 'Operation could not be completed.'
	});
}

export const actions: Actions = {
	logout: ({ cookies }) => {
		signOutStaff(cookies);
		redirect(303, '/admin/login');
	},
	station: async ({ cookies, request }) => {
		const staff = await requireStaff(cookies);
		try {
			requireAdmin(staff);
			const form = await request.formData();
			const id = uuidField(form, 'id', true);
			const name = textField(form, 'name', 2, 100);
			const locality = textField(form, 'locality', 2, 100);
			const is_active = form.get('is_active') === 'on';
			const client = createServiceClient();
			const { error } = id
				? await client
						.from('charging_stations')
						.update({ name, locality, is_active })
						.eq('id', id)
						.select('id')
						.single()
				: await client
						.from('charging_stations')
						.insert({ name, locality, is_active })
						.select('id')
						.single();
			if (error)
				throw new HttpFailure(
					400,
					'Station could not be saved. Check for duplicate names and localities.'
				);
			return { success: 'Station saved.' };
		} catch (cause) {
			return actionError(cause);
		}
	},
	incident: async ({ cookies, request }) => {
		const staff = await requireStaff(cookies);
		try {
			requireOperator(staff);
			const form = await request.formData();
			const stationId = uuidField(form, 'stationId');
			const title = textField(form, 'title', 5, 120);
			if (!stationId) throw new HttpFailure(400, 'A station is required.');
			const { error } = await createServiceClient()
				.from('incidents')
				.insert({ station_id: stationId, title });
			if (error) throw new Error('Incident could not be created');
			return { success: 'Incident created. Link complaints from their detail pages.' };
		} catch (cause) {
			return actionError(cause);
		}
	},
	staff: async ({ cookies, request }) => {
		const actor = await requireStaff(cookies);
		try {
			requireAdmin(actor);
			const form = await request.formData();
			const id = uuidField(form, 'id');
			if (!id || id === actor.id)
				throw new HttpFailure(400, 'Cannot modify your own staff account.');
			const is_active = form.get('is_active') === 'on';
			const { error } = await createServiceClient()
				.from('staff_members')
				.update({ is_active })
				.eq('id', id)
				.select('id')
				.single();
			if (error) throw new Error('Staff status update failed');
			return { success: 'Staff access updated.' };
		} catch (cause) {
			return actionError(cause);
		}
	}
};
