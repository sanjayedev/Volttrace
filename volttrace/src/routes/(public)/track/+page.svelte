<script lang="ts">
	import { LockKeyhole, RefreshCw } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import FormShell from '#lib/components/layout/FormShell.svelte';
	import {
		trackComplaint,
		changeTicketResolution,
		errorMessage
	} from '#lib/features/support/api.js';
	import { statusLabels, statuses, type TicketDetails } from '#lib/features/support/contracts.js';

	let reference = $state('');
	let accessCode = $state('');
	let ticket = $state<TicketDetails | null>(null);
	let error = $state('');
	let busy = $state(false);
	// Credentials remain in memory; no URL, local storage or public realtime channel.
	let trackedCredentials = $state<{ reference: string; accessCode: string } | null>(null);

	async function lookup() {
		if (busy || !reference.trim() || !accessCode.trim()) return;
		busy = true;
		error = '';
		ticket = null;
		trackedCredentials = null;
		try {
			const credentials = { reference: reference.trim(), accessCode: accessCode.trim() };
			ticket = await trackComplaint(credentials);
			trackedCredentials = credentials;
		} catch (cause) {
			error = errorMessage(cause);
		} finally {
			busy = false;
		}
	}

	async function resolution(action: 'confirm' | 'reopen') {
		if (busy || !trackedCredentials) return;
		busy = true;
		error = '';
		try {
			ticket = await changeTicketResolution(trackedCredentials, action);
		} catch (cause) {
			error = errorMessage(cause);
		} finally {
			busy = false;
		}
	}

	$effect(() => {
		const credentials = trackedCredentials;
		if (!credentials) return;
		let refreshing = false;
		let active = true;
		async function refresh() {
			if (!credentials || refreshing || busy || document.visibilityState !== 'visible') return;
			refreshing = true;
			try {
				const next = await trackComplaint(credentials);
				if (active && trackedCredentials === credentials && !busy) ticket = next;
			} catch {
				// The manual refresh remains available if a background request fails.
			} finally {
				refreshing = false;
			}
		}
		const interval = setInterval(() => {
			void refresh();
		}, 20000);
		return () => {
			active = false;
			clearInterval(interval);
		};
	});
</script>

<svelte:head><title>Track complaint — VoltTrace</title></svelte:head>
<FormShell
	title="Track your complaint"
	description="Enter the reference and private tracking code provided when you submitted your issue."
>
	<form
		class="grid gap-5"
		onsubmit={(event) => {
			event.preventDefault();
			void lookup();
		}}
	>
		<div class="grid gap-2">
			<label class="field-label" for="reference">Ticket reference</label><input
				id="reference"
				class="form-control"
				bind:value={reference}
				required
				maxlength="100"
				autocomplete="off"
				placeholder="Your ticket reference"
			/>
		</div>
		<div class="grid gap-2">
			<label class="field-label" for="accessCode">Private tracking code</label><input
				id="accessCode"
				type="password"
				class="form-control"
				bind:value={accessCode}
				required
				maxlength="200"
				autocomplete="off"
				placeholder="Enter your private code"
			/>
		</div>
		<p class="field-help flex items-start gap-2">
			<LockKeyhole size={16} class="mt-0.5 shrink-0 text-primary" aria-hidden="true" /> Your tracking
			code is sent in the request body, not in the page URL.
		</p>
		{#if error}<p
				role="alert"
				class="rounded-lg border border-destructive/40 p-3 text-sm text-destructive"
			>
				{error}
			</p>{/if}
		<Button type="submit" size="lg" class="h-12" disabled={busy}>
			{#if ticket}<RefreshCw data-icon="inline-start" />{/if}{busy
				? 'Checking…'
				: ticket
					? 'Refresh progress'
					: 'Find complaint'}
		</Button>
	</form>
	{#if ticket}
		<section class="mt-7 border-t border-border pt-6" aria-labelledby="ticket-heading">
			<div class="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h2 id="ticket-heading" class="text-xl font-semibold">{ticket.subject}</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						{ticket.reference} · {ticket.stationName}
					</p>
				</div>
				<span
					class="rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm text-primary"
				>
					{statusLabels[ticket.status]}
				</span>
			</div>
			<ol class="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
				{#each statuses as status, index (status)}
					<li
						class={[
							'rounded-lg border border-border p-3 text-sm',
							index <= statuses.indexOf(ticket.status) && 'text-primary'
						]}
						aria-current={status === ticket.status ? 'step' : undefined}
					>
						{statusLabels[status]}
					</li>
				{/each}
			</ol>
			{#if ticket.status === 'resolved'}
				<div class="mt-6 grid gap-3 rounded-lg border border-border p-4">
					<p class="text-sm font-medium">Was your issue resolved?</p>
					<div class="flex flex-wrap gap-2">
						<Button disabled={busy} onclick={() => resolution('confirm')}>
							Confirm resolution
						</Button>
						<Button variant="outline" disabled={busy} onclick={() => resolution('reopen')}>
							Reopen complaint
						</Button>
					</div>
				</div>
			{/if}
			<h3 class="mt-7 font-semibold">Progress updates</h3>
			{#if ticket.updates.length}
				<ol class="mt-4 grid gap-4">
					{#each ticket.updates as entry, index (index)}
						<li class="border-l-2 border-primary/50 pl-4">
							<p class="text-sm font-medium">{statusLabels[entry.status]}</p>
							<p class="mt-1 text-sm text-muted-foreground">{entry.message}</p>
							<time class="mt-2 block text-xs text-muted-foreground" datetime={entry.createdAt}>
								{new Date(entry.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
							</time>
						</li>
					{/each}
				</ol>
			{:else}<p class="field-help mt-3">No progress updates have been published yet.</p>{/if}
		</section>
	{/if}
</FormShell>
