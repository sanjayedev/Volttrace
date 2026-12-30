export interface StationOption {
	id: string;
	name: string;
	locality: string;
}

export interface FeedbackInput {
	stationId: string | null;
	rating: number;
	message: string;
}

export const categories = ['charging', 'station', 'payment', 'other'] as const;
export type ComplaintCategory = (typeof categories)[number];

export const paymentReasons = [
	'failed_transaction',
	'duplicate_payment',
	'incorrect_billing',
	'deducted_not_started',
	'refund_request'
] as const;
export type PaymentReason = (typeof paymentReasons)[number];

export const statuses = [
	'submitted',
	'under_review',
	'assigned',
	'in_progress',
	'resolved',
	'closed'
] as const;
export type TicketStatus = (typeof statuses)[number];

export const statusLabels: Record<TicketStatus, string> = {
	submitted: 'Submitted',
	under_review: 'Under review',
	assigned: 'Assigned',
	in_progress: 'In progress',
	resolved: 'Resolved',
	closed: 'Closed'
};

export interface TicketReceipt {
	reference: string;
	accessCode: string;
}

export interface TicketCredentials {
	reference: string;
	accessCode: string;
}

export interface TicketUpdate {
	status: TicketStatus;
	message: string;
	createdAt: string;
}

export interface TicketDetails {
	reference: string;
	status: TicketStatus;
	subject: string;
	stationName: string;
	updates: TicketUpdate[];
}

export function isTicketDetails(value: unknown): value is TicketDetails {
	if (typeof value !== 'object' || value === null) return false;
	const ticket = value as Record<string, unknown>;
	return (
		typeof ticket.reference === 'string' &&
		typeof ticket.subject === 'string' &&
		typeof ticket.stationName === 'string' &&
		statuses.some((status) => status === ticket.status) &&
		Array.isArray(ticket.updates) &&
		ticket.updates.every((entry: unknown) => {
			if (typeof entry !== 'object' || entry === null) return false;
			const update = entry as Record<string, unknown>;
			return (
				statuses.some((status) => status === update.status) &&
				typeof update.message === 'string' &&
				typeof update.createdAt === 'string' &&
				Number.isFinite(Date.parse(update.createdAt))
			);
		})
	);
}
