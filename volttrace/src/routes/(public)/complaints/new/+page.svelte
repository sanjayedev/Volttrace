<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { CircleCheck, Upload } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import FormShell from '#lib/components/layout/FormShell.svelte';
	import StationSelect from '#lib/features/stations/StationSelect.svelte';
	import { errorMessage, submitComplaint } from '#lib/features/support/api.js';
	import type {
		ComplaintCategory,
		PaymentReason,
		TicketReceipt
	} from '#lib/features/support/contracts.js';

	const categoryOptions: { value: ComplaintCategory; label: string }[] = [
		{ value: 'charging', label: 'Charger or charging session' },
		{ value: 'station', label: 'Charging station facilities' },
		{ value: 'payment', label: 'Payment or billing' },
		{ value: 'other', label: 'Other concern' }
	];
	const paymentOptions: { value: PaymentReason; label: string }[] = [
		{ value: 'failed_transaction', label: 'Failed transaction' },
		{ value: 'duplicate_payment', label: 'Duplicate payment' },
		{ value: 'incorrect_billing', label: 'Incorrect billing' },
		{ value: 'deducted_not_started', label: 'Payment deducted, charging not initiated' },
		{ value: 'refund_request', label: 'Refund request' }
	];
	let stationId = $state('');
	let category = $state<ComplaintCategory>('charging');
	let files = $state<FileList>();
	let busy = $state(false);
	let error = $state('');
	let receipt = $state<TicketReceipt | null>(null);

	$effect(() => {
		if (page.url.searchParams.get('category') === 'payment') category = 'payment';
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (busy || !stationId || !(event.currentTarget instanceof HTMLFormElement)) return;
		error = '';
		const fields = new FormData(event.currentTarget);
		const subject = fields.get('subject');
		const details = fields.get('description');
		if (
			typeof subject !== 'string' ||
			subject.trim().length < 5 ||
			typeof details !== 'string' ||
			details.trim().length < 10
		) {
			error = 'Enter at least 5 characters for the summary and 10 for the details.';
			return;
		}
		if (
			files &&
			(files.length > 3 ||
				Array.from(files).some(
					(file) =>
						file.size > 10 * 1024 * 1024 ||
						!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
				))
		) {
			error = 'Choose up to 3 JPG, PNG or WebP images, each no larger than 10 MB.';
			return;
		}

		if (!files?.length) fields.delete('evidence');
		busy = true;
		try {
			receipt = await submitComplaint(fields);
		} catch (cause) {
			error = errorMessage(cause);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>Report an issue — VoltTrace</title></svelte:head>
<FormShell
	title={receipt
		? 'Your ticket details'
		: category === 'payment'
			? 'Report a payment issue'
			: 'Report a charging issue'}
	description={receipt
		? 'Save your receipt before leaving this page.'
		: 'Tell us what happened so the support team can investigate.'}
>
	{#if receipt}
		<div class="grid gap-4" role="status">
			<CircleCheck size={36} class="text-primary" aria-hidden="true" />
			<h2 class="text-xl font-semibold">Complaint submitted</h2>
			<p class="field-help">
				Keep both values somewhere private. You'll need them to access your ticket.
			</p>
			<dl class="grid gap-4 rounded-lg border border-border bg-background p-4">
				<div>
					<dt class="field-help">Ticket reference</dt>
					<dd class="mt-1 font-mono font-semibold break-all">{receipt.reference}</dd>
				</div>
				<div>
					<dt class="field-help">Private tracking code</dt>
					<dd class="mt-1 font-mono font-semibold break-all text-primary">{receipt.accessCode}</dd>
				</div>
			</dl>
			<Button
				variant="outline"
				onclick={() => {
					if (!receipt) return;
					const link = document.createElement('a');
					link.download = receipt.reference + '.txt';
					link.href = URL.createObjectURL(
						new Blob(
							[
								'VoltTrace — Keep this receipt private.\nTicket reference: ' +
									receipt.reference +
									'\nPrivate tracking code: ' +
									receipt.accessCode +
									'\nTrack: ' +
									location.origin +
									resolve('/(public)/track')
							],
							{ type: 'text/plain' }
						)
					);
					link.click();
					setTimeout(() => URL.revokeObjectURL(link.href), 10000);
				}}
			>
				Save private receipt (.txt)
			</Button>
			<Button href={resolve('/(public)/track')}>Track complaint</Button>
		</div>
	{:else}
		<form class="grid gap-6" onsubmit={submit}>
			<StationSelect bind:value={stationId} />
			<div class="grid gap-2">
				<label for="category" class="field-label">Issue category</label>
				<select id="category" name="category" class="form-control" bind:value={category}>
					{#each categoryOptions as item (item.value)}<option value={item.value}>
							{item.label}
						</option>{/each}
				</select>
			</div>
			{#if category === 'payment'}
				<div class="grid gap-2">
					<label for="paymentReason" class="field-label">Payment concern</label>
					<select id="paymentReason" name="paymentReason" class="form-control" required>
						{#each paymentOptions as item (item.value)}<option value={item.value}>
								{item.label}
							</option>{/each}
					</select>
					<label for="transactionReference" class="field-label mt-2">
						Transaction reference (optional)
					</label>
					<input
						id="transactionReference"
						name="transactionReference"
						maxlength="100"
						class="form-control"
						placeholder="Transaction or invoice ID"
					/>
					<p class="field-help">Never include your card number, PIN or OTP.</p>
				</div>
			{/if}
			<div class="grid gap-2">
				<label class="field-label" for="subject">Summary</label><input
					id="subject"
					name="subject"
					class="form-control"
					required
					minlength="5"
					maxlength="120"
					placeholder="A short description of the issue"
				/>
			</div>
			<div class="grid gap-2">
				<label class="field-label" for="description">Details</label><textarea
					id="description"
					name="description"
					class="form-control resize-y"
					required
					minlength="10"
					maxlength="2000"
					rows="5"
					placeholder="Tell us what happened…"></textarea>
			</div>
			<div class="grid gap-2">
				<label class="field-label" for="email">Contact email (optional)</label><input
					id="email"
					name="email"
					type="email"
					maxlength="254"
					class="form-control"
					placeholder="you@example.com"
				/>
				<p class="field-help">For follow-up about this issue only.</p>
			</div>
			<div class="grid gap-2 rounded-lg border border-dashed border-input p-4">
				<label for="evidence" class="field-label flex items-center gap-2">
					<Upload size={18} class="text-primary" aria-hidden="true" /> Evidence (optional)
				</label>
				<input
					id="evidence"
					name="evidence"
					type="file"
					accept="image/jpeg,image/png,image/webp"
					multiple
					bind:files
					class="w-full rounded-md text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-foreground"
				/>
				<p class="field-help">
					Up to 3 JPG, PNG or WebP files, max 10 MB each. Remove sensitive details from screenshots.
				</p>
			</div>
			{#if error}<p
					role="alert"
					class="rounded-lg border border-destructive/40 p-3 text-sm text-destructive"
				>
					{error}
				</p>{/if}
			<Button type="submit" size="lg" class="h-12" disabled={busy || !stationId}>
				{busy ? 'Submitting…' : 'Submit complaint'}
			</Button>
		</form>
	{/if}
</FormShell>
