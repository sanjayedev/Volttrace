import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireStaff, requireOperator } from '#lib/server/admin/auth.js';
import { textField, uuidField, uuidPattern, resultMessage } from '#lib/server/admin/fields.js';
import { createServiceClient } from '#lib/server/supabase.js';
import { HttpFailure } from '#lib/server/support/http.js';
import { statuses } from '#lib/features/support/contracts.js';

const priorities = ['low', 'medium', 'high', 'critical'] as const;
type Priority = (typeof priorities)[number];

export const load: PageServerLoad = async ({ cookies, params, setHeaders }) => {
	setHeaders({ 'Cache-Control': 'no-store' });
	const staff = await requireStaff(cookies);
	if (!uuidPattern.test(params.id)) error(404, 'Complaint not found');
	const client = createServiceClient();
	const record = await client
		.from('complaints')
		.select(
			'id,reference,subject,description,status,priority,contact_email,station_id,assigned_to,incident_id,created_at,updated_at,sla_due_at,charging_stations(name,locality),complaint_categories(name)'
		)
		.eq('id', params.id)
		.maybeSingle();
	if (record.error) error(500, 'Complaint unavailable');
	if (!record.data || (staff.role === 'technician' && record.data.assigned_to !== staff.id))
		error(404, 'Complaint not found');
	const [timeline, evidence, audit, payment, technicians, incidents] = await Promise.all([
		client
			.from('ticket_updates')
			.select('id,status,message,created_at')
			.eq('complaint_id', params.id)
			.order('created_at', { ascending: false }),
		client
			.from('complaint_evidence')
			.select('id,content_type,byte_size,created_at')
			.eq('complaint_id', params.id),
		client
			.from('complaint_audit_log')
			.select('id,event_type,created_at,old_values,new_values,staff_members(display_name)')
			.eq('complaint_id', params.id)
			.order('created_at', { ascending: false }),
		staff.role === 'technician'
			? Promise.resolve({ data: null, error: null })
			: client
					.from('payment_grievances')
					.select('reason,status,transaction_reference,processed_at')
					.eq('complaint_id', params.id)
					.maybeSingle(),
		client
			.from('staff_members')
			.select('id,display_name')
			.eq('role', 'technician')
			.eq('is_active', true)
			.order('display_name'),
		client
			.from('incidents')
			.select('id,title,is_open')
			.eq('station_id', record.data.station_id)
			.order('created_at', { ascending: false })
	]);
	if ([timeline, evidence, audit, payment, technicians, incidents].some((query) => query.error))
		error(500, 'Complaint details unavailable');
	return {
		staff,
		complaint: {
			...record.data,
			contact_email: staff.role === 'technician' ? null : record.data.contact_email
		},
		timeline: timeline.data ?? [],
		evidence: evidence.data ?? [],
		audit: audit.data ?? [],
		payment: payment.data,
		technicians: technicians.data ?? [],
		incidents: incidents.data ?? []
	};
};

function actionError(cause: unknown) {
	return fail(cause instanceof HttpFailure ? cause.status : 500, {
		error: cause instanceof HttpFailure ? cause.message : 'Operation could not be completed.'
	});
}

export const actions: Actions = {
	update: async ({ cookies, params, request }) => {
		const actor = await requireStaff(cookies);
		try {
			if (!uuidPattern.test(params.id)) throw new HttpFailure(404, 'Complaint not found.');
			const form = await request.formData();
			const status = textField(form, 'status', 1, 30);
			const priority = textField(form, 'priority', 1, 20);
			if (
				!statuses.some((value) => value === status) ||
				!priorities.some((value) => value === priority)
			)
				throw new HttpFailure(400, 'Invalid status or priority.');
			const expected = textField(form, 'expected', 1, 80);
			if (!Number.isFinite(Date.parse(expected)))
				throw new HttpFailure(400, 'Invalid record version.');
			const assigned = uuidField(form, 'assignedTo', true);
			const incident = uuidField(form, 'incidentId', true);
			const message = textField(form, 'message', 1, 1000);
			const { data, error: dbError } = await createServiceClient().rpc('staff_update_complaint', {
				p_actor: actor.id,
				p_complaint: params.id,
				p_expected_updated_at: expected,
				p_status: status,
				p_priority: priority as Priority,
				p_assigned_to: assigned,
				p_incident_id: incident,
				p_message: message
			});
			if (dbError) throw new Error('Complaint update failed');
			resultMessage(data);
			return { success: 'Complaint updated. The customer can see the progress message.' };
		} catch (cause) {
			return actionError(cause);
		}
	},
	payment: async ({ cookies, params, request }) => {
		const actor = await requireStaff(cookies);
		try {
			requireOperator(actor);
			if (!uuidPattern.test(params.id)) throw new HttpFailure(404, 'Complaint not found.');
			const form = await request.formData();
			const status = textField(form, 'paymentStatus', 1, 30);
			if (!['under_review', 'refund_simulated', 'rejected'].includes(status))
				throw new HttpFailure(400, 'Invalid payment action.');
			const { data, error: dbError } = await createServiceClient().rpc('staff_payment_update', {
				p_actor: actor.id,
				p_complaint: params.id,
				p_status: status
			});
			if (dbError) throw new Error('Payment update failed');
			resultMessage(data);
			return {
				success:
					status === 'refund_simulated'
						? 'Demonstration refund recorded. No funds were transferred.'
						: 'Payment grievance updated.'
			};
		} catch (cause) {
			return actionError(cause);
		}
	}
};
