<script lang="ts">
	import { Star } from '@lucide/svelte';

	let { value = $bindable(0), name = 'rating' }: { value?: number; name?: string } = $props();
	const options = [1, 2, 3, 4, 5];
</script>

<fieldset>
	<legend class="sr-only">Rate your charging experience</legend>
	<div class="grid grid-cols-5 gap-2">
		{#each options as score (score)}
			<label class="relative cursor-pointer">
				<input class="peer sr-only" type="radio" {name} value={score} bind:group={value} required />
				<span
					class={[
						'flex h-14 items-center justify-center rounded-lg border border-border bg-background transition-colors peer-checked:border-primary peer-checked:bg-primary/10 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary hover:border-primary/60',
						score <= value ? 'text-primary' : 'text-muted-foreground'
					]}
				>
					<Star size={23} fill={score <= value ? 'currentColor' : 'none'} aria-hidden="true" />
					<span class="sr-only">{score} {score === 1 ? 'star' : 'stars'}</span>
				</span>
			</label>
		{/each}
	</div>
	<div class="mt-2.5 flex justify-between text-xs text-muted-foreground">
		<span>Very poor</span><span>Excellent</span>
	</div>
</fieldset>
