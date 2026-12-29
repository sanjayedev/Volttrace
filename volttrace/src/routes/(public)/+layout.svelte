<script lang="ts">
	import type { LayoutProps } from './$types';
	import Header from '#lib/components/layout/Header.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	let { children }: LayoutProps = $props();
</script>

<div class="flex min-h-screen flex-col">
	<Header />
	<main class="flex-1">{@render children()}</main>
	<Footer />
</div>
