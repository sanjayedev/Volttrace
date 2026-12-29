<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { CircleCheck } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import FormShell from '#lib/components/layout/FormShell.svelte';
	import RatingInput from '#lib/features/feedback/RatingInput.svelte';
	import StationSelect from '#lib/features/stations/StationSelect.svelte';
	import { errorMessage, submitFeedback } from '#lib/features/support/api.js';

	let rating = $state(0);
	let stationId = $state('');
	let message = $state('');
	let busy = $state(false);
	let sent = $state(false);
	let error = $state('');
	$effect(() => {
		const initial = Number(page.url.searchParams.get('rating'));
		if (Number.isInteger(initial) && initial >= 1 && initial <= 5) rating = initial;
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (busy || rating < 1 || rating > 5) return;
		busy = true;
		error = '';
		try {
			await submitFeedback({ stationId: stationId || null, rating, message: message.trim() });
			sent = true;
		} catch (cause) {
			error = errorMessage(cause);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>Feedback — VoltTrace</title></svelte:head>
<FormShell
	title="Share your experience"
	description="Help us improve the quality and reliability of every charge. No registration needed."
>
	{#if sent}
		<div role="status" class="grid justify-items-start gap-4">
			<CircleCheck size={38} class="text-primary" aria-hidden="true" />
			<h2 class="text-xl font-semibold">Thank you for your feedback.</h2>
			<p class="text-muted-foreground">Your experience has been recorded.</p>
			<Button href={resolve('/(public)')}>Back to support</Button>
		</div>
	{:else}
		<form class="grid gap-6" onsubmit={submit}>
			<div>
				<p class="field-label mb-3">Overall charging experience</p>
				<RatingInput bind:value={rating} />
			</div>
			<StationSelect bind:value={stationId} required={false} />
			<div class="grid gap-2">
				<label for="message" class="field-label">What could we improve? (optional)</label>
				<textarea
					id="message"
					bind:value={message}
					maxlength="1000"
					rows="5"
					class="form-control resize-y"
					placeholder="Tell us about your charging experience…"></textarea>
				<p class="field-help">
					Avoid sharing payment or account credentials. {message.length}/1000
				</p>
			</div>
			{#if error}<p
					role="alert"
					class="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
				>
					{error}
				</p>{/if}
			<Button type="submit" size="lg" disabled={busy || rating === 0} class="h-12">
				{busy ? 'Sending…' : 'Submit feedback'}
			</Button>
		</form>
	{/if}
</FormShell>
