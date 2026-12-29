import { afterEach, describe, expect, it, vi } from 'vitest';
import { listStations, submitComplaint, submitFeedback, trackComplaint } from './api';

vi.mock('$app/paths', () => ({ resolve: () => '/' }));

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('public support API client', () => {
	it('returns only stations matching the shared contract', async () => {
		const stations = [{ id: 'demo', name: 'Demo station', locality: 'Coimbatore' }];
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(stations)));
		await expect(listStations()).resolves.toEqual(stations);
	});

	it('rejects a malformed station response', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(Response.json([{ name: 'Missing identifier' }]))
		);
		await expect(listStations()).rejects.toThrow('unexpected response');
	});

	it('does not report successful submission when the backend is missing', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
		await expect(submitFeedback({ stationId: null, rating: 5, message: 'Test' })).rejects.toThrow(
			'not connected'
		);
	});

	it('requires a confirmed ticket receipt from the complaint API', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ reference: 'TEST' })));
		await expect(submitComplaint(new FormData())).rejects.toThrow('not confirmed');
	});

	it('sends tracking credentials in a POST body and not the URL', async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			Response.json({
				reference: 'TEST',
				subject: 'Test issue',
				stationName: 'Demo station',
				status: 'submitted',
				updates: []
			})
		);
		vi.stubGlobal('fetch', fetchMock);
		await expect(
			trackComplaint({ reference: 'TEST', accessCode: 'private-demo-code' })
		).resolves.toMatchObject({ status: 'submitted' });
		expect(fetchMock).toHaveBeenCalledWith(
			'/api/track',
			expect.objectContaining({
				method: 'POST',
				cache: 'no-store',
				body: JSON.stringify({ reference: 'TEST', accessCode: 'private-demo-code' })
			})
		);
	});
});
