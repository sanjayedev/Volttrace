import { createHash, randomBytes } from 'node:crypto';
import type { TicketReceipt } from '../../features/support/contracts';

export function issueTicketCredentials(): TicketReceipt {
	return {
		reference: 'VT-' + randomBytes(10).toString('hex').toUpperCase(),
		accessCode: randomBytes(32).toString('base64url')
	};
}

export function hashAccessCode(accessCode: string): string {
	// The access code has 256 bits of random entropy; only its digest is stored.
	return createHash('sha256').update(accessCode, 'utf8').digest('hex');
}
