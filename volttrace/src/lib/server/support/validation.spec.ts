import { describe, expect, it } from 'vitest';
import {
	validateComplaint,
	validateFeedback,
	validateCredentials,
	identifyImage
} from './validation';
import { issueTicketCredentials, hashAccessCode } from './credentials';
import { readJson } from './http';

const stationId = '3769d41c-25be-40f2-a34e-1df158241e8c';
function complaint() {
	const form = new FormData();
	form.set('stationId', stationId);
	form.set('category', 'charging');
	form.set('subject', '  Charger offline  ');
	form.set('description', '  Charging could not initiate.  ');
	return form;
}

describe('complaint validation', () => {
	it('normalizes and validates the incoming form', async () => {
		await expect(validateComplaint(complaint())).resolves.toMatchObject({
			stationId,
			subject: 'Charger offline',
			category: 'charging',
			email: null,
			evidence: []
		});
	});
	it('rejects invalid station IDs, duplicate fields and short subjects', async () => {
		const a = complaint();
		a.set('stationId', 'not-a-uuid');
		await expect(validateComplaint(a)).rejects.toMatchObject({ status: 400 });
		const b = complaint();
		b.append('subject', 'Another');
		await expect(validateComplaint(b)).rejects.toMatchObject({ status: 400 });
		const c = complaint();
		c.set('subject', 'EV');
		await expect(validateComplaint(c)).rejects.toMatchObject({ status: 400 });
	});
	it('requires a valid payment reason and rejects unrelated payment data', async () => {
		const form = complaint();
		form.set('category', 'payment');
		await expect(validateComplaint(form)).rejects.toMatchObject({ status: 400 });
		form.set('paymentReason', 'duplicate_payment');
		await expect(validateComplaint(form)).resolves.toMatchObject({
			paymentReason: 'duplicate_payment'
		});
		form.set('category', 'charging');
		await expect(validateComplaint(form)).rejects.toMatchObject({ status: 400 });
	});
	it('rejects a disguised file', async () => {
		const form = complaint();
		form.append('evidence', new File(['not an image'], 'evidence.png', { type: 'image/png' }));
		await expect(validateComplaint(form)).rejects.toMatchObject({ status: 400 });
		expect(identifyImage(new Uint8Array([255, 216, 255, 255, 217]))).toEqual({
			contentType: 'image/jpeg',
			extension: 'jpg'
		});
	});
});

describe('feedback and private tracking', () => {
	it('validates feedback ratings and optional stations', () => {
		expect(validateFeedback({ stationId: null, rating: 5, message: ' Nice! ' })).toEqual({
			stationId: null,
			rating: 5,
			message: 'Nice!'
		});
		expect(() => validateFeedback({ stationId: null, rating: 6, message: '' })).toThrow();
	});
	it('creates unique high-entropy codes and stores only their digest', () => {
		const first = issueTicketCredentials();
		const second = issueTicketCredentials();
		expect(validateCredentials(first)).toEqual(first);
		expect(first.accessCode).not.toBe(second.accessCode);
		expect(hashAccessCode(first.accessCode)).toMatch(/^[0-9a-f]{64}$/);
		expect(hashAccessCode(first.accessCode)).not.toBe(hashAccessCode(second.accessCode));
		expect(() =>
			validateCredentials({ reference: first.reference, accessCode: 'invalid' })
		).toThrow();
	});
	it('rejects oversized bodies', async () => {
		const request = new Request('http://localhost/api/feedback', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ message: 'x'.repeat(100) })
		});
		await expect(readJson(request, 32)).rejects.toMatchObject({ status: 413 });
	});
});
