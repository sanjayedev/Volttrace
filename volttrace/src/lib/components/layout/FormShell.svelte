<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowLeft } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	let { title, description, children }: { title: string; description: string; children: Snippet } =
		$props();
</script>

<section class="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
	<a
		href={resolve('/(public)')}
		class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
	>
		<ArrowLeft size={16} aria-hidden="true" /> Back to support
	</a>
	<h1 class="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
	<p class="mt-3 max-w-xl leading-relaxed text-muted-foreground">{description}</p>
	<div
		class="mt-8 min-w-0 rounded-xl border border-border bg-card/60 p-5 [overflow-wrap:anywhere] sm:p-8"
	>
		{@render children()}
	</div>
</section>
