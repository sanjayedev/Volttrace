import { randomUUID } from 'node:crypto';
import { createServiceClient } from '../supabase';
import type {
	FeedbackInput,
	TicketCredentials,
	TicketDetails,
	TicketReceipt
} from '../../features/support/contracts';
import { isTicketDetails } from '../../features/support/contracts';
import { hashAccessCode, issueTicketCredentials } from './credentials';
import { HttpFailure } from './http';
import type { ComplaintInput } from './validation';

const bucket = 'complaint-evidence';

export async function registerComplaint(input: ComplaintInput): Promise<TicketReceipt> {
	const supabase = createServiceClient();
	const id = randomUUID();
	const receipt = issueTicketCredentials();
	const uploaded: { path: string; content_type: string; byte_size: number }[] = [];
	try {
		for (const image of input.evidence) {
			const path = id + '/' + randomUUID() + '.' + image.extension;
			const { error } = await supabase.storage.from(bucket).upload(path, image.bytes, {
				contentType: image.contentType,
				upsert: false
			});
			if (error) throw new Error('Evidence upload failed');
			uploaded.push({ path, content_type: image.contentType, byte_size: image.bytes.length });
		}
		const { data, error } = await supabase.rpc('register_complaint', {
			p_id: id,
			p_station_id: input.stationId,
			p_category: input.category,
			p_subject: input.subject,
			p_description: input.description,
			p_email: input.email,
			p_reference: receipt.reference,
			p_access_hash: hashAccessCode(receipt.accessCode),
			p_payment_reason: input.paymentReason,
			p_transaction_reference: input.transactionReference,
			p_evidence: uploaded
		});
		if (error?.code === '22023') throw new HttpFailure(400, 'Station or category is unavailable.');
		if (error || data !== id) throw new Error('Complaint registration failed');
		return receipt;
	} catch (cause) {
		// If a response was lost after commit, never remove evidence from a persisted complaint.
		const { data: saved, error: lookupError } = await Promise.resolve(
			supabase.from('complaints').select('id').eq('id', id).maybeSingle()
		).catch(() => ({
			data: null,
			error: { message: 'Verification unavailable' }
		}));
		if (saved) return receipt;
		if (uploaded.length && !lookupError) {
			const { error: cleanupError } = await supabase.storage
				.from(bucket)
				.remove(uploaded.map((image) => image.path));
			if (cleanupError) console.error('Evidence cleanup failed');
		}
		// Unexpected network failures may leave private orphaned files for reconciliation.
		throw cause;
	}
}

export async function registerFeedback(input: FeedbackInput): Promise<void> {
	const { data, error } = await createServiceClient().rpc('register_feedback', {
		p_station_id: input.stationId,
		p_rating: input.rating,
		p_message: input.message
	});
	if (error?.code === '22023') throw new HttpFailure(400, 'Station is unavailable.');
	if (error || typeof data !== 'string') throw new Error('Feedback registration failed');
}

export async function retrieveTicket(credentials: TicketCredentials): Promise<TicketDetails> {
	const { data, error } = await createServiceClient().rpc('track_complaint', {
		p_reference: credentials.reference,
		p_access_hash: hashAccessCode(credentials.accessCode)
	});
	if (error) throw new Error('Tracking service unavailable');
	if (!data) throw new HttpFailure(403, 'Tracking credentials could not be verified.');
	if (!isTicketDetails(data)) throw new Error('Unexpected tracking response');
	return data;
}

export async function updateTicket(credentials: TicketCredentials, action: 'confirm' | 'reopen') {
	const { data, error } = await createServiceClient().rpc('customer_ticket_action', {
		p_reference: credentials.reference,
		p_access_hash: hashAccessCode(credentials.accessCode),
		p_action: action
	});
	if (error) throw new Error('Resolution update failed');
	if (data === 'forbidden')
		throw new HttpFailure(403, 'Tracking credentials could not be verified.');
	if (data === 'conflict')
		throw new HttpFailure(409, 'This complaint is not awaiting resolution confirmation.');
	if (data !== 'ok') throw new Error('Resolution update failed');
	return retrieveTicket(credentials);
}
