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
	class="group flex flex-col gap-4 rounded-xl border border-border bg-card/40 p-5 transition-colors hover:border-primary/60 hover:bg-card sm:p-6"
>
	<div class="flex items-center justify-between text-primary">
		<span class="grid size-10 place-items-center rounded-lg bg-primary/10">
			{@render icon()}
		</span>
		<ArrowUpRight
			class="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-safe:transition-transform"
			size={19}
			aria-hidden="true"
		/>
	</div>
	<div class="mt-auto">
		<h3 class="text-base font-semibold">{title}</h3>
		<p class="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
	</div>
</a>
<!-- eslint-enable svelte/no-navigation-without-resolve -->
