<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ArrowUpRight, Menu, X, Zap } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	let menuOpen = $state(false);
	const navigation = [
		{ label: 'Home', route: '/(public)' },
		{ label: 'Feedback', route: '/(public)/feedback' },
		{ label: 'Track complaint', route: '/(public)/track' }
	] as const;
</script>

<header class="border-b border-border bg-background">
	<div class="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
		<a
			href={resolve('/(public)')}
			class="flex items-center gap-2.5"
			onclick={() => (menuOpen = false)}
			aria-label="VoltTrace home"
		>
			<span class="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
				<Zap size={24} fill="currentColor" aria-hidden="true" />
			</span>
			<span class="text-xl font-semibold tracking-tight">
				Volt<span class="text-primary">Trace</span>
			</span>
		</a>

		<nav aria-label="Main navigation" class="hidden items-center gap-8 md:flex">
			{#each navigation as item (item.route)}
				<a
					href={resolve(item.route)}
					aria-current={page.route.id === item.route ? 'page' : undefined}
					class="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-primary"
				>
					{item.label}
				</a>
			{/each}
			<Button href={resolve('/(public)/complaints/new')} size="lg" class="px-4">
				Report an issue <ArrowUpRight data-icon="inline-end" />
			</Button>
		</nav>

		<Button
			variant="outline"
			size="icon-lg"
			class="md:hidden"
			aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
			aria-expanded={menuOpen}
			aria-controls="mobile-navigation"
			onclick={() => (menuOpen = !menuOpen)}
		>
			{#if menuOpen}<X aria-hidden="true" />{:else}<Menu aria-hidden="true" />{/if}
		</Button>
	</div>

	{#if menuOpen}
		<nav
			id="mobile-navigation"
			aria-label="Mobile navigation"
			class="mx-auto grid gap-2 border-t border-border px-5 py-4 md:hidden"
		>
			{#each navigation as item (item.route)}
				<a
					href={resolve(item.route)}
					onclick={() => (menuOpen = false)}
					aria-current={page.route.id === item.route ? 'page' : undefined}
					class="rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-card aria-[current=page]:text-primary"
				>
					{item.label}
				</a>
			{/each}
			<Button
				href={resolve('/(public)/complaints/new')}
				onclick={() => (menuOpen = false)}
				size="lg"
				class="mt-1"
			>
				Report an issue <ArrowUpRight data-icon="inline-end" />
			</Button>
		</nav>
	{/if}
</header>
