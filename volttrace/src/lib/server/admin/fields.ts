import { HttpFailure } from '../support/http';

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function textField(form: FormData, key: string, min = 0, max = 1000): string {
	const value = form.get(key);
	if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
		throw new HttpFailure(400, 'Invalid ' + key + '.');
	}
	return value.trim();
}

export function uuidField(form: FormData, key: string, optional = false): string | null {
	const value = textField(form, key, 0, 36);
	if (!value && optional) return null;
	if (!uuidPattern.test(value)) throw new HttpFailure(400, 'Invalid ' + key + '.');
	return value;
}

export function resultMessage(result: string | null) {
	if (result === 'ok') return;
	if (result === 'forbidden')
		throw new HttpFailure(403, 'You do not have permission for this operation.');
	if (result === 'not_found') throw new HttpFailure(404, 'Complaint not found.');
	if (result === 'conflict')
		throw new HttpFailure(
			409,
			'The record has changed or the action is no longer valid. Refresh and try again.'
		);
	if (result === 'invalid') throw new HttpFailure(400, 'Invalid assignment or status transition.');
	throw new Error('Staff operation failed');
}
