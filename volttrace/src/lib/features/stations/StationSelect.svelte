<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { listStations, errorMessage } from '#lib/features/support/api.js';
	import type { StationOption } from '#lib/features/support/contracts.js';

	let { value = $bindable(''), required = true }: { value?: string; required?: boolean } = $props();
	let stations = $state<StationOption[]>([]);
	let loading = $state(true);
	let error = $state('');

	async function loadStations() {
		loading = true;
		error = '';
		try {
			stations = await listStations();
			const requested = page.url.searchParams.get('station');
			if (!value && requested && stations.some((station) => station.id === requested))
				value = requested;
			else if (requested && !value) error = 'This station is unavailable. Choose another station.';
		} catch (cause) {
			error = errorMessage(cause);
		} finally {
			loading = false;
		}
	}
	onMount(() => {
		void loadStations();
	});
</script>

<div class="grid gap-2">
	<label class="field-label" for="station">Charging station {required ? '' : '(optional)'}</label>
	<select
		id="station"
		name="stationId"
		class="form-control"
		bind:value
		{required}
		disabled={loading || (required && stations.length === 0)}
	>
		<option value="">
			{loading
				? 'Loading stations…'
				: stations.length === 0
					? 'No stations available'
					: 'Select your charging station'}
		</option>
		{#each stations as station (station.id)}
			<option value={station.id}>{station.name} · {station.locality}</option>
		{/each}
	</select>
	{#each stations.filter((item) => item.id === value) as selected (selected.id)}
		<a
			class="w-fit text-sm text-primary hover:underline"
			target="_blank"
			rel="noopener noreferrer"
			href={'https://www.openstreetmap.org/search?query=' +
				encodeURIComponent(selected.locality + ', Coimbatore, Tamil Nadu, India')}
		>
			View {selected.locality} on OpenStreetMap ↗
		</a>
	{/each}
	{#if error}
		<div class="flex flex-wrap items-center gap-2" role="status">
			<p class="flex-1 text-sm text-muted-foreground">{error}</p>
			<Button variant="outline" size="sm" onclick={() => void loadStations()}>Retry</Button>
		</div>
	{:else if !loading && stations.length === 0}
		<p class="field-help">No stations have been published yet.</p>
	{/if}
</div>
