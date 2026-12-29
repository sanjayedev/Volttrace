<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	let {
		title,
		description,
		icon,
		href
	}: { title: string; description: string; icon: Snippet; href: string } = $props();
</script>

<!-- Internal links are resolved by the parent. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a
	{href}
	class="group flex min-h-48 flex-col gap-5 border-b border-border p-5 transition-colors hover:bg-card sm:rounded-xl sm:border sm:p-6"
>
	<div class="flex items-center justify-between text-primary">
		<span
			class="grid size-10 place-items-center rounded-lg border border-border bg-card group-hover:border-primary/40"
		>
			{@render icon()}
		</span>
		<ArrowUpRight size={19} aria-hidden="true" />
	</div>
	<div class="mt-auto">
		<h3 class="text-base font-semibold">{title}</h3>
		<p class="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
	</div>
</a>
<!-- eslint-enable svelte/no-navigation-without-resolve -->
