import { resolve } from '$app/paths';
import {
	statuses,
	type FeedbackInput,
	type StationOption,
	type TicketCredentials,
	type TicketDetails,
	type TicketReceipt,
	type TicketStatus,
	type TicketUpdate
} from './contracts';

function record(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function isStatus(value: unknown): value is TicketStatus {
	return statuses.some((status) => status === value);
}

function station(value: unknown): value is StationOption {
	return (
		record(value) &&
		typeof value.id === 'string' &&
		typeof value.name === 'string' &&
		typeof value.locality === 'string'
	);
}

function update(value: unknown): value is TicketUpdate {
	return (
		record(value) &&
		isStatus(value.status) &&
		typeof value.message === 'string' &&
		typeof value.createdAt === 'string' &&
		Number.isFinite(Date.parse(value.createdAt))
	);
}

function receipt(value: unknown): value is TicketReceipt {
	return (
		record(value) &&
		typeof value.reference === 'string' &&
		value.reference.length > 0 &&
		typeof value.accessCode === 'string' &&
		value.accessCode.length > 0
	);
}

function ticket(value: unknown): value is TicketDetails {
	return (
		record(value) &&
		typeof value.reference === 'string' &&
		typeof value.subject === 'string' &&
		typeof value.stationName === 'string' &&
		isStatus(value.status) &&
		Array.isArray(value.updates) &&
		value.updates.every(update)
	);
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
	let response: Response;
	try {
		response = await fetch(`${resolve('/(public)').replace(/\/$/, '')}/api/${path}`, {
			...init,
			cache: 'no-store',
			headers: { Accept: 'application/json', ...init?.headers }
		});
	} catch {
		throw new Error('Unable to connect to the support service. Please try again.');
	}
	if (response.status === 404 || response.status === 501)
		throw new Error('This service is not connected yet. Nothing was submitted.');
	if (response.status === 401 || response.status === 403)
		throw new Error('The tracking credentials could not be verified.');
	if (response.status === 429)
		throw new Error('Too many requests. Please wait before trying again.');
	if (!response.ok)
		throw new Error('The request could not be completed. Please check your details or try again.');
	if (!response.headers.get('content-type')?.includes('application/json'))
		throw new Error('The support service returned an unexpected response.');
	return (await response.json()) as unknown;
}

function json(body: unknown): RequestInit {
	return {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	};
}

export async function listStations(): Promise<StationOption[]> {
	const data = await request('stations');
	if (!Array.isArray(data) || !data.every(station))
		throw new Error('The station service returned an unexpected response.');
	return data;
}

export async function submitFeedback(input: FeedbackInput): Promise<void> {
	const data = await request('feedback', json(input));
	if (!record(data) || data.accepted !== true)
		throw new Error('Feedback was not confirmed by the support service.');
}

export async function submitComplaint(input: FormData): Promise<TicketReceipt> {
	const data = await request('complaints', { method: 'POST', body: input });
	if (!receipt(data)) throw new Error('A ticket receipt was not confirmed by the support service.');
	return data;
}

export async function trackComplaint(input: TicketCredentials): Promise<TicketDetails> {
	const data = await request('track', json(input));
	if (!ticket(data)) throw new Error('The ticket details returned by the service were invalid.');
	return data;
}

export function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
