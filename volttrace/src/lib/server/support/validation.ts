import {
	categories,
	paymentReasons,
	type ComplaintCategory,
	type FeedbackInput,
	type PaymentReason,
	type TicketCredentials
} from '../../features/support/contracts';
import { HttpFailure } from './http';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export type ImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface EvidenceInput {
	bytes: Uint8Array;
	contentType: ImageMime;
	extension: 'jpg' | 'png' | 'webp';
}

export interface ComplaintInput {
	stationId: string;
	category: ComplaintCategory;
	subject: string;
	description: string;
	email: string | null;
	paymentReason: PaymentReason | null;
	transactionReference: string | null;
	evidence: EvidenceInput[];
}

function invalid(message: string): never {
	throw new HttpFailure(400, message);
}

function field(form: FormData, name: string): string {
	const values = form.getAll(name);
	if (values.length > 1 || (values.length === 1 && typeof values[0] !== 'string')) {
		invalid('Invalid ' + name + '.');
	}
	return typeof values[0] === 'string' ? values[0].trim() : '';
}

function member<T extends string>(values: readonly T[], input: string): input is T {
	return values.some((value) => value === input);
}

function record(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function identifyImage(
	bytes: Uint8Array
): Pick<EvidenceInput, 'contentType' | 'extension'> | null {
	const matches = (offset: number, values: number[]) =>
		values.every((value, index) => bytes[offset + index] === value);
	if (bytes.length >= 4 && matches(0, [255, 216, 255]) && matches(bytes.length - 2, [255, 217])) {
		return { contentType: 'image/jpeg', extension: 'jpg' };
	}
	if (
		bytes.length >= 33 &&
		matches(0, [137, 80, 78, 71, 13, 10, 26, 10]) &&
		matches(12, [73, 72, 68, 82])
	) {
		return { contentType: 'image/png', extension: 'png' };
	}
	if (bytes.length >= 16 && matches(0, [82, 73, 70, 70]) && matches(8, [87, 69, 66, 80])) {
		return { contentType: 'image/webp', extension: 'webp' };
	}
	return null;
}

export async function validateComplaint(form: FormData): Promise<ComplaintInput> {
	const stationId = field(form, 'stationId');
	const category = field(form, 'category');
	const subject = field(form, 'subject');
	const description = field(form, 'description');
	const email = field(form, 'email') || null;
	const reason = field(form, 'paymentReason');
	const transactionReference = field(form, 'transactionReference') || null;

	if (!uuid.test(stationId)) invalid('Invalid charging station.');
	if (!member(categories, category)) invalid('Invalid complaint category.');
	if (subject.length < 5 || subject.length > 120) invalid('Subject must contain 5–120 characters.');
	if (description.length < 10 || description.length > 2000)
		invalid('Description must contain 10–2000 characters.');
	if (email && (email.length > 254 || !emailPattern.test(email))) invalid('Invalid email address.');
	if (transactionReference && transactionReference.length > 100)
		invalid('Invalid transaction reference.');

	let paymentReason: PaymentReason | null = null;
	if (category === 'payment') {
		if (!member(paymentReasons, reason)) invalid('Choose a payment reason.');
		paymentReason = reason;
	} else if (reason || transactionReference) {
		invalid('Payment details require the payment category.');
	}

	const files = form.getAll('evidence');
	if (files.length > 3) invalid('Choose at most three evidence images.');
	const evidence: EvidenceInput[] = [];
	for (const file of files) {
		if (typeof file === 'string' || file.size < 1 || file.size > MAX_IMAGE_BYTES) {
			invalid('Invalid evidence image size.');
		}
		const bytes = new Uint8Array(await file.arrayBuffer());
		const kind = identifyImage(bytes);
		if (!kind || kind.contentType !== file.type)
			invalid('Evidence must be a JPG, PNG or WebP image.');
		evidence.push({ bytes, ...kind });
	}

	return {
		stationId,
		category,
		subject,
		description,
		email,
		paymentReason,
		transactionReference,
		evidence
	};
}

export function validateFeedback(value: unknown): FeedbackInput {
	if (!record(value)) invalid('Invalid feedback.');
	const { stationId, rating, message } = value;
	if (stationId !== null && (typeof stationId !== 'string' || !uuid.test(stationId)))
		invalid('Invalid charging station.');
	if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5)
		invalid('Rating must be 1–5.');
	if (typeof message !== 'string' || message.trim().length > 1000)
		invalid('Invalid feedback message.');
	return { stationId, rating, message: message.trim() };
}

export function validateCredentials(value: unknown): TicketCredentials {
	if (
		!record(value) ||
		typeof value.reference !== 'string' ||
		typeof value.accessCode !== 'string'
	) {
		throw new HttpFailure(403, 'Tracking credentials could not be verified.');
	}
	const reference = value.reference.trim().toUpperCase();
	const accessCode = value.accessCode.trim();
	if (!/^VT-[0-9A-F]{20}$/.test(reference) || !/^[A-Za-z0-9_-]{43}$/.test(accessCode)) {
		throw new HttpFailure(403, 'Tracking credentials could not be verified.');
	}
	return { reference, accessCode };
}

export function validateTicketAction(
	value: unknown
): TicketCredentials & { action: 'confirm' | 'reopen' } {
	const credentials = validateCredentials(value);
	if (!record(value) || (value.action !== 'confirm' && value.action !== 'reopen'))
		invalid('Invalid resolution action.');
	return { ...credentials, action: value.action };
}
